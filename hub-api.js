const crypto = require("node:crypto");
const { db, categories, experienceLevels } = require("./database.js");

const SESSION_COOKIE = "interviewtwin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const sourceLabels = {
  verified_historical: "Verified Historical Question",
  candidate_reported: "Candidate-Reported Question",
  ai_generated: "AI-Generated Practice Question",
  admin_added: "Admin-Added Question"
};
const difficulties = ["Easy", "Medium", "Hard"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const companyNames = db.prepare("SELECT id, name, logo, description, website FROM companies WHERE active = 1 ORDER BY name");

class InputError extends Error {}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
  const [algorithm, salt, expected] = String(storedHash || "").split("$");
  if (algorithm !== "scrypt" || !salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expected, "hex");
  return actual.length === expectedBuffer.length && crypto.timingSafeEqual(actual, expectedBuffer);
}

async function bootstrapAdmin() {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  if (!email && !password) return;
  if (!email || !password) throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD to configure the Company Hub administrator.");
  if (!emailPattern.test(email)) throw new Error("ADMIN_EMAIL must be a valid email address.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  await db.prepare(`
    INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')
    ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin'
  `).run(email, hashPassword(password));
}

function objectInput(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new InputError("Request data must be a JSON object.");
  }
  return value;
}

function requiredText(value, label, min, max) {
  if (typeof value !== "string") throw new InputError(`${label} is required.`);
  const result = value.trim();
  if (result.length < min || result.length > max) throw new InputError(`${label} must be between ${min} and ${max} characters.`);
  return result;
}

function optionalText(value, label, max) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string" || value.trim().length > max) throw new InputError(`${label} must be no more than ${max} characters.`);
  return value.trim();
}

function positiveId(value, label) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new InputError(`${label} is invalid.`);
  return id;
}

function validEnum(value, values, label) {
  if (!values.includes(value)) throw new InputError(`Choose a valid ${label}.`);
  return value;
}

function activeFlag(value, fallback = 1) {
  if (value === undefined) return fallback;
  if (value === true || value === 1) return 1;
  if (value === false || value === 0) return 0;
  throw new InputError("Active must be a boolean value.");
}

function validUrl(value, label = "Source URL") {
  const raw = optionalText(value, label, 1000);
  if (!raw) return "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new InputError(`${label} must be a valid HTTP or HTTPS URL.`);
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new InputError(`${label} must be a public HTTP or HTTPS URL without embedded credentials.`);
  }
  return url.href;
}

function containsPersonalContact(text) {
  if (/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text)) return true;
  if (/\b(?:linkedin\.com\/in|mailto:|whatsapp|telegram)\b/i.test(text)) return true;
  const phoneMatches = text.match(/\+?\d[\d\s().-]{7,}\d/g) || [];
  return phoneMatches.some((match) => {
    const digits = match.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  });
}

function assertNoPersonalContact(values) {
  if (values.some((value) => typeof value === "string" && containsPersonalContact(value))) {
    throw new InputError("Remove personal email addresses, phone numbers, and contact links before submitting.");
  }
}

function parseJsonArray(value) {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sourceLabel(sourceType) {
  return sourceLabels[sourceType] || "Unattributed";
}

function publicUser(user) {
  return user ? { id: user.id, email: user.email, role: user.role, createdAt: user.created_at } : null;
}

function cookieValue(request, name) {
  const cookies = String(request.headers.cookie || "").split(";");
  for (const cookie of cookies) {
    const separator = cookie.indexOf("=");
    if (separator < 0) continue;
    if (cookie.slice(0, separator).trim() === name) return cookie.slice(separator + 1).trim();
  }
  return "";
}

async function maybeUser(request) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const session = await db.prepare(`
    SELECT u.id, u.email, u.role, u.created_at, s.expires_at
    FROM auth_sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash);
  if (!session) return null;
  if (session.expires_at <= Date.now()) {
    await db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }
  return session;
}

async function requireUser(request, HttpError) {
  const user = await maybeUser(request);
  if (!user) throw new HttpError(401, "Sign in to use this Company Hub feature.");
  return user;
}

async function requireAdmin(request, HttpError) {
  const user = await requireUser(request, HttpError);
  if (user.role !== "admin") throw new HttpError(403, "Administrator access is required.");
  return user;
}

async function createSession(request, response, user, sendJson) {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  await db.prepare("DELETE FROM auth_sessions WHERE expires_at <= ?").run(Date.now());
  await db.prepare("INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(tokenHash, user.id, expiresAt);
  const secure = (request.socket && request.socket.encrypted) || request.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  response.setHeader("Set-Cookie", `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${secure}`);
  sendJson(response, 200, { user: publicUser(user) });
}

async function clearSession(request, response) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (token) {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(tokenHash);
  }
  const secure = (request.socket && request.socket.encrypted) || request.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  response.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`);
}

async function getRole(companyId, roleId, level, includeInactive = false) {
  return db.prepare(`
    SELECT r.id, r.company_id, r.role_name, r.experience_level
    FROM job_roles r JOIN companies c ON c.id = r.company_id
    WHERE r.id = ? AND r.company_id = ? AND r.experience_level = ?
      AND c.active = 1 ${includeInactive ? "" : "AND r.active = 1"}
  `).get(roleId, companyId, level);
}

function validateQuestionContent(input) {
  const question = requiredText(input.question, "Question", 12, 1000);
  const description = optionalText(input.description, "Question description", 5000);
  const category = validEnum(input.category, categories, "category");
  const difficulty = validEnum(input.difficulty || "Medium", difficulties, "difficulty");
  const interviewRound = optionalText(input.interviewRound, "Interview round", 100);
  const questionType = optionalText(input.questionType, "Question type", 80) || "Conceptual";
  const sourceDetails = optionalText(input.sourceDetails, "Source details", 1000);
  const sourceUrl = validUrl(input.sourceUrl);
  const expectedConcepts = Array.isArray(input.expectedConcepts)
    ? input.expectedConcepts.map((concept) => requiredText(concept, "Expected concept", 2, 100))
    : [];
  if (expectedConcepts.length < 1 || expectedConcepts.length > 12) {
    throw new InputError("Provide between 1 and 12 expected concepts.");
  }
  if (new Set(expectedConcepts.map((concept) => concept.toLowerCase())).size !== expectedConcepts.length) {
    throw new InputError("Expected concepts must be unique.");
  }
  assertNoPersonalContact([question, description, sourceDetails, sourceUrl, ...expectedConcepts]);
  return { question, description, category, difficulty, interviewRound, questionType, expectedConcepts, sourceDetails, sourceUrl };
}

function normalizedQuestion(question) {
  return question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

async function findDuplicate(companyId, roleId, question, submissionId = 0, questionId = 0) {
  const normalized = normalizedQuestion(question);
  const published = await db.prepare("SELECT question FROM interview_questions WHERE company_id = ? AND role_id = ? AND id != ?").all(companyId, roleId, questionId);
  const pending = await db.prepare("SELECT id, question FROM question_submissions WHERE company_id = ? AND role_id = ? AND moderation_status = 'pending' AND id != ?").all(companyId, roleId, submissionId);
  return published.some((row) => normalizedQuestion(row.question) === normalized)
    || pending.some((row) => normalizedQuestion(row.question) === normalized);
}

async function insertQuestion(input, extras) {
  const statement = db.prepare(`
    INSERT INTO interview_questions (
      company_id, role_id, question, description, category, difficulty, interview_round,
      question_type, expected_concepts, hints, explanation, source_type, source_details,
      source_url, verification_status, reported_year, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING id
  `);
  const result = await statement.run(
    extras.companyId,
    extras.roleId,
    input.question,
    input.description,
    input.category,
    input.difficulty,
    input.interviewRound,
    input.questionType,
    JSON.stringify(input.expectedConcepts),
    input.hints || "",
    input.explanation || "",
    extras.sourceType,
    extras.sourceDetails || input.sourceDetails,
    extras.sourceUrl || input.sourceUrl,
    extras.verificationStatus,
    extras.reportedYear || null,
    extras.createdBy || null
  );
  return Number(result.lastInsertRowid);
}

function mapQuestion(row, userId = 0) {
  return {
    id: row.id,
    companyId: row.company_id,
    companyName: row.company_name,
    companyLogo: row.company_logo,
    roleId: row.role_id,
    roleName: row.role_name,
    experienceLevel: row.experience_level,
    question: row.question,
    description: row.description,
    category: row.category,
    difficulty: row.difficulty,
    interviewRound: row.interview_round,
    questionType: row.question_type,
    expectedConcepts: parseJsonArray(row.expected_concepts),
    hints: row.hints,
    explanation: row.explanation,
    sourceType: row.source_type,
    sourceLabel: sourceLabel(row.source_type),
    sourceDetails: row.source_details,
    sourceUrl: row.source_url,
    verificationStatus: row.verification_status,
    reportedYear: row.reported_year,
    createdAt: row.created_at,
    isSaved: Boolean(userId && row.saved_by_user),
    isCompleted: Boolean(userId && row.completed_by_user),
    ratingAverage: row.rating_average === null ? null : Number(row.rating_average),
    ratingCount: Number(row.rating_count || 0)
  };
}

const questionSelect = `
  SELECT q.*, c.name AS company_name, c.logo AS company_logo,
    r.role_name, r.experience_level,
    (SELECT 1 FROM saved_questions s WHERE s.question_id = q.id AND s.user_id = ?) AS saved_by_user,
    (SELECT 1 FROM completed_questions x WHERE x.question_id = q.id AND x.user_id = ?) AS completed_by_user,
    (SELECT AVG(v.rating) FROM question_ratings v WHERE v.question_id = q.id) AS rating_average,
    (SELECT COUNT(*) FROM question_ratings v WHERE v.question_id = q.id) AS rating_count
  FROM interview_questions q
  JOIN companies c ON c.id = q.company_id
  JOIN job_roles r ON r.id = q.role_id
`;

async function getQuestionById(id, userId = 0) {
  return db.prepare(`${questionSelect} WHERE q.id = ? AND q.verification_status <> 'pending' AND c.active = 1 AND r.active = 1`)
    .get(userId, userId, id);
}

function validReportedYear(value, optional = true) {
  if ((value === undefined || value === null || value === "") && optional) return null;
  const year = Number(value);
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 1950 || year > currentYear) throw new InputError(`Year must be between 1950 and ${currentYear}.`);
  return year;
}

function buildQuestionFilters(url, userId) {
  const filters = [];
  const params = [userId, userId];
  const companyId = url.searchParams.get("companyId");
  const roleId = url.searchParams.get("roleId");
  const level = url.searchParams.get("experienceLevel");
  const category = url.searchParams.get("category");
  const difficulty = url.searchParams.get("difficulty");
  const year = url.searchParams.get("year");
  const round = url.searchParams.get("round");
  const search = url.searchParams.get("search");
  if (companyId) { filters.push("q.company_id = ?"); params.push(positiveId(companyId, "Company")); }
  if (roleId) { filters.push("q.role_id = ?"); params.push(positiveId(roleId, "Role")); }
  if (level) { filters.push("r.experience_level = ?"); params.push(validEnum(level, experienceLevels, "experience level")); }
  if (category) { filters.push("q.category = ?"); params.push(validEnum(category, categories, "category")); }
  if (difficulty) { filters.push("q.difficulty = ?"); params.push(validEnum(difficulty, difficulties, "difficulty")); }
  if (year) { filters.push("q.reported_year = ?"); params.push(validReportedYear(year, false)); }
  if (round) { filters.push("q.interview_round LIKE ?"); params.push(`%${requiredText(round, "Interview round", 1, 100)}%`); }
  if (search) { filters.push("(q.question LIKE ? OR q.description LIKE ?)"); params.push(`%${requiredText(search, "Search", 1, 100)}%`, `%${search.trim()}%`); }
  return { filters, params };
}

async function listQuestions(url, userId) {
  const { filters, params } = buildQuestionFilters(url, userId);
  const where = ["q.verification_status <> 'pending'", "c.active = 1", "r.active = 1", ...filters].join(" AND ");
  const rows = await db.prepare(`${questionSelect} WHERE ${where} ORDER BY q.created_at DESC, q.id DESC LIMIT 200`)
    .all(...params);
  return rows.map((row) => mapQuestion(row, userId));
}

async function listExperiences(url) {
  const companyId = url.searchParams.get("companyId");
  const roleId = url.searchParams.get("roleId");
  const level = url.searchParams.get("experienceLevel");
  const conditions = ["e.moderation_status = 'approved'", "c.active = 1", "r.active = 1"];
  const params = [];
  if (companyId) { conditions.push("e.company_id = ?"); params.push(positiveId(companyId, "Company")); }
  if (roleId) { conditions.push("e.role_id = ?"); params.push(positiveId(roleId, "Role")); }
  if (level) { conditions.push("r.experience_level = ?"); params.push(validEnum(level, experienceLevels, "experience level")); }
  const rows = await db.prepare(`
    SELECT e.id, e.company_id, c.name AS company_name, c.logo AS company_logo,
      e.role_id, r.role_name, r.experience_level, e.experience_description,
      e.questions_asked, e.interview_rounds, e.difficulty, e.interview_date,
      e.reported_year, e.selection_experience, e.tips, e.created_at
    FROM interview_experiences e
    JOIN companies c ON c.id = e.company_id
    JOIN job_roles r ON r.id = e.role_id
    WHERE ${conditions.join(" AND ")}
    ORDER BY e.created_at DESC LIMIT 100
  `).all(...params);
  return rows.map((row) => ({
    id: row.id,
    companyId: row.company_id,
    companyName: row.company_name,
    companyLogo: row.company_logo,
    roleId: row.role_id,
    roleName: row.role_name,
    experienceLevel: row.experience_level,
    description: row.experience_description,
    questionsAsked: parseJsonArray(row.questions_asked),
    interviewRounds: row.interview_rounds,
    difficulty: row.difficulty,
    interviewDate: row.interview_date,
    reportedYear: row.reported_year,
    selectionExperience: row.selection_experience,
    tips: row.tips,
    createdAt: row.created_at
  }));
}

async function getTrends(companyId) {
  const reportedQuestionCondition = "company_id = ? AND source_type IN ('verified_historical', 'candidate_reported') AND verification_status <> 'pending'";
  const counts = await db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM interview_questions WHERE ${reportedQuestionCondition}) AS reported_questions,
      (SELECT COUNT(*) FROM interview_experiences WHERE company_id = ? AND moderation_status = 'approved') AS experiences,
      (SELECT COUNT(*) FROM interview_questions WHERE company_id = ? AND source_type = 'ai_generated') AS generated_questions
  `).get(companyId, companyId, companyId);
  const topics = await db.prepare(`
    SELECT category AS label, COUNT(*) AS count
    FROM interview_questions
    WHERE ${reportedQuestionCondition}
    GROUP BY category ORDER BY count DESC, label LIMIT 8
  `).all(companyId);
  const difficulty = await db.prepare(`
    SELECT difficulty AS label, COUNT(*) AS count
    FROM interview_questions
    WHERE ${reportedQuestionCondition}
    GROUP BY difficulty ORDER BY count DESC, label
  `).all(companyId);
  const rounds = await db.prepare(`
    SELECT interview_round AS label, COUNT(*) AS count
    FROM interview_questions
    WHERE ${reportedQuestionCondition} AND interview_round <> ''
    GROUP BY interview_round ORDER BY count DESC, label LIMIT 8
  `).all(companyId);
  const questions = await db.prepare(`
    SELECT MIN(question) AS label, COUNT(*) AS count
    FROM interview_questions
    WHERE ${reportedQuestionCondition}
    GROUP BY lower(trim(question)) ORDER BY count DESC, label LIMIT 6
  `).all(companyId);
  const skillRows = await db.prepare(`
    SELECT expected_concepts FROM interview_questions
    WHERE ${reportedQuestionCondition}
  `).all(companyId);
  const skillCounts = new Map();
  for (const row of skillRows) {
    for (const concept of parseJsonArray(row.expected_concepts)) {
      const label = String(concept).trim();
      if (label) skillCounts.set(label, (skillCounts.get(label) || 0) + 1);
    }
  }
  const skills = [...skillCounts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 8);
  const experiences = (await listExperiences(new URL(`http://local/api/hub/experiences?companyId=${companyId}`))).slice(0, 5);
  return {
    companyId,
    counts: {
      reportedQuestions: Number(counts.reported_questions),
      approvedExperiences: Number(counts.experiences),
      aiGeneratedPracticeQuestions: Number(counts.generated_questions)
    },
    topics,
    commonQuestions: questions,
    skills,
    difficulty,
    rounds,
    recentExperiences: experiences,
    note: "Trends count only approved candidate-reported and verified historical questions. AI-generated practice prompts are shown separately."
  };
}

async function validateExperienceInput(input) {
  const companyId = positiveId(input.companyId, "Company");
  const roleId = positiveId(input.roleId, "Role");
  const level = validEnum(input.experienceLevel, experienceLevels, "experience level");
  if (!await getRole(companyId, roleId, level)) throw new InputError("Choose a role listed for this company and experience level.");
  const description = requiredText(input.description, "Experience", 40, 8000);
  if (!Array.isArray(input.questionsAsked) || input.questionsAsked.length > 20) throw new InputError("Add up to 20 questions from the interview.");
  const questionsAsked = input.questionsAsked.map((question) => requiredText(question, "Interview question", 5, 800));
  const tips = optionalText(input.tips, "Candidate tips", 3000);
  const selectionExperience = optionalText(input.selectionExperience, "Selection experience", 1000);
  assertNoPersonalContact([description, ...questionsAsked, tips, selectionExperience]);
  const rounds = Number(input.interviewRounds);
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 20) throw new InputError("Interview rounds must be between 1 and 20.");
  const difficulty = validEnum(input.difficulty, difficulties, "difficulty");
  const interviewDate = optionalText(input.interviewDate, "Interview date", 20);
  if (interviewDate && !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(interviewDate)) {
    throw new InputError("Interview date must use YYYY, YYYY-MM, or YYYY-MM-DD.");
  }
  const reportedYear = validReportedYear(input.reportedYear || (interviewDate ? interviewDate.slice(0, 4) : ""), true);
  return { companyId, roleId, level, description, questionsAsked, tips, selectionExperience, rounds, difficulty, interviewDate, reportedYear };
}

async function inTransaction(action) {
  if (typeof db.transaction === "function") return db.transaction(action);
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = await action();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function roundSettings(roleName, roundNumber) {
  const role = roleName.toLowerCase();
  if (roundNumber === 1) {
    if (role.includes("data")) return { label: "Technical Interview", category: "Database and SQL" };
    if (role.includes("product")) return { label: "Product Interview", category: "Project-Based Questions" };
    return { label: "Technical Interview", category: "Technical Interview" };
  }
  if (roundNumber === 2) {
    if (role.includes("data")) return { label: "Analytical Round", category: "Aptitude and Logical Reasoning" };
    if (role.includes("product")) return { label: "Case Round", category: "Aptitude and Logical Reasoning" };
    return { label: "Problem-Solving Round", category: "Data Structures and Algorithms" };
  }
  return { label: "Behavioural Interview", category: "Behavioural Questions" };
}

function changeDifficulty(current, score) {
  const index = difficulties.indexOf(current);
  if (score >= 78) return difficulties[Math.min(difficulties.length - 1, index + 1)];
  if (score <= 45) return difficulties[Math.max(0, index - 1)];
  return current;
}

async function ensureModelAvailable(getOllamaTags, HttpError) {
  const health = await getOllamaTags();
  if (!health.available) throw new HttpError(503, health.message || "The local AI model is unavailable.");
}

async function generateCompanyQuestion(input, dependencies) {
  const { OLLAMA_URL, OLLAMA_API_KEY, MODEL, HttpError, getOllamaTags } = dependencies;
  await ensureModelAvailable(getOllamaTags, HttpError);
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["question", "description", "expectedConcepts", "hints", "explanation", "questionType"],
    properties: {
      question: { type: "string", minLength: 15, maxLength: 700 },
      description: { type: "string", maxLength: 1500 },
      expectedConcepts: { type: "array", minItems: 2, maxItems: 6, items: { type: "string", minLength: 2, maxLength: 100 } },
      hints: { type: "string", maxLength: 500 },
      explanation: { type: "string", maxLength: 1500 },
      questionType: { type: "string", enum: ["Conceptual", "Coding", "Scenario", "Behavioral"] }
    }
  };
  const context = {
    company: input.company,
    role: input.role,
    experienceLevel: input.experienceLevel,
    category: input.category,
    interviewRound: input.interviewRound,
    difficulty: input.difficulty,
    previousQuestion: input.previousQuestion || "",
    candidateAnswer: input.candidateAnswer ? input.candidateAnswer.slice(0, 3000) : "",
    coachFeedback: input.coachFeedback ? input.coachFeedback.slice(0, 1500) : ""
  };
  const system = [
    "Create one original interview practice question. It is not a historical or verified company question.",
    "Never claim the question was asked in a real interview. Do not copy a known question bank or use proprietary interview material.",
    "Tailor the topic and level to the supplied company, role, category, and experience level without inventing internal company processes.",
    input.candidateAnswer ? "Ask a concise, relevant follow-up grounded in the supplied answer and coach feedback; do not reveal an expected answer." : "Ask one clear question and do not reveal its answer.",
    "Return concise hints, two to six expected concepts, and a short learning explanation."
  ].join(" ");
  let response;
  try {
    response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(OLLAMA_API_KEY ? { Authorization: `Bearer ${OLLAMA_API_KEY}` } : {})
      },
      signal: AbortSignal.timeout(120000),
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        format: schema,
        options: { temperature: 0.3, num_predict: 320 },
        messages: [{ role: "system", content: system }, { role: "user", content: JSON.stringify(context) }]
      })
    });
  } catch (error) {
    if (error.name === "TimeoutError") throw new HttpError(504, "The local model took too long to generate a question. Try again.");
    throw new HttpError(503, "Could not connect to Ollama to generate a practice question.");
  }
  if (!response.ok) {
    const details = await response.text();
    console.error(`Ollama question generation returned HTTP ${response.status}: ${details.slice(0, 400)}`);
    throw new HttpError(502, `Ollama returned HTTP ${response.status} while generating a question.`);
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new HttpError(502, "Ollama returned unreadable question data.");
  }
  let generated;
  try {
    generated = JSON.parse(payload.message.content);
  } catch {
    throw new HttpError(502, "Ollama returned malformed question data.");
  }
  if (!generated || typeof generated !== "object"
    || typeof generated.question !== "string" || generated.question.trim().length < 15 || generated.question.length > 700
    || typeof generated.description !== "string" || generated.description.length > 1500
    || !Array.isArray(generated.expectedConcepts) || generated.expectedConcepts.length < 2 || generated.expectedConcepts.length > 6
    || generated.expectedConcepts.some((concept) => typeof concept !== "string" || concept.trim().length < 2 || concept.length > 100)
    || typeof generated.hints !== "string" || generated.hints.length > 500
    || typeof generated.explanation !== "string" || generated.explanation.length > 1500
    || !["Conceptual", "Coding", "Scenario", "Behavioral"].includes(generated.questionType)) {
    throw new HttpError(502, "Ollama returned an invalid generated question.");
  }
  return {
    question: generated.question.trim(),
    description: generated.description.trim(),
    expectedConcepts: [...new Set(generated.expectedConcepts.map((concept) => concept.trim()))],
    hints: generated.hints.trim(),
    explanation: generated.explanation.trim(),
    questionType: generated.questionType
  };
}

async function persistGeneratedQuestion(input, extras) {
  const questionId = await insertQuestion(input, {
    companyId: extras.companyId,
    roleId: extras.roleId,
    sourceType: "ai_generated",
    sourceDetails: "Locally generated practice prompt. Not represented as a question asked in an actual interview.",
    verificationStatus: "unverified",
    createdBy: null
  });
  return questionId;
}

async function existingMockQuestion(companyId, roleId, category, sessionId = 0) {
  const rows = await db.prepare(`
    ${questionSelect}
    WHERE q.company_id = ? AND q.role_id = ? AND q.category = ?
      AND q.verification_status <> 'pending' AND c.active = 1 AND r.active = 1
      AND (? = 0 OR NOT EXISTS (
        SELECT 1 FROM mock_turns mt
        WHERE mt.session_id = ? AND mt.question_id = q.id
      ))
    ORDER BY CASE q.source_type
      WHEN 'verified_historical' THEN 0
      WHEN 'candidate_reported' THEN 1
      WHEN 'admin_added' THEN 2
      ELSE 3 END, q.created_at DESC
  `).all(0, 0, companyId, roleId, category, sessionId, sessionId);
  return rows.length ? rows[Math.floor(Math.random() * rows.length)] : null;
}

async function getMockQuestion(input, context) {
  const existing = await existingMockQuestion(input.companyId, input.roleId, input.category, input.sessionId || 0);
  if (existing) return { question: mapQuestion(existing), questionId: existing.id };
  const generated = await generateCompanyQuestion(input, context.dependencies);
  const questionId = await persistGeneratedQuestion({
    ...generated,
    category: input.category,
    difficulty: input.difficulty,
    interviewRound: input.interviewRound
  }, { companyId: input.companyId, roleId: input.roleId });
  const row = await getQuestionById(questionId, 0);
  return { question: mapQuestion(row), questionId };
}

async function makeMockTurn(sessionId, turnNumber, roundNumber, question, roleName) {
  await db.prepare(`
    INSERT INTO mock_turns (session_id, turn_number, round_number, question_id, question_text, source_type, category, difficulty)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    sessionId,
    turnNumber,
    roundNumber,
    question.questionId,
    question.question.question,
    question.question.sourceType,
    question.question.category,
    question.question.difficulty
  );
  const turn = await db.prepare("SELECT * FROM mock_turns WHERE session_id = ? AND turn_number = ?").get(sessionId, turnNumber);
  return mapTurn(turn, roleName);
}

async function mapTurn(turn, roleName) {
  const questionDetails = turn.question_id
    ? await db.prepare("SELECT description, hints, expected_concepts FROM interview_questions WHERE id = ?").get(turn.question_id)
    : null;
  return {
    id: turn.id,
    turnNumber: turn.turn_number,
    roundNumber: turn.round_number,
    round: roundSettings(roleName, turn.round_number).label,
    questionId: turn.question_id,
    question: turn.question_text,
    sourceType: turn.source_type,
    sourceLabel: sourceLabel(turn.source_type),
    category: turn.category,
    difficulty: turn.difficulty,
    description: questionDetails ? questionDetails.description : "",
    hints: questionDetails ? questionDetails.hints : "",
    expectedConcepts: questionDetails ? parseJsonArray(questionDetails.expected_concepts) : [],
    answer: turn.answer,
    evaluation: turn.evaluation ? JSON.parse(turn.evaluation) : null
  };
}

async function startMock(input, user, context) {
  const companyId = positiveId(input.companyId, "Company");
  const roleId = positiveId(input.roleId, "Role");
  const level = validEnum(input.experienceLevel, experienceLevels, "experience level");
  const company = await db.prepare("SELECT id, name FROM companies WHERE id = ? AND active = 1").get(companyId);
  const role = await getRole(companyId, roleId, level);
  if (!company || !role) throw new context.HttpError(400, "Choose an active company and a matching role and experience level.");
  const settings = roundSettings(role.role_name, 1);
  const questionData = await getMockQuestion({
    company: company.name,
    role: role.role_name,
    experienceLevel: level,
    companyId,
    roleId,
    category: settings.category,
    interviewRound: settings.label,
    difficulty: "Medium"
  }, context);
  const result = await inTransaction(async () => {
    const sessionInsert = db.prepare(`
      INSERT INTO mock_sessions (user_id, company_id, role_id, experience_level, current_round, difficulty)
      VALUES (?, ?, ?, ?, 1, 'Medium')
      RETURNING id
    `);
    const inserted = await sessionInsert.run(user.id, companyId, roleId, level);
    const sessionId = Number(inserted.lastInsertRowid);
    const turn = await makeMockTurn(sessionId, 1, 1, questionData, role.role_name);
    return { sessionId, turn };
  });
  return { ...result, company: company.name, role: role.role_name, experienceLevel: level, totalRounds: 3 };
}

async function submitMockAnswer(input, user, context) {
  const sessionId = positiveId(input.sessionId, "Mock interview");
  const answer = requiredText(input.answer, "Answer", 20, 18000);
  const session = await db.prepare(`
    SELECT s.*, c.name AS company_name, r.role_name
    FROM mock_sessions s
    JOIN companies c ON c.id = s.company_id
    JOIN job_roles r ON r.id = s.role_id
    WHERE s.id = ? AND s.user_id = ?
  `).get(sessionId, user.id);
  if (!session) throw new context.HttpError(404, "Mock interview not found.");
  if (session.status !== "in_progress") throw new context.HttpError(409, "This mock interview has already ended.");
  const turn = await db.prepare("SELECT * FROM mock_turns WHERE session_id = ? ORDER BY turn_number DESC LIMIT 1").get(sessionId);
  if (!turn || turn.answer) throw new context.HttpError(409, "There is no unanswered question in this mock interview.");
  const questionRow = turn.question_id ? await db.prepare("SELECT expected_concepts FROM interview_questions WHERE id = ?").get(turn.question_id) : null;
  const concepts = parseJsonArray(questionRow && questionRow.expected_concepts);
  if (!concepts.length) throw new context.HttpError(500, "This question is missing evaluation concepts. Report it to an administrator.");
  const evaluation = await context.evaluateWithOllama({
    role: session.role_name,
    question: turn.question_text,
    concepts,
    answer
  });
  const updatedDifficulty = changeDifficulty(session.difficulty, evaluation.overall);
  await db.prepare("UPDATE mock_turns SET answer = ?, evaluation = ? WHERE id = ?").run(answer, JSON.stringify(evaluation), turn.id);
  const answeredInRound = (await db.prepare("SELECT COUNT(*) AS count FROM mock_turns WHERE session_id = ? AND round_number = ?").get(sessionId, turn.round_number)).count;
  const response = { evaluation, nextTurn: null, complete: false, difficulty: updatedDifficulty };

  if (turn.round_number === 3 && answeredInRound >= 2) {
    const evaluations = (await db.prepare(`
      SELECT turn_number, round_number, question_text, category, source_type, difficulty, evaluation
      FROM mock_turns WHERE session_id = ? AND evaluation <> '' ORDER BY turn_number
    `).all(sessionId)).map((row) => ({ ...row, result: JSON.parse(row.evaluation) }));
    const scores = evaluations.map((row) => row.result.overall).filter(Number.isFinite);
    const overallScore = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null;
    await db.prepare("UPDATE mock_sessions SET status = 'completed', overall_score = ?, difficulty = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?")
      .run(overallScore, updatedDifficulty, sessionId);
    response.complete = true;
    const seenConcepts = new Set();
    const practiceExercises = [];
    for (const turnResult of evaluations) {
      for (const concept of turnResult.result.missingConcepts || []) {
        const key = concept.toLowerCase();
        if (seenConcepts.has(key)) continue;
        seenConcepts.add(key);
        practiceExercises.push({
          concept,
          category: turnResult.category,
          question: turnResult.question_text,
          prompt: `Practice explaining ${concept} with a concrete example in response to: ${turnResult.question_text}`
        });
        if (practiceExercises.length === 3) break;
      }
      if (practiceExercises.length === 3) break;
    }
    response.summary = {
      overallScore,
      answeredQuestions: scores.length,
      rounds: 3,
      turnFeedback: evaluations.map((row) => ({
        turnNumber: row.turn_number,
        roundNumber: row.round_number,
        round: roundSettings(session.role_name, row.round_number).label,
        question: row.question_text,
        category: row.category,
        sourceLabel: sourceLabel(row.source_type),
        difficulty: row.difficulty,
        evaluation: row.result
      })),
      practiceExercises
    };
    return response;
  }

  const advancingRound = answeredInRound >= 2;
  const nextRound = advancingRound ? turn.round_number + 1 : turn.round_number;
  const settings = roundSettings(session.role_name, nextRound);
  const previousEvaluation = `${evaluation.summary} Strengths: ${evaluation.strengths.join("; ")} Improvements: ${evaluation.improvements.join("; ")}`;
  const questionData = await getMockQuestion({
    company: session.company_name,
    role: session.role_name,
    experienceLevel: session.experience_level,
    companyId: session.company_id,
    roleId: session.role_id,
    category: settings.category,
    interviewRound: settings.label,
    difficulty: updatedDifficulty,
    sessionId,
    previousQuestion: advancingRound ? "" : turn.question_text,
    candidateAnswer: advancingRound ? "" : answer,
    coachFeedback: advancingRound ? "" : previousEvaluation
  }, context);
  await db.prepare("UPDATE mock_sessions SET current_round = ?, difficulty = ? WHERE id = ?").run(nextRound, updatedDifficulty, sessionId);
  response.nextTurn = await makeMockTurn(sessionId, turn.turn_number + 1, nextRound, questionData, session.role_name);
  return response;
}

async function mockHistory(userId) {
  const rows = await db.prepare(`
    SELECT s.id, c.name AS company_name, r.role_name, s.experience_level,
      s.current_round, s.difficulty, s.status, s.overall_score, s.created_at,
      s.completed_at, COUNT(t.id) AS question_count
    FROM mock_sessions s
    JOIN companies c ON c.id = s.company_id
    JOIN job_roles r ON r.id = s.role_id
    LEFT JOIN mock_turns t ON t.session_id = s.id
    WHERE s.user_id = ?
    GROUP BY s.id, c.name, r.role_name, s.experience_level, s.current_round,
      s.difficulty, s.status, s.overall_score, s.created_at, s.completed_at
    ORDER BY s.created_at DESC LIMIT 50
  `).all(userId);
  return rows.map((row) => ({
    id: row.id,
    company: row.company_name,
    role: row.role_name,
    experienceLevel: row.experience_level,
    currentRound: row.current_round,
    difficulty: row.difficulty,
    status: row.status,
    overallScore: row.overall_score,
    questionCount: row.question_count,
    createdAt: row.created_at,
    completedAt: row.completed_at
  }));
}

async function adminOverview() {
  const pendingQuestions = await db.prepare(`
    SELECT s.id, s.company_id AS "companyId", c.name AS "companyName", s.role_id AS "roleId",
      r.role_name AS "roleName", s.question, s.category, s.difficulty, s.interview_round AS "interviewRound",
      s.reported_year AS "reportedYear", s.source_details AS "sourceDetails",
      s.source_url AS "sourceUrl", s.created_at AS "createdAt"
    FROM question_submissions s
    JOIN companies c ON c.id = s.company_id
    JOIN job_roles r ON r.id = s.role_id
    WHERE s.moderation_status = 'pending' ORDER BY s.created_at ASC LIMIT 100
  `).all();
  const pendingExperiences = (await db.prepare(`
  SELECT e.id, e.company_id AS "companyId", c.name AS "companyName", e.role_id AS "roleId",
    r.role_name AS "roleName", r.experience_level AS "experienceLevel",
    e.experience_description AS description, e.questions_asked AS "questionsAsked",
    e.interview_rounds AS "interviewRounds", e.difficulty, e.interview_date AS "interviewDate",
    e.reported_year AS "reportedYear", e.selection_experience AS "selectionExperience",
    e.tips, e.created_at AS "createdAt"
    FROM interview_experiences e
    JOIN companies c ON c.id = e.company_id
    JOIN job_roles r ON r.id = e.role_id
    WHERE e.moderation_status = 'pending' ORDER BY e.created_at ASC LIMIT 100
  `).all()).map((row) => ({ ...row, questionsAsked: parseJsonArray(row.questionsAsked) }));
  const reports = await db.prepare(`
    SELECT rp.id, rp.question_id AS "questionId", q.question, q.category, c.name AS "companyName",
      rp.report_reason AS reason, rp.status, rp.created_at AS "createdAt"
    FROM question_reports rp
    JOIN interview_questions q ON q.id = rp.question_id
    JOIN companies c ON c.id = q.company_id
    WHERE rp.status = 'open' ORDER BY rp.created_at ASC LIMIT 100
  `).all();
  const companies = await db.prepare("SELECT id, name, logo, description, website, active FROM companies ORDER BY name").all();
  const roles = await db.prepare(`
    SELECT r.id, r.company_id AS "companyId", c.name AS "companyName", r.role_name AS "roleName",
      r.experience_level AS "experienceLevel", r.active
    FROM job_roles r JOIN companies c ON c.id = r.company_id ORDER BY c.name, r.role_name, r.experience_level
  `).all();
  const questions = (await db.prepare(`
    SELECT q.id, q.company_id AS "companyId", c.name AS "companyName", q.role_id AS "roleId",
      r.role_name AS "roleName", r.experience_level AS "experienceLevel", q.question, q.category,
      q.description, q.question_type AS "questionType", q.expected_concepts AS "expectedConcepts",
      q.hints, q.explanation, q.difficulty, q.interview_round AS "interviewRound", q.source_type AS "sourceType",
      q.source_details AS "sourceDetails", q.source_url AS "sourceUrl",
      q.verification_status AS "verificationStatus", q.reported_year AS "reportedYear", q.created_at AS "createdAt"
    FROM interview_questions q
    JOIN companies c ON c.id = q.company_id
    JOIN job_roles r ON r.id = q.role_id
    ORDER BY q.created_at DESC, q.id DESC LIMIT 100
  `).all()).map((row) => ({ ...row, expectedConcepts: parseJsonArray(row.expectedConcepts) }));
  const activity = {
    users: (await db.prepare("SELECT COUNT(*) AS count FROM users").get()).count,
    questions: (await db.prepare("SELECT COUNT(*) AS count FROM interview_questions").get()).count,
    experiences: (await db.prepare("SELECT COUNT(*) AS count FROM interview_experiences").get()).count,
    mockSessions: (await db.prepare("SELECT COUNT(*) AS count FROM mock_sessions").get()).count
  };
  return { pendingQuestions, pendingExperiences, reports, companies, roles, questions, activity };
}

function validateCompany(input) {
  const name = requiredText(input.name, "Company name", 2, 100);
  const logo = optionalText(input.logo, "Company mark", 12) || name.slice(0, 2).toUpperCase();
  const description = optionalText(input.description, "Description", 500);
  const website = validUrl(input.website, "Company website");
  const active = activeFlag(input.active);
  return { name, logo, description, website, active };
}

function validateRoleInput(input) {
  return {
    companyId: positiveId(input.companyId, "Company"),
    roleName: requiredText(input.roleName, "Role name", 2, 100),
    experienceLevel: validEnum(input.experienceLevel, experienceLevels, "experience level"),
    active: activeFlag(input.active)
  };
}

async function moderateSubmission(type, id, action, adminUserId, HttpError) {
  if (!["approve", "reject"].includes(action)) throw new HttpError(400, "Choose approve or reject.");
  if (type === "questions") {
    const submission = await db.prepare("SELECT * FROM question_submissions WHERE id = ?").get(id);
    if (!submission || submission.moderation_status !== "pending") throw new HttpError(404, "Pending question submission not found.");
    if (action === "approve") {
      if (await findDuplicate(submission.company_id, submission.role_id, submission.question, submission.id)) {
        throw new HttpError(409, "This question appears to duplicate an existing or pending question.");
      }
      const concepts = parseJsonArray(submission.expected_concepts);
      if (containsPersonalContact([submission.question, submission.description, submission.source_url, ...concepts].join(" "))) {
        throw new HttpError(400, "This submission contains personal contact information and cannot be published.");
      }
      await inTransaction(async () => {
        await insertQuestion({
          question: submission.question,
          description: submission.description,
          category: submission.category,
          difficulty: submission.difficulty,
          interviewRound: submission.interview_round,
          questionType: "Candidate-reported",
          expectedConcepts: concepts,
          hints: "",
          explanation: "",
          sourceDetails: submission.source_details,
          sourceUrl: submission.source_url
        }, {
          companyId: submission.company_id,
          roleId: submission.role_id,
          sourceType: "candidate_reported",
          verificationStatus: "unverified",
          reportedYear: submission.reported_year,
          createdBy: adminUserId
        });
        await db.prepare("UPDATE question_submissions SET moderation_status = 'approved' WHERE id = ?").run(id);
      });
    } else {
      await db.prepare("UPDATE question_submissions SET moderation_status = 'rejected' WHERE id = ?").run(id);
    }
    return { status: action === "approve" ? "approved" : "rejected" };
  }
  const experience = await db.prepare("SELECT * FROM interview_experiences WHERE id = ?").get(id);
  if (!experience || experience.moderation_status !== "pending") throw new HttpError(404, "Pending experience submission not found.");
  if (action === "approve") {
    const content = [
      experience.experience_description,
      experience.selection_experience,
      experience.tips,
      experience.source_url,
      ...parseJsonArray(experience.questions_asked)
    ].join(" ");
    if (containsPersonalContact(content)) throw new HttpError(400, "This submission contains personal contact information and cannot be published.");
    await db.prepare("UPDATE interview_experiences SET moderation_status = 'approved' WHERE id = ?").run(id);
  } else {
    await db.prepare("UPDATE interview_experiences SET moderation_status = 'rejected' WHERE id = ?").run(id);
  }
  return { status: action === "approve" ? "approved" : "rejected" };
}

async function handleCompanyApiInternal(request, response, pathname, dependencies) {
  const { HttpError, readJson, sendJson } = dependencies;
  const method = request.method;
  const url = new URL(request.url, "http://localhost");
  if (pathname === "/api/auth/me" && method === "GET") {
    sendJson(response, 200, { user: publicUser(await maybeUser(request)) });
    return true;
  }
  if (pathname === "/api/auth/register" && method === "POST") {
    const input = objectInput(await readJson(request));
    const email = requiredText(input.email, "Email", 3, 254).toLowerCase();
    const password = requiredText(input.password, "Password", 12, 128);
    if (!emailPattern.test(email)) throw new HttpError(400, "Enter a valid email address.");
    let result;
    try {
      result = await db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?) RETURNING id").run(email, hashPassword(password));
    } catch (error) {
      if (error.code === "23505" || String(error.message).includes("UNIQUE constraint failed")) throw new HttpError(409, "An account with that email already exists.");
      throw error;
    }
    const user = await db.prepare("SELECT id, email, role, created_at FROM users WHERE id = ?").get(Number(result.lastInsertRowid));
    await createSession(request, response, user, sendJson);
    return true;
  }
  if (pathname === "/api/auth/login" && method === "POST") {
    const input = objectInput(await readJson(request));
    const email = requiredText(input.email, "Email", 3, 254).toLowerCase();
    const password = requiredText(input.password, "Password", 1, 128);
    const user = await db.prepare("SELECT id, email, password_hash, role, created_at FROM users WHERE email = ?").get(email);
    if (!user || !verifyPassword(password, user.password_hash)) throw new HttpError(401, "Email or password is incorrect.");
    await createSession(request, response, user, sendJson);
    return true;
  }
  if (pathname === "/api/auth/logout" && method === "POST") {
    await clearSession(request, response);
    sendJson(response, 200, { ok: true });
    return true;
  }
  if (pathname === "/api/hub/bootstrap" && method === "GET") {
    sendJson(response, 200, {
      companies: await companyNames.all(),
      categories,
      experienceLevels,
      sourceLabels,
      user: publicUser(await maybeUser(request))
    });
    return true;
  }
  if (pathname === "/api/hub/roles" && method === "GET") {
    const companyId = positiveId(url.searchParams.get("companyId"), "Company");
    const level = validEnum(url.searchParams.get("experienceLevel"), experienceLevels, "experience level");
    if (!await db.prepare("SELECT id FROM companies WHERE id = ? AND active = 1").get(companyId)) throw new HttpError(404, "Company not found.");
    const roles = await db.prepare(`
      SELECT id, role_name AS "roleName", experience_level AS "experienceLevel"
      FROM job_roles WHERE company_id = ? AND experience_level = ? AND active = 1 ORDER BY role_name
    `).all(companyId, level);
    sendJson(response, 200, { roles });
    return true;
  }
  if (pathname === "/api/hub/questions" && method === "GET") {
    const user = await maybeUser(request);
    sendJson(response, 200, { questions: await listQuestions(url, user ? user.id : 0) });
    return true;
  }
  if (pathname === "/api/hub/experiences" && method === "GET") {
    sendJson(response, 200, { experiences: await listExperiences(url) });
    return true;
  }
  if (pathname === "/api/hub/trends" && method === "GET") {
    const companyId = positiveId(url.searchParams.get("companyId"), "Company");
    if (!await db.prepare("SELECT id FROM companies WHERE id = ? AND active = 1").get(companyId)) throw new HttpError(404, "Company not found.");
    sendJson(response, 200, { trends: await getTrends(companyId) });
    return true;
  }
  if (pathname === "/api/hub/contributions/questions" && method === "POST") {
    const user = await requireUser(request, HttpError);
    const input = objectInput(await readJson(request));
    const companyId = positiveId(input.companyId, "Company");
    const roleId = positiveId(input.roleId, "Role");
    const level = validEnum(input.experienceLevel, experienceLevels, "experience level");
    if (!await getRole(companyId, roleId, level)) throw new HttpError(400, "Choose a role listed for this company and experience level.");
    const question = validateQuestionContent(input);
    if (await findDuplicate(companyId, roleId, question.question)) throw new HttpError(409, "A similar question is already in the question bank or awaiting review.");
    const result = await db.prepare(`
      INSERT INTO question_submissions (
        user_id, company_id, role_id, question, description, category, expected_concepts,
        difficulty, interview_round, reported_year, source_details, source_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING id
    `).run(
      user.id, companyId, roleId, question.question, question.description, question.category,
      JSON.stringify(question.expectedConcepts), question.difficulty, question.interviewRound,
      validReportedYear(input.reportedYear, true),
      question.sourceDetails || "Submitted by a community member.", question.sourceUrl
    );
    sendJson(response, 201, { submissionId: Number(result.lastInsertRowid), moderationStatus: "pending", sourceLabel: sourceLabel("candidate_reported") });
    return true;
  }
  if (pathname === "/api/hub/contributions/experiences" && method === "POST") {
    const user = await requireUser(request, HttpError);
    const input = objectInput(await readJson(request));
    const experience = await validateExperienceInput(input);
    const result = await db.prepare(`
      INSERT INTO interview_experiences (
        user_id, company_id, role_id, experience_description, questions_asked,
        interview_rounds, difficulty, interview_date, reported_year, selection_experience, tips
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING id
    `).run(
      user.id, experience.companyId, experience.roleId, experience.description,
      JSON.stringify(experience.questionsAsked), experience.rounds, experience.difficulty,
      experience.interviewDate || null, experience.reportedYear, experience.selectionExperience, experience.tips
    );
    sendJson(response, 201, { submissionId: Number(result.lastInsertRowid), moderationStatus: "pending" });
    return true;
  }
  const questionAction = pathname.match(/^\/api\/hub\/questions\/(\d+)\/(save|complete|report|rate)$/);
  if (questionAction && method === "POST") {
    const user = await requireUser(request, HttpError);
    const questionId = positiveId(questionAction[1], "Question");
    if (!await getQuestionById(questionId, user.id)) throw new HttpError(404, "Question not found.");
    const action = questionAction[2];
    if (action === "save" || action === "complete") {
      const table = action === "save" ? "saved_questions" : "completed_questions";
      const result = await db.prepare(`INSERT INTO ${table} (user_id, question_id) VALUES (?, ?) ON CONFLICT (user_id, question_id) DO NOTHING`).run(user.id, questionId);
      sendJson(response, 200, { ok: true, active: Boolean(result.changes) });
      return true;
    }
    const input = objectInput(await readJson(request));
    if (action === "report") {
      const reason = requiredText(input.reason, "Report reason", 5, 500);
      try {
        await db.prepare("INSERT INTO question_reports (user_id, question_id, report_reason) VALUES (?, ?, ?)").run(user.id, questionId, reason);
      } catch (error) {
        if (error.code === "23505" || String(error.message).includes("UNIQUE constraint failed")) throw new HttpError(409, "You have already reported this question.");
        throw error;
      }
      sendJson(response, 201, { ok: true });
      return true;
    }
    const rating = Number(input.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, "Rating must be between 1 and 5.");
    await db.prepare(`
      INSERT INTO question_ratings (user_id, question_id, rating) VALUES (?, ?, ?)
      ON CONFLICT(user_id, question_id) DO UPDATE SET rating = excluded.rating, created_at = CURRENT_TIMESTAMP
    `).run(user.id, questionId, rating);
    sendJson(response, 200, { ok: true, rating });
    return true;
  }
  if (pathname === "/api/hub/mock/start" && method === "POST") {
    const user = await requireUser(request, HttpError);
    const input = objectInput(await readJson(request));
    const result = await startMock(input, user, { ...dependencies, dependencies });
    sendJson(response, 201, result);
    return true;
  }
  if (pathname === "/api/hub/mock/answer" && method === "POST") {
    const user = await requireUser(request, HttpError);
    const input = objectInput(await readJson(request));
    const result = await submitMockAnswer(input, user, dependencies);
    sendJson(response, 200, result);
    return true;
  }
  if (pathname === "/api/hub/mock/history" && method === "GET") {
    const user = await requireUser(request, HttpError);
    sendJson(response, 200, { sessions: await mockHistory(user.id) });
    return true;
  }
  if (pathname === "/api/admin/overview" && method === "GET") {
    await requireAdmin(request, HttpError);
    sendJson(response, 200, await adminOverview());
    return true;
  }
  if (pathname === "/api/admin/companies" && method === "POST") {
    await requireAdmin(request, HttpError);
    const company = validateCompany(objectInput(await readJson(request)));
    let result;
    try {
      result = await db.prepare("INSERT INTO companies (name, logo, description, website, active) VALUES (?, ?, ?, ?, ?) RETURNING id").run(company.name, company.logo, company.description, company.website, company.active);
    } catch (error) {
      if (error.code === "23505" || String(error.message).includes("UNIQUE constraint failed")) throw new HttpError(409, "That company already exists.");
      throw error;
    }
    sendJson(response, 201, { id: Number(result.lastInsertRowid) });
    return true;
  }
  const companyRoute = pathname.match(/^\/api\/admin\/companies\/(\d+)$/);
  if (companyRoute && method === "PATCH") {
    await requireAdmin(request, HttpError);
    const companyId = positiveId(companyRoute[1], "Company");
    const company = validateCompany(objectInput(await readJson(request)));
    try {
      const result = await db.prepare("UPDATE companies SET name = ?, logo = ?, description = ?, website = ?, active = ? WHERE id = ?")
        .run(company.name, company.logo, company.description, company.website, company.active, companyId);
      if (!result.changes) throw new HttpError(404, "Company not found.");
    } catch (error) {
      if (error.code === "23505" || String(error.message).includes("UNIQUE constraint failed")) throw new HttpError(409, "That company already exists.");
      throw error;
    }
    sendJson(response, 200, { ok: true });
    return true;
  }
  if (pathname === "/api/admin/roles" && method === "POST") {
    await requireAdmin(request, HttpError);
    const role = validateRoleInput(objectInput(await readJson(request)));
    if (!await db.prepare("SELECT id FROM companies WHERE id = ?").get(role.companyId)) throw new HttpError(404, "Company not found.");
    try {
      const result = await db.prepare("INSERT INTO job_roles (company_id, role_name, experience_level, active) VALUES (?, ?, ?, ?) RETURNING id")
        .run(role.companyId, role.roleName, role.experienceLevel, role.active);
      sendJson(response, 201, { id: Number(result.lastInsertRowid) });
    } catch (error) {
      if (error.code === "23505" || String(error.message).includes("UNIQUE constraint failed")) throw new HttpError(409, "That company role and experience level already exists.");
      throw error;
    }
    return true;
  }
  const roleRoute = pathname.match(/^\/api\/admin\/roles\/(\d+)$/);
  if (roleRoute && method === "PATCH") {
    await requireAdmin(request, HttpError);
    const roleId = positiveId(roleRoute[1], "Role");
    const input = objectInput(await readJson(request));
    const roleName = requiredText(input.roleName, "Role name", 2, 100);
    const active = activeFlag(input.active);
    try {
      const result = await db.prepare("UPDATE job_roles SET role_name = ?, active = ? WHERE id = ?").run(roleName, active, roleId);
      if (!result.changes) throw new HttpError(404, "Role not found.");
      sendJson(response, 200, { ok: true });
    } catch (error) {
      if (error.code === "23505" || String(error.message).includes("UNIQUE constraint failed")) throw new HttpError(409, "That role already exists for this company and experience level.");
      throw error;
    }
    return true;
  }
  if (pathname === "/api/admin/questions" && method === "POST") {
    const admin = await requireAdmin(request, HttpError);
    const input = objectInput(await readJson(request));
    const companyId = positiveId(input.companyId, "Company");
    const roleId = positiveId(input.roleId, "Role");
    const level = validEnum(input.experienceLevel, experienceLevels, "experience level");
    if (!await getRole(companyId, roleId, level)) throw new HttpError(400, "Choose a role listed for this company and experience level.");
    const question = validateQuestionContent(input);
    const sourceType = validEnum(input.sourceType || "admin_added", ["admin_added", "verified_historical"], "source type");
    const sourceDetails = requiredText(question.sourceDetails, "Source details", 3, 1000);
    if (sourceType === "verified_historical" && !question.sourceUrl && sourceDetails.length < 12) {
      throw new HttpError(400, "Verified historical questions require a source URL or detailed attribution.");
    }
    if (await findDuplicate(companyId, roleId, question.question)) throw new HttpError(409, "A similar question already exists.");
    const questionId = await insertQuestion(question, {
      companyId,
      roleId,
      sourceType,
      sourceDetails,
      sourceUrl: question.sourceUrl,
      verificationStatus: sourceType === "verified_historical" ? "verified" : "unverified",
      reportedYear: validReportedYear(input.reportedYear, true),
      createdBy: admin.id
    });
    sendJson(response, 201, { id: questionId, sourceLabel: sourceLabel(sourceType) });
    return true;
  }
  const editQuestionRoute = pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
  if (editQuestionRoute && method === "PATCH") {
    await requireAdmin(request, HttpError);
    const questionId = positiveId(editQuestionRoute[1], "Question");
    const existing = await db.prepare("SELECT * FROM interview_questions WHERE id = ?").get(questionId);
    if (!existing) throw new HttpError(404, "Question not found.");
    const input = objectInput(await readJson(request));
    const question = validateQuestionContent(input);
    if (await findDuplicate(existing.company_id, existing.role_id, question.question, 0, questionId)) {
      throw new HttpError(409, "A similar question already exists.");
    }
    await db.prepare(`
      UPDATE interview_questions
      SET question = ?, description = ?, category = ?, difficulty = ?, interview_round = ?,
        question_type = ?, expected_concepts = ?, hints = ?, explanation = ?, source_details = ?, source_url = ?,
        reported_year = ?
      WHERE id = ?
    `).run(
      question.question, question.description, question.category, question.difficulty,
      question.interviewRound, question.questionType, JSON.stringify(question.expectedConcepts),
      optionalText(input.hints, "Hints", 1000), optionalText(input.explanation, "Explanation", 3000),
      question.sourceDetails || existing.source_details, question.sourceUrl || existing.source_url,
      validReportedYear(input.reportedYear, true), questionId
    );
    sendJson(response, 200, { ok: true });
    return true;
  }
  const verificationRoute = pathname.match(/^\/api\/admin\/questions\/(\d+)\/verification$/);
  if (verificationRoute && method === "PATCH") {
    await requireAdmin(request, HttpError);
    const questionId = positiveId(verificationRoute[1], "Question");
    const question = await db.prepare("SELECT source_type FROM interview_questions WHERE id = ?").get(questionId);
    if (!question) throw new HttpError(404, "Question not found.");
    if (question.source_type === "ai_generated") {
      throw new HttpError(409, "AI-generated practice questions cannot be marked as historical. Add a separately sourced question instead.");
    }
    const input = objectInput(await readJson(request));
    if (typeof input.verified !== "boolean") throw new HttpError(400, "Verification status must be true or false.");
    const verified = input.verified;
    const details = optionalText(input.sourceDetails, "Source details", 1000);
    const sourceUrl = validUrl(input.sourceUrl);
    if (verified && !sourceUrl && details.length < 12) throw new HttpError(400, "Provide source attribution before verifying this question.");
    await db.prepare(`
      UPDATE interview_questions
      SET source_type = ?, verification_status = ?, source_details = ?, source_url = ?
      WHERE id = ?
    `).run(
      verified ? "verified_historical" : (question.source_type === "verified_historical" ? "admin_added" : question.source_type),
      verified ? "verified" : "unverified",
      details,
      sourceUrl,
      questionId
    );
    sendJson(response, 200, { ok: true, verificationStatus: verified ? "verified" : "unverified" });
    return true;
  }
  const deleteQuestionRoute = pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
  if (deleteQuestionRoute && method === "DELETE") {
    await requireAdmin(request, HttpError);
    const result = await db.prepare("DELETE FROM interview_questions WHERE id = ?").run(positiveId(deleteQuestionRoute[1], "Question"));
    if (!result.changes) throw new HttpError(404, "Question not found.");
    sendJson(response, 200, { ok: true });
    return true;
  }
  const moderationRoute = pathname.match(/^\/api\/admin\/submissions\/(questions|experiences)\/(\d+)$/);
  if (moderationRoute && method === "POST") {
    const admin = await requireAdmin(request, HttpError);
    const input = objectInput(await readJson(request));
    const result = await moderateSubmission(moderationRoute[1], positiveId(moderationRoute[2], "Submission"), input.action, admin.id, HttpError);
    sendJson(response, 200, result);
    return true;
  }
  const reportRoute = pathname.match(/^\/api\/admin\/reports\/(\d+)$/);
  if (reportRoute && method === "PATCH") {
    await requireAdmin(request, HttpError);
    const input = objectInput(await readJson(request));
    const status = validEnum(input.status, ["resolved", "dismissed"], "report status");
    const result = await db.prepare("UPDATE question_reports SET status = ? WHERE id = ?").run(status, positiveId(reportRoute[1], "Report"));
    if (!result.changes) throw new HttpError(404, "Report not found.");
    sendJson(response, 200, { ok: true });
    return true;
  }
  return false;
}

async function handleCompanyApi(request, response, pathname, dependencies) {
  try {
    return await handleCompanyApiInternal(request, response, pathname, dependencies);
  } catch (error) {
    if (error instanceof InputError) throw new dependencies.HttpError(400, error.message);
    throw error;
  }
}

module.exports = { handleCompanyApi, bootstrapAdmin };

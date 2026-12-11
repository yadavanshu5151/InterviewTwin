const questionSets = {
  "Frontend Engineer": [
    { category: "TECHNICAL", text: "Tell me about a time you improved the performance of a web application. What did you change, and how did you measure the impact?", concepts: ["profiling", "Core Web Vitals", "rendering", "measurable impact"] },
    { category: "TECHNICAL", text: "How would you make a complex React page feel fast and responsive as its data grows?", concepts: ["component state", "memoization", "virtualization", "profiling"] },
    { category: "BEHAVIORAL", text: "Tell me about a challenging bug you owned from discovery to resolution. How did you approach it?", concepts: ["reproduction", "root cause", "debugging", "prevention"] },
    { category: "SYSTEM DESIGN", text: "How would you design a reusable component library for multiple product teams?", concepts: ["design tokens", "accessibility", "versioning", "documentation"] },
    { category: "TECHNICAL", text: "What trade-offs would you consider when choosing between client-side and server-side rendering?", concepts: ["SEO", "hydration", "latency", "trade-offs"] },
    { category: "COLLABORATION", text: "Describe a time you disagreed with a design or product decision. How did you work toward an outcome?", concepts: ["user impact", "evidence", "communication", "collaboration"] }
  ],
  "Product Manager": [
    { category: "PRODUCT SENSE", text: "How would you decide which improvements to prioritize for a product with declining user engagement?", concepts: ["user research", "metrics", "prioritization", "experiment"] },
    { category: "STRATEGY", text: "Tell me about a product decision you made with incomplete information. How did you reduce uncertainty?", concepts: ["hypothesis", "evidence", "trade-offs", "outcome"] },
    { category: "BEHAVIORAL", text: "Describe a time you aligned teams around a product direction when their priorities differed.", concepts: ["stakeholders", "communication", "alignment", "decision"] },
    { category: "ANALYTICS", text: "How would you measure whether a new onboarding flow is successful?", concepts: ["activation", "conversion", "cohort", "guardrail"] },
    { category: "EXECUTION", text: "A critical feature is behind schedule. How do you respond and communicate the trade-offs?", concepts: ["scope", "risk", "stakeholders", "communication"] },
    { category: "PRODUCT SENSE", text: "How would you evaluate whether a feature request should become part of the roadmap?", concepts: ["customer problem", "frequency", "impact", "strategy"] }
  ],
  "Data Analyst": [
    { category: "ANALYTICS", text: "A key business metric dropped 15% this week. How would you investigate what happened?", concepts: ["validate data", "segment", "baseline", "root cause"] },
    { category: "TECHNICAL", text: "Explain how you would use SQL to identify users who purchased in consecutive months.", concepts: ["window function", "partition", "date", "join"] },
    { category: "BEHAVIORAL", text: "Tell me about a time your analysis changed a team's decision. How did you communicate it?", concepts: ["insight", "evidence", "visualization", "impact"] },
    { category: "STATISTICS", text: "How would you design an experiment to determine whether a new feature improves retention?", concepts: ["hypothesis", "randomization", "sample size", "significance"] },
    { category: "ANALYTICS", text: "How do you handle a stakeholder request when the available data cannot answer it reliably?", concepts: ["data quality", "limitations", "proxy", "expectations"] },
    { category: "TECHNICAL", text: "Describe how you would build a dashboard that helps a team monitor a new product launch.", concepts: ["leading indicator", "metric", "filter", "actionable"] }
  ],
  "Backend Engineer": [
    { category: "SYSTEM DESIGN", text: "How would you design an API that stays reliable as traffic grows significantly?", concepts: ["scaling", "caching", "rate limiting", "observability"] },
    { category: "TECHNICAL", text: "Tell me about a database performance issue you diagnosed. What was the root cause?", concepts: ["query plan", "index", "measurement", "trade-off"] },
    { category: "SYSTEM DESIGN", text: "How would you ensure a background job can safely retry after a partial failure?", concepts: ["idempotency", "retry", "dead letter", "monitoring"] },
    { category: "BEHAVIORAL", text: "Describe an incident you helped resolve in production. What did you learn from it?", concepts: ["mitigation", "root cause", "communication", "prevention"] },
    { category: "TECHNICAL", text: "When would you choose eventual consistency over strong consistency in a distributed system?", concepts: ["availability", "latency", "consistency", "trade-offs"] },
    { category: "SYSTEM DESIGN", text: "How would you design a service to handle duplicate or out-of-order events?", concepts: ["idempotency", "ordering", "deduplication", "state"] }
  ]
};

const supplementalPracticeQuestions = [
  {
    category: "HR INTERVIEW",
    type: "behavioural",
    text: "What kind of work gives you energy, and how does this role fit the direction you want to grow?",
    concepts: ["motivation", "role fit", "growth", "specific example"]
  },
  {
    category: "HR INTERVIEW",
    type: "behavioural",
    text: "Tell me about a piece of feedback that changed how you approach your work.",
    concepts: ["feedback", "reflection", "action", "result"]
  },
  {
    category: "CODING PRACTICE",
    type: "coding",
    text: "Given an array of integers and a target value, return the indices of two different values that add up to the target. Explain your approach and its complexity.",
    concepts: ["hash map", "time complexity", "edge cases", "indices"]
  },
  {
    category: "CODING PRACTICE",
    type: "coding",
    text: "Given a string, find the first character that appears only once. Describe how you would handle an empty string and repeated characters.",
    concepts: ["frequency map", "iteration", "edge cases", "time complexity"]
  },
  {
    category: "SCENARIO PRACTICE",
    type: "scenario_based",
    text: "A key product metric drops shortly after a release. How would you investigate the cause and decide what to do next?",
    concepts: ["validate data", "segment", "root cause", "mitigation"]
  },
  {
    category: "PROJECT PRACTICE",
    type: "project_based",
    text: "Choose a project you contributed to. Explain the problem, your individual contribution, the main trade-off, and the outcome.",
    concepts: ["problem", "ownership", "trade-off", "outcome"]
  },
  {
    category: "SYSTEM DESIGN PRACTICE",
    type: "system_design",
    text: "Design a service that accepts background jobs, retries temporary failures, and makes job status visible to users.",
    concepts: ["queue", "idempotency", "retry", "observability"]
  },
  {
    category: "TECHNICAL PRACTICE",
    type: "technical_theory",
    text: "Which data structure would you choose for frequent key lookups, and what trade-offs would you explain?",
    concepts: ["hash map", "lookup", "time complexity", "trade-offs"]
  },
  {
    category: "MULTIPLE CHOICE PRACTICE",
    type: "multiple_choice",
    text: "Which approach is generally most useful when an interface becomes slow as a list grows to many thousands of rows?",
    choices: [
      "Render every row and increase the refresh frequency",
      "Profile the bottleneck and consider list virtualization",
      "Move all UI state into a single global variable",
      "Disable browser caching for the list"
    ],
    concepts: ["profiling", "virtualization", "rendering"]
  }
];

const exercises = [
  { title: "Add the before-and-after", description: "Pick one project and name a specific signal that changed because of your work. Try to include a baseline and an outcome.", prompt: "Write two sentences about a project: what was the starting point, and what measurable result changed?", duration: "3 min · Impact storytelling" },
  { title: "Try a one-breath summary", description: "Explain the challenge and your contribution in one clear sentence before adding the detail. Keep it concrete and easy to follow.", prompt: "In one sentence, name the challenge, the action you took, and why it mattered.", duration: "2 min · Answer structure" },
  { title: "Make the result yours", description: "Separate what you personally did from what the team delivered. Practice using a precise action verb and a specific result.", prompt: "Describe one team outcome, then write what you personally owned to help make it happen.", duration: "3 min · Ownership & clarity" }
];
const STORAGE_KEY = "interviewtwin.sessions.v1";
const EXERCISE_KEY = "interviewtwin.exercises.v1";
const PRACTICE_PREFERENCES_KEY = "interviewtwin.practice-preferences.v1";
const LOCAL_APP_URL = "http://127.0.0.1:3000/";
const $ = (selector) => document.querySelector(selector);
const practiceModes = {
  technical: { label: "Technical Interview", description: "Practice role-focused concepts with original prompts. No company history is implied.", questionType: "technical_theory" },
  hr: { label: "HR Interview", description: "Practice original questions about motivation, role fit, and how you work with others.", questionType: "behavioural" },
  company: { label: "Company-Specific Interview", description: "Continue in the Company Hub to browse attributed questions or begin a clearly labeled AI mock.", questionType: null },
  coding: { label: "Coding Interview", description: "Work through an original coding prompt and explain your approach in your selected language.", questionType: "coding" },
  behavioral: { label: "Behavioural Interview", description: "Use specific examples to explain your actions, decisions, and outcomes.", questionType: "behavioural" },
  system_design: { label: "System Design Interview", description: "Explore architecture, requirements, trade-offs, and failure handling with original prompts.", questionType: "system_design" },
  custom: { label: "Custom Interview", description: "Combine your role questions with the question type and settings you choose.", questionType: null }
};
const questionTypeLabels = {
  multiple_choice: "Multiple choice",
  coding: "Coding",
  scenario_based: "Scenario-based",
  behavioural: "Behavioural",
  project_based: "Project-based",
  system_design: "System design",
  technical_theory: "Technical theory"
};
const difficultyGuidance = {
  Beginner: "Start with the core idea and a simple example.",
  Intermediate: "Explain your approach and the evidence behind it.",
  Advanced: "Include trade-offs, edge cases, and how you would validate the result.",
  Expert: "Compare viable approaches, failure modes, and defend trade-offs with evidence."
};
const analysisCategories = [
  ["relevance", "Answer relevance"],
  ["accuracy", "Technical accuracy"],
  ["communication", "Communication skills"],
  ["confidence", "Confidence indicators"],
  ["fillers", "Filler words"],
  ["repetition", "Repetition"],
  ["concepts", "Missing concepts"],
  ["structure", "Answer structure"]
];
let savedPracticePreferences = {};
try {
  const preferenceStorage = typeof localStorage === "undefined" ? null : localStorage;
  const storedValue = preferenceStorage && typeof preferenceStorage.getItem === "function"
    ? preferenceStorage.getItem(PRACTICE_PREFERENCES_KEY)
    : null;
  const storedPreferences = JSON.parse(storedValue || "{}");
  if (storedPreferences && typeof storedPreferences === "object" && !Array.isArray(storedPreferences)) {
    savedPracticePreferences = storedPreferences;
  }
} catch (error) {
  console.warn("Could not read saved practice preferences; using defaults.", error);
}
const practiceState = {
  mode: Object.hasOwn(practiceModes, savedPracticePreferences.mode) ? savedPracticePreferences.mode : "technical",
  difficulty: ["Beginner", "Intermediate", "Advanced", "Expert"].includes(savedPracticePreferences.difficulty) ? savedPracticePreferences.difficulty : "Intermediate",
  questionType: Object.hasOwn(questionTypeLabels, savedPracticePreferences.questionType) ? savedPracticePreferences.questionType : "technical_theory",
  analysisCategory: analysisCategories.some(([key]) => key === savedPracticePreferences.analysisCategory) ? savedPracticePreferences.analysisCategory : "relevance",
  progressCategory: ["overall", "technical", "communication", "problem_solving", "history", "improvement"].includes(savedPracticePreferences.progressCategory) ? savedPracticePreferences.progressCategory : "overall",
  questionNumber: 1
};
let activeAnalysisResult = null;
let activeAnalysisSource = "local";
const savedRole = savedPracticePreferences.role;
if ([...$("#role-select").options].some((option) => option.value === savedRole)) $("#role-select").value = savedRole;
const savedSelectValues = [
  ["#programming-language", "programmingLanguage", ["JavaScript", "Python", "Java", "C++"], "JavaScript"],
  ["#interview-duration", "duration", ["15", "30", "45", "60"], "30"],
  ["#question-count", "questionCount", ["3", "6", "9", "12"], "6"],
  ["#interview-language", "interviewLanguage", ["English", "Hindi", "Spanish"], "English"],
  ["#practice-experience", "experienceLevel", ["Fresher", "Experienced"], "Fresher"]
];
savedSelectValues.forEach(([selector, key, values, fallback]) => {
  const select = $(selector);
  select.value = values.includes(String(savedPracticePreferences[key])) ? String(savedPracticePreferences[key]) : fallback;
});
const answerInput = $("#answer-input");
const companyHub = {
  companies: [],
  categories: [],
  experienceLevels: [],
  roleCache: new Map(),
  user: null,
  selectedCompanyId: Number.isInteger(Number(savedPracticePreferences.preferredCompanyId)) ? Number(savedPracticePreferences.preferredCompanyId) || null : null,
  roles: [],
  questions: [],
  experiences: [],
  trends: null,
  activeQuestion: null,
  mockSessionId: null,
  mockTurn: null,
  mockExercises: [],
  mockHistory: [],
  adminOverview: null,
  accountMode: "login"
};
let currentQuestionIndex = 0;
let currentQuestion = questionSets[$("#role-select").value][0];
let mediaRecorder = null;
let activeStream = null;
let recognition = null;
let recordingStarted = 0;
let timerInterval = null;
let toastTimeout = null;
let ollamaAvailable = false;
let evaluationInProgress = false;
let recordingTarget = null;
let recordingButton = null;

function getSessions() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    console.error("Could not read saved practice sessions.", error);
    return [];
  }
}

function getCompletedExercises() {
  try {
    const stored = JSON.parse(localStorage.getItem(EXERCISE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    console.error("Could not read saved exercise progress.", error);
    return [];
  }
}

function saveSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch (error) {
    console.error("Could not save practice session.", error);
    showToast("Couldn't save this session. Check your browser's storage settings.");
    return false;
  }
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2800);
}

const practiceDrafts = new Map();
function persistPracticePreferences() {
  const preferences = {
    role: $("#role-select").value,
    mode: practiceState.mode,
    difficulty: practiceState.difficulty,
    questionType: practiceState.questionType,
    programmingLanguage: $("#programming-language").value,
    duration: $("#interview-duration").value,
    questionCount: $("#question-count").value,
    preferredCompanyId: $("#practice-company-select").value || null,
    interviewLanguage: $("#interview-language").value,
    experienceLevel: $("#practice-experience").value,
    analysisCategory: practiceState.analysisCategory,
    progressCategory: practiceState.progressCategory
  };
  try {
    localStorage.setItem(PRACTICE_PREFERENCES_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error("Could not save practice preferences.", error);
    showToast("Couldn't save your preferences. Check your browser's storage settings.");
  }
}

function getQuestionType(question) {
  if (question.type && Object.hasOwn(questionTypeLabels, question.type)) return question.type;
  const category = question.category.toLowerCase();
  if (category.includes("system design")) return "system_design";
  if (category.includes("behavioral") || category.includes("behavioural") || category.includes("collaboration")) return "behavioural";
  if (category.includes("product sense") || category.includes("strategy") || category.includes("execution")) return "scenario_based";
  return "technical_theory";
}

function getPracticeQuestionPool() {
  if (practiceState.mode === "company") return [];
  const roleQuestions = (questionSets[$("#role-select").value] || []).map((question) => ({ ...question, type: getQuestionType(question) }));
  let pool;
  if (practiceState.mode === "technical") {
    pool = [...roleQuestions.filter((question) => question.type === "technical_theory"), ...supplementalPracticeQuestions.filter((question) => question.type === "technical_theory")];
  } else if (practiceState.mode === "hr") {
    pool = supplementalPracticeQuestions.filter((question) => question.category === "HR INTERVIEW");
  } else if (practiceState.mode === "coding") {
    pool = supplementalPracticeQuestions.filter((question) => question.type === "coding");
  } else if (practiceState.mode === "behavioral") {
    pool = [...roleQuestions.filter((question) => question.type === "behavioural"), ...supplementalPracticeQuestions.filter((question) => question.type === "behavioural")];
  } else if (practiceState.mode === "system_design") {
    pool = [...roleQuestions.filter((question) => question.type === "system_design"), ...supplementalPracticeQuestions.filter((question) => question.type === "system_design")];
  } else {
    pool = [...roleQuestions, ...supplementalPracticeQuestions];
  }
  return pool.filter((question) => question.type === practiceState.questionType);
}

function getPracticeQuestionKey(question, index) {
  return [practiceState.mode, $("#role-select").value, practiceState.questionType, practiceState.difficulty, $("#programming-language").value, index].join("|");
}

function renderQuestionOptions(question) {
  const options = $("#question-options");
  if (!question.choices || !question.choices.length) {
    options.innerHTML = "";
    options.classList.add("hidden");
    return;
  }
  options.innerHTML = question.choices.map((choice, index) => `
    <button type="button" class="question-option ${question.selectedChoice === index ? "selected" : ""}" data-question-choice="${index}" aria-pressed="${question.selectedChoice === index}">
      <span>${String.fromCharCode(65 + index)}</span>${escapeHTML(choice)}
    </button>
  `).join("");
  options.classList.remove("hidden");
}

function setQuestion(question, index) {
  if (currentQuestion && currentQuestion.draftKey && answerInput.value) {
    practiceDrafts.set(currentQuestion.draftKey, { answer: answerInput.value, choice: currentQuestion.selectedChoice });
  }
  const type = getQuestionType(question);
  const originalText = question.text;
  const languageCue = type === "coding" ? ` Use ${$("#programming-language").value} and explain your approach.` : "";
  const text = `${originalText}${languageCue} ${difficultyGuidance[practiceState.difficulty]}`.trim();
  currentQuestion = {
    ...question,
    type,
    originalText,
    text,
    draftKey: getPracticeQuestionKey(question, index),
    ...(practiceDrafts.get(getPracticeQuestionKey(question, index)) || {})
  };
  currentQuestionIndex = index;
  answerInput.value = currentQuestion.answer || "";
  $("#question-text").textContent = text;
  $("#question-category").textContent = question.category;
  $("#question-type-label").textContent = `Original practice · ${questionTypeLabels[type]}`;
  $("#concept-hints").textContent = question.concepts.join(", ");
  answerInput.placeholder = type === "coding"
    ? `Write or outline your ${$("#programming-language").value} solution, then explain its complexity…`
    : type === "multiple_choice"
      ? "Choose an option above, then explain your reasoning…"
      : "Your transcript will appear here. You can also type your answer directly…";
  $("#question-number").textContent = String(practiceState.questionNumber).padStart(2, "0");
  $("#question-total").textContent = $("#question-count").value;
  $("#analysis-card").classList.add("hidden");
  renderQuestionOptions(currentQuestion);
  updateWordCount();
}

function newQuestion() {
  if (practiceState.mode === "company") {
    showToast("Company-specific questions are available in the Company Interview Hub.");
    return;
  }
  const questions = getPracticeQuestionPool();
  if (!questions.length) {
    showToast("Choose a question type available for this interview mode.");
    return;
  }
  const targetCount = Number($("#question-count").value);
  if (practiceState.questionNumber >= targetCount) {
    showToast("You've reached this session's question target. Change the question count to continue.");
    return;
  }
  practiceState.questionNumber++;
  const nextIndex = (currentQuestionIndex + 1) % questions.length;
  setQuestion(questions[nextIndex], nextIndex);
  showToast("A fresh original practice question is ready.");
}

function handleRoleChange() {
  practiceState.questionNumber = 1;
  persistPracticePreferences();
  updatePracticeSelection(true);
}

function updatePracticeSelection(resetQuestion = false) {
  document.querySelectorAll("[data-interview-mode]").forEach((button) => {
    const selected = button.dataset.interviewMode === practiceState.mode;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll("[data-practice-difficulty]").forEach((button) => {
    const selected = button.dataset.practiceDifficulty === practiceState.difficulty;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll("[data-question-type]").forEach((button) => {
    const selected = button.dataset.questionType === practiceState.questionType;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const mode = practiceModes[practiceState.mode];
  const experience = $("#practice-experience").value;
  $("#practice-mode-description").textContent = mode.description;
  $("#practice-mode-context").textContent = `${$("#role-select").value} · ${practiceState.difficulty} · ${experience}`;
  $("#practice-session-plan").textContent = `${$("#interview-duration").value}-min target · ${$("#question-count").value} questions`;
  $("#question-total").textContent = $("#question-count").value;
  const companyMode = practiceState.mode === "company";
  $("#practice-company-action").classList.toggle("hidden", !companyMode);
  $("#practice-question-card").classList.toggle("hidden", companyMode);
  $("#practice-answer-card").classList.toggle("hidden", companyMode);
  $("#practice-no-question").classList.add("hidden");
  $("#analysis-card").classList.add("hidden");
  if (companyMode) {
    const selectedCompany = companyHub.companies.find((company) => String(company.id) === $("#practice-company-select").value);
    $("#practice-company-message").textContent = selectedCompany
      ? `${selectedCompany.name} has a company workspace. Browse stored attributed questions or start a separately labeled AI mock there.`
      : "Choose a company to browse sourced questions or start a clearly labeled AI mock interview.";
    persistPracticePreferences();
    return;
  }
  const questions = getPracticeQuestionPool();
  if (!questions.length) {
    $("#practice-question-card").classList.add("hidden");
    $("#practice-answer-card").classList.add("hidden");
    $("#practice-no-question").classList.remove("hidden");
    persistPracticePreferences();
    return;
  }
  if (resetQuestion) {
    practiceState.questionNumber = 1;
    currentQuestionIndex = 0;
  }
  const selectedQuestion = questions[currentQuestionIndex % questions.length];
  setQuestion(selectedQuestion, currentQuestionIndex % questions.length);
  persistPracticePreferences();
}

function openPreferredCompanyPractice() {
  const companyId = $("#practice-company-select").value;
  if (!companyId) {
    showToast("Choose a company from the catalog first.");
    $("details.practice-personalization").open = true;
    $("#practice-company-select").focus();
    return;
  }
  switchView("hub");
  activateHubTab("questions");
  if (Number(companyId) !== Number(companyHub.selectedCompanyId)) {
    selectHubCompany(companyId).catch((error) => showToast(error.message));
  }
}

function tokenize(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
}

function countPhrase(tokens, phrase) {
  const target = tokenize(phrase);
  if (!target.length || target.length > tokens.length) return 0;
  let count = 0;
  for (let i = 0; i <= tokens.length - target.length; i++) {
    if (target.every((word, offset) => tokens[i + offset] === word)) count++;
  }
  return count;
}

function analyzeAnswer(text) {
  const tokens = tokenize(text);
  const words = tokens.length;
  const normalized = text.toLowerCase();
  const fillerPhrases = ["um", "uh", "like", "basically", "actually", "literally", "you know", "i mean", "sort of", "kind of"];
  const detectedFillerWords = fillerPhrases.filter((phrase) => countPhrase(tokens, phrase) > 0);
  const fillerCount = fillerPhrases.reduce((sum, phrase) => sum + countPhrase(tokens, phrase), 0);
  const frequencies = new Map();
  tokens.forEach((word) => frequencies.set(word, (frequencies.get(word) || 0) + 1));
  const repeated = [...frequencies.entries()]
    .filter(([word, count]) => word.length > 3 && count >= 4 && !["that", "with", "have", "this", "from", "were", "they", "when", "what", "your", "then"].includes(word))
    .sort((a, b) => b[1] - a[1]);
  const hesitationPhrases = ["i think", "maybe", "perhaps", "i guess", "not sure", "probably"].filter((phrase) => countPhrase(tokens, phrase) > 0);
  const covered = currentQuestion.concepts.filter((concept) => countPhrase(tokens, concept) > 0);
  const missing = currentQuestion.concepts.filter((concept) => !covered.includes(concept));
  const coverage = Math.round((covered.length / currentQuestion.concepts.length) * 100);
  const sentenceCount = (text.match(/[.!?]+/g) || []).length || (words ? 1 : 0);
  const structure = Math.min(sentenceCount / 3, 1);
  const fillerRate = words ? fillerCount / words : 0;
  const clarity = Math.max(0, Math.min(100, Math.round(88 - fillerRate * 380 - Math.max(0, repeated.length - 1) * 8 + structure * 12)));
  const lengthScore = Math.min(words / 90, 1) * 15;
  const overall = Math.max(0, Math.min(100, Math.round(coverage * .55 + clarity * .3 + lengthScore + (words >= 35 ? 10 : 0))));
  const phrases = [
    ["for example", "specific example"], ["i measured", "measurement"], ["the result", "outcome"], ["because", "reasoning"],
    ["we decided", "decision-making"], ["i learned", "reflection"], ["trade-off", "trade-offs"]
  ].filter(([phrase]) => normalized.includes(phrase)).map(([, label]) => label);
  return { words, fillerCount, fillerWords: detectedFillerWords, repeated, hesitationPhrases, covered, missing, coverage, clarity, overall, sentenceCount, phrases };
}

function renderAnalysis(result, source) {
  const scoreFields = [
    ["overall", result.overall],
    ["relevance", result.relevance],
    ["accuracy", result.technicalCorrectness],
    ["coverage", result.coverage],
    ["clarity", result.clarity]
  ];
  scoreFields.forEach(([name, value]) => {
    const score = $(`#score-${name}`);
    const bar = $(`#score-${name}-bar`);
    score.textContent = Number.isInteger(value) ? value : "—";
    bar.style.width = Number.isInteger(value) ? `${Math.max(0, Math.min(100, value))}%` : "0";
  });
  const isModelEvaluation = source === "ollama";
  $("#analysis-source").textContent = isModelEvaluation ? `LOCAL OLLAMA · ${result.model}` : "LOCAL CHECK";
  $("#analysis-disclaimer").textContent = isModelEvaluation
    ? "Overall is weighted from relevance, technical accuracy, concept coverage, and clarity. Model feedback can be wrong or incomplete; accuracy is not fact verification or a hiring verdict."
    : "A practice signal, not a hiring verdict. This quick check uses local keyword and structure heuristics; it does not assess factual correctness.";
  $("#covered-concepts").innerHTML = result.covered.length
    ? result.covered.map((concept) => `<span class="concept-chip">${escapeHTML(concept)}</span>`).join("")
    : '<span class="concept-empty">No target concepts detected yet—try using a few of the prompts above.</span>';
  $("#missing-concepts").innerHTML = result.missing.length
    ? result.missing.map((concept) => `<span class="concept-chip missing">${escapeHTML(concept)}</span>`).join("")
    : '<span class="concept-empty">You touched on every suggested concept. Nice work.</span>';
  const feedback = [];
  if (isModelEvaluation) {
    feedback.push(`<strong>Coach's read:</strong> ${escapeHTML(result.summary)}`);
    if (result.strengths.length) feedback.push(`<br><strong>Strengths:</strong> ${result.strengths.map(escapeHTML).join(" · ")}`);
    if (result.improvements.length) feedback.push(`<br><strong>Try next:</strong> ${result.improvements.map(escapeHTML).join(" · ")}`);
    if (result.fillerWords.length) feedback.push(`<br><strong>Possible fillers (local text scan):</strong> ${result.fillerWords.map(escapeHTML).join(", ")}`);
    else feedback.push("<br><strong>Filler words (local text scan):</strong> None detected.");
    if (result.repeated.length) feedback.push(`<br><strong>Repeated terms (local text scan):</strong> ${result.repeated.slice(0, 3).map(([word, count]) => `"${escapeHTML(word)}" (${count} times)`).join(", ")}`);
    else feedback.push("<br><strong>Repeated terms (local text scan):</strong> None detected.");
  } else {
    if (result.fillerCount) feedback.push(`<strong>${result.fillerCount} filler phrase${result.fillerCount === 1 ? "" : "s"} noticed.</strong> Try a short pause instead of ${result.fillerCount === 1 ? "filling the silence" : "filling every pause"}.`);
    else feedback.push("<strong>Nice, clean delivery.</strong> No common filler phrases spotted.");
    if (result.repeated.length) feedback.push(` Consider varying repeated words like ${result.repeated.slice(0, 3).map(([word]) => `"${escapeHTML(word)}"`).join(", ")}.`);
    else feedback.push(" Your key words feel balanced.");
    if (result.words < 35) feedback.push(" Add a little more context to make your example land.");
    else if (result.words > 220) feedback.push(" Consider trimming a detail or two to keep your answer focused.");
    else feedback.push(" Your answer length is in a useful practice range.");
    if (result.phrases.length) feedback.push(` We also spotted ${result.phrases.map(escapeHTML).join(", ")}.`);
  }
  $("#delivery-insight").innerHTML = feedback.join("");
  $("#analysis-card").querySelector("h2").textContent = isModelEvaluation ? "A closer look from your local coach." : "A solid start. Here's your signal.";
  activeAnalysisResult = result;
  activeAnalysisSource = source;
  renderAnalysisCategories();
  $("#analysis-card").classList.remove("hidden");
  $("#analysis-card").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function getAnalysisCategoryStatus(result, key) {
  const scoreByKey = {
    relevance: result.relevance,
    accuracy: result.technicalCorrectness,
    communication: result.clarity
  };
  if (Number.isInteger(scoreByKey[key])) return `${scoreByKey[key]}/100`;
  if (key === "relevance" || key === "accuracy") return "Not scored";
  if (key === "communication") return "Not scored";
  if (key === "confidence") return "Text-only";
  if (key === "fillers") return `${result.fillerCount || 0} found`;
  if (key === "repetition") return result.repeated && result.repeated.length ? `${result.repeated.length} terms` : "None found";
  if (key === "concepts") return result.missing && result.missing.length ? `${result.missing.length} to add` : "Covered";
  return `${result.sentenceCount || 0} sentences`;
}

function renderAnalysisCategories() {
  if (!activeAnalysisResult) return;
  const grid = $("#analysis-category-grid");
  grid.innerHTML = analysisCategories.map(([key, label]) => {
    const selected = key === practiceState.analysisCategory;
    return `<button type="button" class="analysis-category-card ${selected ? "selected" : ""}" data-analysis-category="${key}" aria-pressed="${selected}"><strong>${label}</strong><span>${escapeHTML(getAnalysisCategoryStatus(activeAnalysisResult, key))}</span></button>`;
  }).join("");
  renderAnalysisCategoryDetail();
}

function renderAnalysisCategoryDetail() {
  if (!activeAnalysisResult) return;
  const result = activeAnalysisResult;
  const sourceIsAI = activeAnalysisSource === "ollama";
  const label = analysisCategories.find(([key]) => key === practiceState.analysisCategory)?.[1] || "Answer analysis";
  const scores = {
    relevance: result.relevance,
    accuracy: result.technicalCorrectness,
    communication: result.clarity
  };
  const score = scores[practiceState.analysisCategory];
  let explanation = "";
  let suggestions = [];
  switch (practiceState.analysisCategory) {
    case "relevance":
      explanation = sourceIsAI
        ? result.summary || "The local model reviewed your answer against the question."
        : "The quick local check does not score semantic relevance. It checks for target concepts and answer structure only.";
      suggestions = sourceIsAI ? (result.improvements || []) : (result.missing || []).map((concept) => `Address ${concept} with a concrete example.`);
      break;
    case "accuracy":
      explanation = sourceIsAI
        ? "This is the local model's estimate of technical correctness, not a fact-check or hiring verdict."
        : "Technical accuracy is not scored by the quick local check. Use local AI feedback for an estimate, and verify important facts independently.";
      suggestions = sourceIsAI ? (result.improvements || []) : [];
      break;
    case "communication":
      explanation = `Clarity estimate: ${Number.isInteger(result.clarity) ? `${result.clarity}/100` : "not scored"}. The transcript contains ${result.words || 0} words across ${result.sentenceCount || 0} detected sentence${result.sentenceCount === 1 ? "" : "s"}.`;
      suggestions = (result.improvements || []).slice(0, 3);
      if (!suggestions.length && (result.words || 0) < 35) suggestions.push("Add context and a specific example to make your answer easier to follow.");
      break;
    case "confidence":
      explanation = "Confidence is not inferred from text alone. The local scan can flag possible hesitation phrases, but they are not a confidence score.";
      suggestions = result.hesitationPhrases && result.hesitationPhrases.length
        ? [`Possible hesitation phrases in this transcript: ${result.hesitationPhrases.join(", ")}.`]
        : ["No configured hesitation phrases were detected in this transcript."];
      break;
    case "fillers":
      explanation = `${result.fillerCount || 0} common filler phrase${result.fillerCount === 1 ? "" : "s"} detected by a local text scan.`;
      suggestions = result.fillerWords && result.fillerWords.length
        ? [`Detected: ${result.fillerWords.join(", ")}. Try a short pause in place of a filler.`]
        : ["No common filler phrases were detected in the transcript."];
      break;
    case "repetition":
      explanation = result.repeated && result.repeated.length
        ? `Repeated terms found: ${result.repeated.map(([word, count]) => `${word} (${count} times)`).join(", ")}.`
        : "No repeated terms met the local scan threshold.";
      suggestions = result.repeated && result.repeated.length
        ? ["Try varying repeated terms or removing phrases that do not add new evidence."]
        : ["Keep using specific, varied language in your next answer."];
      break;
    case "concepts":
      explanation = result.missing && result.missing.length
        ? `The answer did not clearly touch on: ${result.missing.join(", ")}.`
        : "Every target concept was detected in this answer.";
      suggestions = result.missing && result.missing.length
        ? result.missing.map((concept) => `Add one concrete detail about ${concept}.`).slice(0, 3)
        : ["Keep the evidence specific and connected to the question."];
      break;
    case "structure":
      explanation = `The local scan found ${result.sentenceCount || 0} sentence${result.sentenceCount === 1 ? "" : "s"}${result.phrases && result.phrases.length ? ` and cues for ${result.phrases.join(", ")}` : ""}.`;
      suggestions = (result.improvements || []).slice(0, 3);
      if (!suggestions.length && (result.sentenceCount || 0) < 3) suggestions.push("Try a clear situation, action, and outcome sequence.");
      break;
    default:
      explanation = "No analysis is available for this category.";
  }
  const scoreMarkup = Number.isInteger(score)
    ? `<span class="analysis-detail-score">${score}<small>/100</small></span>`
    : `<span class="analysis-detail-score unavailable">Not scored</span>`;
  const evidence = suggestions.length
    ? `<ul>${suggestions.map((suggestion) => `<li>${escapeHTML(suggestion)}</li>`).join("")}</ul>`
    : "<p>No additional suggestions were returned for this category.</p>";
  $("#analysis-category-detail").innerHTML = `<div class="analysis-detail-heading"><div><span class="card-overline">SELECTED SIGNAL</span><h3>${escapeHTML(label)}</h3></div>${scoreMarkup}</div><p>${escapeHTML(explanation)}</p><div class="analysis-detail-suggestions"><strong>What to try next</strong>${evidence}</div>`;
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function runAnalysis() {
  const text = answerInput.value.trim();
  const result = analyzeAnswer(text);
  if (result.words < 8) {
    showToast("Add a little more to your answer before reviewing it.");
    answerInput.focus();
    return;
  }
  renderAnalysis(result, "local");
  saveEvaluatedSession(result, text, "local");
}

function saveEvaluatedSession(result, text, source) {
  const sessions = getSessions();
  sessions.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role: currentQuestion.companyName
      ? `${currentQuestion.companyName} · ${currentQuestion.roleName || $("#role-select").value}`
      : $("#role-select").value,
    difficulty: practiceState.difficulty,
    mode: practiceState.mode,
    questionType: currentQuestion.type,
    questionCategory: currentQuestion.category,
    experienceLevel: $("#practice-experience").value,
    interviewLanguage: $("#interview-language").value,
    question: currentQuestion.text,
    answer: text,
    words: result.words,
    score: result.overall,
    coverage: result.coverage,
    clarity: result.clarity,
    relevance: result.relevance ?? null,
    technicalCorrectness: result.technicalCorrectness ?? null,
    fillerCount: result.fillerCount,
    missing: result.missing,
    source,
    model: result.model || null,
    date: new Date().toISOString()
  });
  if (saveSessions(sessions.slice(0, 50))) {
    refreshDashboard();
    showToast(source === "ollama" ? "Local model feedback saved on this device." : "Local check saved on this device.");
  }
}

function validateModelEvaluation(value) {
  const scores = ["overall", "relevance", "technicalCorrectness", "conceptCoverage", "clarity"];
  const lists = ["strengths", "improvements", "coveredConcepts", "missingConcepts"];
  if (!value || typeof value !== "object" || scores.some((key) => !Number.isInteger(value[key]) || value[key] < 0 || value[key] > 100)) {
    throw new Error("The local model returned incomplete scores. Try again.");
  }
  if (lists.some((key) => !Array.isArray(value[key]) || value[key].some((item) => typeof item !== "string")) || typeof value.summary !== "string" || typeof value.model !== "string") {
    throw new Error("The local model returned an invalid feedback format. Try again.");
  }
}

async function runModelEvaluation() {
  if (evaluationInProgress) return;
  const text = answerInput.value.trim();
  const localSignals = analyzeAnswer(text);
  if (localSignals.words < 8) {
    showToast("Add a little more to your answer before reviewing it.");
    answerInput.focus();
    return;
  }
  if (!ollamaAvailable) {
    showToast("The AI coach is not connected yet. Check the model status below.");
    await checkModelStatus();
    return;
  }
  const button = $("#ai-analyze-button");
  evaluationInProgress = true;
  button.disabled = true;
  button.textContent = "Asking local model…";
  try {
    const response = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(125000),
      body: JSON.stringify({
        role: $("#role-select").value,
        question: currentQuestion.choices
          ? `${currentQuestion.text}\nAnswer choices:\n${currentQuestion.choices.map((choice, index) => `${String.fromCharCode(65 + index)}. ${choice}`).join("\n")}`
          : currentQuestion.text,
        concepts: currentQuestion.concepts,
        answer: text,
        language: $("#interview-language").value,
        experienceLevel: $("#practice-experience").value
      })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || `Local model request failed (${response.status}).`);
    validateModelEvaluation(payload);
    const result = {
      ...payload,
      words: localSignals.words,
      coverage: payload.conceptCoverage,
      clarity: payload.clarity,
      covered: payload.coveredConcepts,
      missing: payload.missingConcepts,
      fillerCount: localSignals.fillerCount,
      fillerWords: localSignals.fillerWords,
      repeated: localSignals.repeated
    };
    renderAnalysis(result, "ollama");
    saveEvaluatedSession(result, text, "ollama");
  } catch (error) {
    console.error("Could not evaluate answer with the local model.", error);
    if (window.location.protocol === "file:") {
      showToast("Open the local app at http://127.0.0.1:3000 to use AI feedback.");
    } else if (error.name === "TimeoutError") {
      showToast("The local model took too long to respond. Try again or choose a smaller Ollama model.");
    } else if (error instanceof TypeError) {
      showToast("Can't reach the local app server. Open http://127.0.0.1:3000 and try again.");
    } else {
      showToast(error.message || "Could not reach Ollama. Check the local model status and try again.");
    }
  } finally {
    evaluationInProgress = false;
    button.disabled = !ollamaAvailable;
    button.innerHTML = 'Get AI feedback <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5"/></svg>';
  }
}

async function checkModelStatus() {
  const status = $("#model-status");
  const statusText = $("#model-status-text");
  const retryButton = $("#retry-model");
  const openAppLink = $("#open-local-app");
  const aiButton = $("#ai-analyze-button");
  retryButton.hidden = true;
  openAppLink.hidden = true;
  status.classList.remove("ready", "unavailable");
  if (window.location.protocol === "file:") {
    statusText.textContent = "This file cannot connect to AI. Open InterviewTwin from the local server.";
    openAppLink.hidden = false;
    aiButton.disabled = true;
    ollamaAvailable = false;
    updateCoachStatus("Open local app", false);
    return false;
  }
  statusText.textContent = "Checking local model…";
  retryButton.disabled = true;
  updateCoachStatus("Checking connection…", false);
  try {
    const response = await fetch("/api/health", { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error(`Local service returned HTTP ${response.status}.`);
    const health = await response.json();
    statusText.textContent = health.message || "Local model status unavailable.";
    ollamaAvailable = Boolean(health.available);
    aiButton.disabled = !ollamaAvailable;
    status.classList.toggle("ready", ollamaAvailable);
    status.classList.toggle("unavailable", !ollamaAvailable);
    retryButton.hidden = ollamaAvailable;
    updateCoachStatus(ollamaAvailable ? `Ready · ${health.model}` : "Model unavailable", ollamaAvailable);
    return ollamaAvailable;
  } catch (error) {
    console.error("Could not check the local model status.", error);
    statusText.textContent = "Can't reach the local server. Open InterviewTwin at http://127.0.0.1:3000.";
    openAppLink.hidden = false;
    retryButton.hidden = false;
    ollamaAvailable = false;
    aiButton.disabled = true;
    status.classList.add("unavailable");
    updateCoachStatus("Reconnect to AI", false);
    return false;
  } finally {
    retryButton.disabled = false;
  }
}

function updateCoachStatus(label, available) {
  $("#coach-status-label").textContent = label;
  $("#coach-status-dot").classList.toggle("ready", available);
}

async function startCoach() {
  if (window.location.protocol === "file:") {
    window.location.assign(LOCAL_APP_URL);
    return;
  }
  switchView("practice");
  if (!ollamaAvailable && !(await checkModelStatus())) {
    showToast("The AI coach is unavailable. Check its status below the answer box.");
    return;
  }
  if (analyzeAnswer(answerInput.value.trim()).words >= 8) {
    await runModelEvaluation();
    return;
  }
  $("#answer-input").scrollIntoView({ behavior: "smooth", block: "center" });
  answerInput.focus({ preventScroll: true });
  showToast("Record or type your answer here, then ask your AI co-pilot for feedback.");
}

function updateWordCount() {
  const words = tokenize(answerInput.value).length;
  $("#word-count").innerHTML = `${words} words <span>·</span> about ${words ? Math.max(1, Math.ceil(words / 130)) : 0} min`;
}

function setRecordingUI(active) {
  $("#record-button").classList.toggle("is-recording", active);
  $("#waveform").classList.toggle("is-active", active);
  $("#recording-status").classList.toggle("is-recording", active);
  $("#recording-status").innerHTML = active ? "<span></span> RECORDING" : "<span></span> READY WHEN YOU ARE";
  $("#recording-title").textContent = active ? "Listening to your answer" : "Record your answer";
  $("#recording-description").textContent = active ? "Tap the stop button when you've finished" : "Tap the mic and speak when you're ready";
}

function startSpeechRecognition(targetInput = answerInput) {
  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognitionAPI) {
    const note = targetInput === answerInput ? $("#transcription-note") : $("#mock-record-status");
    note.textContent = "Audio is recording, but this browser does not support live speech transcription. Type your answer below.";
    return null;
  }
  const speech = new SpeechRecognitionAPI();
  speech.continuous = true;
  speech.interimResults = true;
  speech.lang = ({ English: "en-US", Hindi: "hi-IN", Spanish: "es-ES" })[$("#interview-language").value] || navigator.language || "en-US";
  speech.onresult = (event) => {
    let transcript = "";
    for (let i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript + (event.results[i].isFinal ? " " : "");
    targetInput.value = transcript.trim();
    if (targetInput === answerInput) updateWordCount();
  };
  speech.onerror = (event) => {
    if (event.error !== "no-speech" && event.error !== "aborted") {
      const note = targetInput === answerInput ? $("#transcription-note") : $("#mock-record-status");
      note.textContent = `Transcription stopped (${event.error}). Your recording may still be available; you can also type your answer.`;
    }
  };
  try {
    speech.start();
    const note = targetInput === answerInput ? $("#transcription-note") : $("#mock-record-status");
    note.textContent = "Live transcription is on. Your browser's speech service may process audio; its settings determine handling.";
    return speech;
  } catch (error) {
    console.error("Could not start speech transcription.", error);
    const note = targetInput === answerInput ? $("#transcription-note") : $("#mock-record-status");
    note.textContent = "Live transcription couldn't start. You can still type your answer below.";
    return null;
  }
}

async function startRecording(targetInput = answerInput, button = $("#record-button")) {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    showToast(recordingTarget === targetInput ? "Recording is already in progress." : "Stop your current recording before starting another.");
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    showToast("Audio recording isn't available in this browser or page context.");
    const note = targetInput === answerInput ? $("#transcription-note") : $("#mock-record-status");
    note.textContent = "Recording requires a supported browser and a secure page (HTTPS or localhost).";
    return;
  }
  try {
    activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    recordingTarget = targetInput;
    recordingButton = button;
    mediaRecorder = new MediaRecorder(activeStream);
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      if (chunks.length) {
        const recording = new Blob(chunks, { type: mediaRecorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(recording);
        const link = document.createElement("a");
        link.href = url;
        link.download = `interviewtwin-answer-${new Date().toISOString().slice(0, 10)}.webm`;
        link.textContent = "Download your audio recording";
        link.className = targetInput === answerInput ? "audio-download" : "audio-download mock-audio-download";
        link.style.cssText = "display:inline-block;margin-top:8px;color:#8E7692;font-size:9px;";
        const existing = document.querySelector(targetInput === answerInput ? ".audio-download:not(.mock-audio-download)" : ".mock-audio-download");
        if (existing) existing.remove();
        if (targetInput === answerInput) $(".answer-footer").insertAdjacentElement("afterend", link);
        else targetInput.insertAdjacentElement("afterend", link);
        showToast("Recording ready. Download it if you'd like to keep a copy.");
      }
      if (activeStream) activeStream.getTracks().forEach((track) => track.stop());
      activeStream = null;
      recordingTarget = null;
      recordingButton = null;
    };
    mediaRecorder.start();
    recognition = startSpeechRecognition(targetInput);
    recordingStarted = Date.now();
    if (targetInput === answerInput) {
      $("#record-timer").textContent = "00:00";
      timerInterval = setInterval(updateTimer, 1000);
      setRecordingUI(true);
    } else {
      button.textContent = "Stop recording";
      button.setAttribute("aria-pressed", "true");
      $("#mock-record-status").textContent = "Recording and transcribing…";
    }
  } catch (error) {
    console.error("Could not access the microphone.", error);
    const message = error.name === "NotAllowedError" ? "Microphone permission was denied. Allow access in your browser settings to record." : "Couldn't access your microphone. Check that it's connected and try again.";
    showToast(message);
    const note = targetInput === answerInput ? $("#transcription-note") : $("#mock-record-status");
    note.textContent = message;
    if (activeStream) activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
  }
}

function updateTimer() {
  const elapsed = Math.floor((Date.now() - recordingStarted) / 1000);
  $("#record-timer").textContent = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
}

function stopRecording() {
  const targetInput = recordingTarget;
  const button = recordingButton;
  if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
  if (recognition) {
    try { recognition.stop(); } catch (error) { console.error("Could not stop speech transcription.", error); }
  }
  recognition = null;
  clearInterval(timerInterval);
  timerInterval = null;
  if (targetInput === answerInput || !targetInput) {
    setRecordingUI(false);
    $("#transcription-note").textContent = "Recording is available to download. Live transcription may use your browser's speech service; answer scoring and saved sessions stay on this device.";
  } else {
    if (button) {
      button.textContent = "Record / transcribe";
      button.setAttribute("aria-pressed", "false");
    }
    $("#mock-record-status").textContent = "Recording stopped. The transcript will be submitted for AI feedback.";
  }
  recordingTarget = null;
  recordingButton = null;
}

function formatRelativeDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently";
  const day = new Date();
  const days = Math.floor((new Date(day.getFullYear(), day.getMonth(), day.getDate()) - new Date(date.getFullYear(), date.getMonth(), date.getDate())) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getReadiness(sessions) {
  if (!sessions.length) return null;
  const recent = sessions.slice(0, 5);
  return Math.round(recent.reduce((sum, session) => sum + session.score, 0) / recent.length);
}

function renderRecent(sessions) {
  const list = $("#recent-list");
  if (!sessions.length) {
    list.innerHTML = '<div class="empty-state"><span class="empty-mark">✳</span><p>Your sessions will show up here.</p><span>Start with one question above.</span></div>';
    return;
  }
  list.innerHTML = sessions.slice(0, 3).map((session) => `<div class="recent-item"><span class="recent-item-icon">✳</span><div class="recent-item-copy"><strong>${escapeHTML(session.role)}</strong><span>${formatRelativeDate(session.date)} · ${session.words} words</span></div><span class="recent-score">${session.score}</span></div>`).join("");
}

function renderHistory(sessions) {
  $("#history-count").textContent = `${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}`;
  const container = $("#history-list");
  if (!sessions.length) {
    container.innerHTML = '<div class="history-empty"><span>✳</span><h3>Your story starts with a practice session.</h3><p>Finish your first answer and it will appear here.</p><button class="primary-cta" data-go-practice>Go to practice room →</button></div>';
    return;
  }
  container.innerHTML = `<div class="history-table-head"><span>QUESTION</span><span>ROLE</span><span>STRENGTH</span><span>DATE</span></div>${sessions.map((session) => `<div class="history-row"><span class="history-question" title="${escapeHTML(session.question)}">${escapeHTML(session.question)}</span><span class="history-role">${escapeHTML(session.role)}</span><span class="history-score">${session.score}<span style="font:400 8px 'DM Sans',sans-serif;color:#9aa59e"> /100</span></span><span class="history-date">${formatRelativeDate(session.date)}</span></div>`).join("")}`;
}

function getExercisePlan(sessions) {
  const plan = exercises.map((exercise) => ({ ...exercise }));
  const latest = sessions[0];
  if (!latest) return plan;
  if (latest.missing && latest.missing.length) {
    const concept = latest.missing[0];
    return [
      {
        ...plan[0],
        title: `Bring ${concept} into your story`,
        description: `This idea wasn't detected in your latest answer. Practice adding it with a specific example.`,
        prompt: `In 2–3 sentences, add "${concept}" to your answer for: ${latest.question}`
      },
      ...plan.slice(1)
    ];
  }
  if (latest.fillerCount > 0) {
    return [
      {
        ...plan[0],
        title: "Swap filler words for a pause",
        description: `Your last answer included ${latest.fillerCount} common filler phrase${latest.fillerCount === 1 ? "" : "s"}. Practice a calm pause between ideas.`,
        prompt: `Write a clear opening for this answer, placing [pause] where you'd take a breath: ${latest.question}`
      },
      ...plan.slice(1)
    ];
  }
  return plan;
}

function refreshDashboard() {
  const sessions = getSessions();
  const totalWords = sessions.reduce((sum, session) => sum + (session.words || 0), 0);
  const average = sessions.length ? Math.round(sessions.reduce((sum, session) => sum + session.score, 0) / sessions.length) : null;
  const readiness = getReadiness(sessions);
  $("#session-count").textContent = sessions.length;
  $("#stat-sessions").textContent = sessions.length;
  $("#stat-words").textContent = totalWords > 999 ? `${(totalWords / 1000).toFixed(1)}k` : totalWords;
  $("#stat-average").textContent = average === null ? "—" : average;
  $("#readiness-score").textContent = readiness === null ? "—" : readiness;
  $("#readiness-suffix").textContent = readiness === null ? "Start" : "/100";
  $("#readiness-copy").textContent = readiness === null
    ? "Your first practice session is one small step away."
    : `Your recent answers are averaging ${readiness}. Keep practicing to build your signal.`;
  $("#readiness-ring-fill").style.strokeDashoffset = readiness === null ? "232.5" : String(232.5 * (1 - readiness / 100));
  $("#streak-label").textContent = sessions.length ? `${sessions.length} ${sessions.length === 1 ? "rep" : "reps"} in the bank` : "Fresh start";
  $("#focus-complete").textContent = `${getCompletedExercises().length} of 3 reps`;
  $("#focus-progress-bar").style.width = `${Math.min(getCompletedExercises().length, 3) / 3 * 100}%`;
  const latest = sessions[0];
  const plan = getExercisePlan(sessions);
  const missingConcept = latest && latest.missing && latest.missing.length
    ? latest.missing[0].length > 44 ? `${latest.missing[0].slice(0, 41)}…` : latest.missing[0]
    : null;
  const focusTitle = latest && latest.missing && latest.missing.length
    ? `Add ${missingConcept} next time`
    : latest && latest.fillerCount > 0
      ? "Trade filler words for pauses"
      : "Make your impact measurable";
  const focusCopy = latest && latest.missing && latest.missing.length
    ? `Your latest answer could use ${missingConcept}. Try the first focused rep to work it in.`
    : latest && latest.fillerCount > 0
      ? `We noticed ${latest.fillerCount} filler phrase${latest.fillerCount === 1 ? "" : "s"}. A brief pause can make your next answer clearer.`
      : "Strong answers pair what you did with the outcome it created.";
  $("#focus-title").textContent = focusTitle;
  $("#focus-description").textContent = focusCopy;
  $("#exercise-focus-title").textContent = focusTitle;
  $("#exercise-focus-copy").textContent = latest
    ? `${focusCopy} These quick drills help you turn good answers into memorable ones.`
    : "Build the habit of pairing an action with a clear, specific outcome. These quick drills help you turn good answers into memorable ones.";
  $("#progress-readiness").textContent = readiness === null ? "—" : `${readiness}/100`;
  $("#progress-sessions").textContent = sessions.length;
  $("#progress-average").textContent = average === null ? "—" : `${average}/100`;
  $("#progress-words").textContent = totalWords > 999 ? `${(totalWords / 1000).toFixed(1)}k` : totalWords;
  renderRecent(sessions);
  renderHistory(sessions);
  renderExercises(plan);
  renderProgressCategory(practiceState.progressCategory);
}

function getSessionAverage(sessions, key) {
  const values = sessions.map((session) => session[key]).filter((value) => Number.isFinite(value));
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
}

function renderProgressCategory(category) {
  const selectedCategory = ["overall", "technical", "communication", "problem_solving", "history", "improvement"].includes(category)
    ? category
    : "overall";
  practiceState.progressCategory = selectedCategory;
  document.querySelectorAll("[data-progress-category]").forEach((tab) => {
    const selected = tab.dataset.progressCategory === selectedCategory;
    tab.classList.toggle("selected", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  document.querySelectorAll("[data-progress-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.progressPanel !== selectedCategory;
  });
  const detail = $("#progress-category-detail");
  const needsDetail = !["overall", "history"].includes(selectedCategory);
  detail.classList.toggle("hidden", !needsDetail);
  if (!needsDetail) return;

  const sessions = getSessions();
  let title = "";
  let description = "";
  let metrics = [];
  let note = "";
  if (selectedCategory === "technical") {
    title = "Technical skills";
    description = "Technical question sessions and correctness scores saved from AI evaluations.";
    const technicalSessions = sessions.filter((session) => ["technical_theory", "coding", "multiple_choice", "system_design"].includes(session.questionType));
    const correctness = getSessionAverage(technicalSessions, "technicalCorrectness");
    const modelEvaluations = technicalSessions.filter((session) => Number.isFinite(session.technicalCorrectness)).length;
    metrics = [
      ["Technical practice sessions", String(technicalSessions.length), "Based on saved question types"],
      ["Average AI accuracy estimate", correctness === null ? "Not scored" : `${correctness}/100`, `${modelEvaluations} model-evaluated answer${modelEvaluations === 1 ? "" : "s"}`]
    ];
    note = technicalSessions.length ? "Accuracy values are model estimates, not verified facts. Quick local checks do not score technical accuracy." : "Your technical performance will appear after you save technical or coding practice.";
  } else if (selectedCategory === "communication") {
    title = "Communication skills";
    description = "Clarity and delivery signals recorded from your saved answers.";
    const clarity = getSessionAverage(sessions, "clarity");
    const fillerValues = sessions.map((session) => session.fillerCount).filter(Number.isFinite);
    const averageFillers = fillerValues.length
      ? (fillerValues.reduce((sum, value) => sum + value, 0) / fillerValues.length).toFixed(1)
      : null;
    metrics = [
      ["Average clarity", clarity === null ? "Not scored" : `${clarity}/100`, `${sessions.filter((session) => Number.isFinite(session.clarity)).length} saved answers`],
      ["Average filler phrases", averageFillers === null ? "Not tracked" : averageFillers, `${fillerValues.length} saved answers with a local text scan`]
    ];
    note = sessions.length ? "Clarity is an estimate based on each saved analysis. Filler counts are text scans, not audio confidence measurements." : "Complete an answer analysis to start building communication signals.";
  } else if (selectedCategory === "problem_solving") {
    title = "Problem-solving skills";
    description = "Performance for saved coding, scenario, project, and system-design prompts.";
    const problemSessions = sessions.filter((session) => ["coding", "multiple_choice", "scenario_based", "project_based", "system_design"].includes(session.questionType));
    const average = getSessionAverage(problemSessions, "score");
    metrics = [
      ["Relevant practice sessions", String(problemSessions.length), "Classified by saved question type"],
      ["Average answer strength", average === null ? "Not available" : `${average}/100`, `${problemSessions.length} saved answer${problemSessions.length === 1 ? "" : "s"}`]
    ];
    note = problemSessions.length ? "These values summarize only saved sessions in the selected question types." : "Choose Coding, Scenario-based, Project-based, or System design practice to populate this view.";
  } else {
    title = "Improvement areas";
    description = "Suggestions taken from your most recent saved answer analysis.";
    const latest = sessions[0];
    if (latest) {
      const missing = Array.isArray(latest.missing) ? latest.missing : [];
      metrics = missing.length
        ? missing.slice(0, 4).map((concept) => [concept, "Practice next", "Concept not detected in your latest answer"])
        : latest.fillerCount > 0
          ? [["Filler phrases", `${latest.fillerCount} detected`, "Try replacing fillers with a brief pause"]]
          : [["No specific gap recorded", "Keep practicing", "Your latest analysis did not flag a missing concept or filler phrase"]];
      note = `Based on the latest saved session: ${formatRelativeDate(latest.date)}.`;
    } else {
      metrics = [["No saved analysis yet", "—", "Complete a practice answer to see targeted suggestions"]];
      note = "Improvement areas are derived from your saved analysis, not predicted.";
    }
  }
  detail.innerHTML = `
    <div class="progress-detail-heading"><span class="card-overline">YOUR SAVED PRACTICE</span><h2>${escapeHTML(title)}</h2><p>${escapeHTML(description)}</p></div>
    <div class="progress-detail-metrics">${metrics.map(([label, value, caption]) => `<article class="progress-detail-metric"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong><small>${escapeHTML(caption)}</small></article>`).join("")}</div>
    <p class="progress-data-note">${escapeHTML(note)}</p>
  `;
}

function renderExercises(plan) {
  const completed = getCompletedExercises();
  $("#exercise-list").innerHTML = plan.map((exercise, index) => {
    const done = completed.includes(index);
    const title = escapeHTML(exercise.title);
    return `<article class="exercise-card ${done ? "is-complete" : ""}"><span class="exercise-number">REP 0${index + 1}</span><h3>${title}</h3><p>${escapeHTML(exercise.description)}</p><div class="exercise-card-footer"><span class="exercise-duration">${escapeHTML(exercise.duration)}</span><button class="exercise-start" data-exercise="${index}">${done ? "Practice again →" : "Start exercise →"}</button></div><div class="exercise-practice"><p>${escapeHTML(exercise.prompt)}</p><textarea aria-label="${title} response" placeholder="Write your quick practice response…"></textarea><button class="exercise-save" data-save-exercise="${index}">Save this rep</button></div></article>`;
  }).join("");
}

async function hubRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(path, { credentials: "same-origin", ...options });
  } catch (error) {
    console.error("Could not reach the Company Interview Hub service.", error);
    throw new Error("Can't reach the local InterviewTwin server. Make sure it is running and try again.");
  }
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    console.error("The Company Hub returned unreadable data.", error);
    throw new Error("The local server returned an unreadable response.");
  }
  if (!response.ok) throw new Error(payload.error || `Company Hub request failed (${response.status}).`);
  return payload;
}

function hubSelectedCompany() {
  return companyHub.companies.find((company) => company.id === Number(companyHub.selectedCompanyId));
}

function renderHubError(target, error) {
  target.innerHTML = `<div class="hub-empty-state"><span>!</span><h3>Couldn't load this section</h3><p>${escapeHTML(error.message || "Try again in a moment.")}</p><button class="outline-button" type="button" data-hub-retry="${escapeHTML(target.id)}">Try again</button></div>`;
}

function fillCategories() {
  document.querySelectorAll(".hub-category-select").forEach((select) => {
    const firstOption = select.querySelector("option");
    const initial = firstOption ? `<option value="">${escapeHTML(firstOption.textContent)}</option>` : "";
    select.innerHTML = initial + companyHub.categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("");
  });
  const categoryFilter = $("#question-category-filter");
  categoryFilter.innerHTML = '<option value="">All categories</option>' + companyHub.categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("");
}

function renderCompanyOptions() {
  const options = companyHub.companies.map((company) => `<option value="${company.id}">${escapeHTML(company.name)}</option>`).join("");
  $("#hub-company-select").innerHTML = options;
  const practiceCompanySelect = $("#practice-company-select");
  practiceCompanySelect.innerHTML = '<option value="">Choose a company</option>' + options;
  const preferredCompanyId = companyHub.selectedCompanyId || savedPracticePreferences.preferredCompanyId;
  if (companyHub.companies.some((company) => String(company.id) === String(preferredCompanyId))) {
    practiceCompanySelect.value = String(preferredCompanyId);
  }
  document.querySelectorAll(".hub-company-select,.admin-company-select").forEach((select) => {
    const selected = select.value || String(companyHub.selectedCompanyId || "");
    select.innerHTML = options;
    if (companyHub.companies.some((company) => String(company.id) === selected)) select.value = selected;
  });
}

function renderCompanies() {
  const query = $("#company-search").value.trim().toLowerCase();
  const filtered = companyHub.companies.filter((company) => company.name.toLowerCase().includes(query));
  const grid = $("#company-grid");
  if (!filtered.length) {
    grid.innerHTML = '<div class="company-empty">No companies match that search. Administrators can add more to the catalog.</div>';
    return;
  }
  grid.innerHTML = filtered.map((company) => `
    <button class="company-card ${company.id === Number(companyHub.selectedCompanyId) ? "selected" : ""}" type="button" data-company-id="${company.id}" aria-pressed="${company.id === Number(companyHub.selectedCompanyId)}">
      <span class="company-mark">${escapeHTML(company.logo || company.name.slice(0, 2).toUpperCase())}</span>
      <span class="company-card-name">${escapeHTML(company.name)}</span>
    </button>
  `).join("");
}

async function fetchRoles(companyId, level) {
  const key = `${companyId}:${level}`;
  if (companyHub.roleCache.has(key)) return companyHub.roleCache.get(key);
  const result = await hubRequest(`/api/hub/roles?companyId=${encodeURIComponent(companyId)}&experienceLevel=${encodeURIComponent(level)}`);
  companyHub.roleCache.set(key, result.roles);
  return result.roles;
}

async function populateRoleSelect(select, companyId, level, selectedRoleId) {
  select.disabled = true;
  select.innerHTML = '<option value="">Loading roles…</option>';
  if (!companyId) {
    select.innerHTML = '<option value="">Choose a company first</option>';
    return [];
  }
  const roles = await fetchRoles(companyId, level);
  select.innerHTML = roles.length
    ? roles.map((role) => `<option value="${role.id}">${escapeHTML(role.roleName)}</option>`).join("")
    : '<option value="">No roles available</option>';
  if (selectedRoleId && roles.some((role) => role.id === Number(selectedRoleId))) select.value = String(selectedRoleId);
  select.disabled = !roles.length;
  return roles;
}

async function updateDependentRoles(companySelect) {
  const form = companySelect.closest("form");
  if (!form) return;
  const roleSelect = form.querySelector('select[name="roleId"]');
  if (!roleSelect) return;
  const levelSelect = form.querySelector('select[name="experienceLevel"]');
  await populateRoleSelect(roleSelect, companySelect.value, levelSelect ? levelSelect.value : "Fresher");
}

async function syncHubForms() {
  const companyOptions = [...document.querySelectorAll(".hub-company-select,.admin-company-select")];
  companyOptions.forEach((select) => {
    if (!select.value && companyHub.selectedCompanyId) select.value = String(companyHub.selectedCompanyId);
  });
  const roleSelects = [...document.querySelectorAll('form select[name="roleId"]')];
  await Promise.all(roleSelects.map(async (select) => {
    const form = select.closest("form");
    const companySelect = form && form.querySelector('select[name="companyId"]');
    const levelSelect = form && form.querySelector('select[name="experienceLevel"]');
    if (companySelect) await populateRoleSelect(select, companySelect.value, levelSelect ? levelSelect.value : "Fresher", select.value);
  }));
}

async function selectHubCompany(companyId) {
  const company = companyHub.companies.find((item) => item.id === Number(companyId));
  if (!company) return;
  companyHub.selectedCompanyId = company.id;
  $("#hub-company-select").value = String(company.id);
  $("#practice-company-select").value = String(company.id);
  persistPracticePreferences();
  if (practiceState.mode === "company") updatePracticeSelection(false);
  $("#selected-company-mark").textContent = company.logo || company.name.slice(0, 2).toUpperCase();
  $("#selected-company-name").textContent = company.name;
  $("#selected-company-description").textContent = company.description || "Company-specific catalog. Historical data appears only when sourced questions or approved candidate experiences are available.";
  const website = $("#selected-company-website");
  website.hidden = !company.website;
  website.href = company.website || "#";
  renderCompanies();
  const roleSelect = $("#hub-role-select");
  const roles = await populateRoleSelect(roleSelect, company.id, $("#hub-level-select").value, roleSelect.value);
  companyHub.roles = roles;
  await syncHubForms();
  await refreshHubCompanyData();
}

async function loadHubCatalog() {
  try {
    const data = await hubRequest("/api/hub/bootstrap");
    companyHub.companies = data.companies;
    companyHub.categories = data.categories;
    companyHub.experienceLevels = data.experienceLevels;
    companyHub.user = data.user;
    fillCategories();
    renderCompanyOptions();
    setHubUser(data.user);
    renderCompanies();
    if (companyHub.companies.length) {
      const current = companyHub.companies.find((company) => company.id === Number(companyHub.selectedCompanyId));
      await selectHubCompany(current ? current.id : companyHub.companies[0].id);
    } else {
      $("#question-grid").innerHTML = '<div class="hub-empty-state"><h3>No active companies yet</h3><p>An administrator can add companies to get started.</p></div>';
    }
    if (companyHub.user && companyHub.user.role === "admin") $("#open-admin-panel").hidden = false;
    await loadMockHistory();
  } catch (error) {
    console.error("Could not initialize the Company Interview Hub.", error);
    renderHubError($("#question-grid"), error);
    $("#question-data-note").textContent = "The catalog is unavailable until the local server is running.";
  }
}

async function refreshHubCompanyData() {
  if (!companyHub.selectedCompanyId || !$("#hub-role-select").value) {
    companyHub.questions = [];
    renderQuestions();
    return;
  }
  await Promise.all([
    loadHubQuestions(),
    loadHubExperiences(),
    loadHubTrends()
  ]);
}

function questionQueryString() {
  const params = new URLSearchParams({
    companyId: String(companyHub.selectedCompanyId),
    roleId: $("#hub-role-select").value,
    experienceLevel: $("#hub-level-select").value
  });
  const filters = [
    ["category", $("#question-category-filter").value],
    ["difficulty", $("#question-difficulty-filter").value],
    ["year", $("#question-year-filter").value.trim()],
    ["round", $("#question-round-filter").value.trim()],
    ["search", $("#question-search").value.trim()]
  ];
  filters.forEach(([key, value]) => { if (value) params.set(key, value); });
  return params.toString();
}

async function loadHubQuestions() {
  const grid = $("#question-grid");
  grid.innerHTML = '<div class="hub-empty-state"><span>…</span><h3>Loading questions</h3><p>Checking attributed company data.</p></div>';
  try {
    const data = await hubRequest(`/api/hub/questions?${questionQueryString()}`);
    companyHub.questions = data.questions;
    renderQuestions();
  } catch (error) {
    console.error("Could not load company questions.", error);
    renderHubError(grid, error);
  }
}

function questionSourceAllowed(question) {
  const filter = $("#question-source-filter").value;
  if (filter === "ai_generated") return question.sourceType === "ai_generated";
  if (filter === "reported") return question.sourceType !== "ai_generated";
  return true;
}

function renderQuestions() {
  const grid = $("#question-grid");
  const questions = companyHub.questions.filter(questionSourceAllowed);
  const note = $("#question-data-note");
  if (!questions.length) {
    if ($("#question-source-filter").value === "ai_generated") {
      note.textContent = "AI-generated practice prompts appear here after you start a company mock interview.";
      grid.innerHTML = '<div class="hub-empty-state"><span>✳</span><h3>No saved AI practice prompts yet</h3><p>Start a mock interview to generate original practice questions. They will be labeled as AI-generated and are not represented as historical interview questions.</p><button class="primary-cta" type="button" data-hub-tab="mock">Start a mock interview →</button></div>';
    } else {
      note.textContent = "No historical or candidate-reported questions are currently stored for this selection. No interview history is being invented.";
      grid.innerHTML = '<div class="hub-empty-state"><span>✳</span><h3>No attributed questions yet</h3><p>This company, role, and experience level have no approved historical or candidate-reported questions. Use AI-generated practice separately, or share an experience with the community.</p><button class="primary-cta" type="button" data-hub-tab="mock">Try AI-generated practice →</button></div>';
    }
    return;
  }
  note.textContent = `${questions.length} question${questions.length === 1 ? "" : "s"} in this filtered view. Source and verification status are shown on every question.`;
  grid.innerHTML = questions.map((question) => `
    <article class="hub-question-card">
      <div class="question-card-meta"><span class="source-badge ${question.sourceType === "ai_generated" ? "ai" : ""}">${escapeHTML(question.sourceLabel)}</span><span class="meta-chip">${escapeHTML(question.verificationStatus)}</span></div>
      <h3>${escapeHTML(question.question)}</h3>
      <p>${escapeHTML(question.description || question.expectedConcepts.slice(0, 4).join(" · "))}</p>
      <div class="question-card-meta"><span class="meta-chip">${escapeHTML(question.category)}</span><span class="meta-chip">${escapeHTML(question.difficulty)}</span>${question.interviewRound ? `<span class="meta-chip">${escapeHTML(question.interviewRound)}</span>` : ""}${question.reportedYear ? `<span class="meta-chip">${question.reportedYear}</span>` : ""}</div>
      <div class="hub-card-footer"><small>${escapeHTML(question.roleName)} · ${question.ratingCount ? `${question.ratingAverage.toFixed(1)} ★ (${question.ratingCount})` : "Not rated"}</small><div class="hub-card-actions"><button type="button" data-question-action="details" data-question-id="${question.id}">Details</button><button type="button" data-question-action="practice" data-question-id="${question.id}">Practice</button></div></div>
    </article>
  `).join("");
}

function renderQuestionDetails(question) {
  companyHub.activeQuestion = question;
  const related = companyHub.questions.filter((candidate) => candidate.id !== question.id && candidate.category === question.category).slice(0, 4);
  const detail = $("#question-details");
  detail.innerHTML = `
    <span class="card-overline">QUESTION DETAIL</span>
    <h2>${escapeHTML(question.question)}</h2>
    <div class="question-detail-meta">
      <span class="source-badge ${question.sourceType === "ai_generated" ? "ai" : ""}">${escapeHTML(question.sourceLabel)}</span>
      <span class="meta-chip">${escapeHTML(question.verificationStatus)}</span>
      <span class="meta-chip">${escapeHTML(question.companyName)} · ${escapeHTML(question.roleName)}</span>
      <span class="meta-chip">${escapeHTML(question.experienceLevel)} · ${escapeHTML(question.difficulty)}</span>
      <span class="meta-chip">${escapeHTML(question.category)}</span>
      ${question.interviewRound ? `<span class="meta-chip">${escapeHTML(question.interviewRound)}</span>` : ""}
      ${question.reportedYear ? `<span class="meta-chip">Reported ${question.reportedYear}</span>` : ""}
    </div>
    ${question.description ? `<div class="question-detail-copy">${escapeHTML(question.description)}</div>` : ""}
    <div class="question-detail-section"><h3>Expected concepts</h3><div class="concept-list">${question.expectedConcepts.map((concept) => `<span class="concept-chip">${escapeHTML(concept)}</span>`).join("")}</div></div>
    ${question.hints ? `<div class="question-detail-section"><h3>Hints</h3><div class="question-detail-copy">${escapeHTML(question.hints)}</div></div>` : ""}
    ${question.explanation ? `<div class="question-detail-section"><h3>Example answer / explanation</h3><div class="question-detail-copy">${escapeHTML(question.explanation)}</div></div>` : ""}
    <div class="question-detail-section"><h3>Source and verification</h3><div class="question-detail-copy">${escapeHTML(question.sourceDetails || "No additional source attribution supplied.")}${question.sourceUrl ? ` · <a href="${escapeHTML(question.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>` : ""}</div></div>
    <div class="question-detail-actions">
      <button class="primary-cta" type="button" data-detail-action="practice">Practice now</button>
      <button class="outline-button" type="button" data-detail-action="save">${question.isSaved ? "Saved" : "Save question"}</button>
      <button class="outline-button" type="button" data-detail-action="complete">${question.isCompleted ? "Completed" : "Mark completed"}</button>
      <button class="outline-button" type="button" data-detail-action="report">Report question</button>
      <button class="outline-button" type="button" data-detail-action="similar">View similar</button>
    </div>
    <label class="rating-control">Rate usefulness <select id="question-rating"><option value="">Choose…</option>${[1, 2, 3, 4, 5].map((rating) => `<option value="${rating}">${rating} star${rating === 1 ? "" : "s"}</option>`).join("")}</select><span>${question.ratingCount ? `${question.ratingCount} rating${question.ratingCount === 1 ? "" : "s"}` : "No ratings yet"}</span></label>
    ${related.length ? `<div class="question-detail-section"><h3>Similar questions</h3>${related.map((item) => `<button class="text-button" type="button" data-related-question="${item.id}">${escapeHTML(item.question)}</button>`).join("")}</div>` : ""}
  `;
  const dialog = $("#question-dialog");
  if (!dialog.open) dialog.showModal();
}

function openQuestion(questionId) {
  const question = companyHub.questions.find((item) => item.id === Number(questionId));
  if (!question) {
    showToast("That question is no longer in the current results. Refresh the list and try again.");
    return;
  }
  renderQuestionDetails(question);
}

function practiceHubQuestion(question) {
  currentQuestion = {
    category: `${question.companyName} · ${question.category.toUpperCase()}`,
    text: question.question,
    concepts: question.expectedConcepts,
    companyName: question.companyName,
    roleName: question.roleName
  };
  currentQuestionIndex = 0;
  setQuestion(currentQuestion, 0);
  answerInput.value = "";
  updateWordCount();
  $("#analysis-card").classList.add("hidden");
  $("#question-dialog").close();
  switchView("practice");
  showToast(`${question.sourceLabel} opened in the practice room.`);
}

async function loadHubExperiences() {
  const list = $("#experience-list");
  list.innerHTML = '<div class="hub-empty-state"><h3>Loading experiences</h3></div>';
  const params = new URLSearchParams({
    companyId: String(companyHub.selectedCompanyId),
    roleId: $("#hub-role-select").value,
    experienceLevel: $("#hub-level-select").value
  });
  try {
    const data = await hubRequest(`/api/hub/experiences?${params}`);
    companyHub.experiences = data.experiences;
    renderExperiences();
  } catch (error) {
    console.error("Could not load interview experiences.", error);
    renderHubError(list, error);
  }
}

function renderExperiences() {
  const list = $("#experience-list");
  if (!companyHub.experiences.length) {
    list.innerHTML = '<div class="hub-empty-state"><span>✳</span><h3>No approved experiences yet</h3><p>There are no published candidate experiences for this selection. Submissions appear only after moderator review.</p><button class="outline-button" type="button" data-open-contribution="experience">Share an experience</button></div>';
    return;
  }
  list.innerHTML = companyHub.experiences.map((experience) => `
    <article class="experience-card">
      <div class="experience-meta"><span class="meta-chip">${escapeHTML(experience.companyName)}</span><span class="meta-chip">${escapeHTML(experience.roleName)} · ${escapeHTML(experience.experienceLevel)}</span><span class="meta-chip">${experience.reportedYear || "Date not reported"}</span><span class="meta-chip">${experience.interviewRounds} rounds · ${escapeHTML(experience.difficulty)}</span></div>
      <h3>Candidate experience</h3>
      <p>${escapeHTML(experience.description)}</p>
      ${experience.questionsAsked.length ? `<div class="experience-questions"><strong>Questions shared</strong><ul>${experience.questionsAsked.map((question) => `<li>${escapeHTML(question)}</li>`).join("")}</ul></div>` : ""}
      ${experience.selectionExperience ? `<p><strong>Selection experience:</strong> ${escapeHTML(experience.selectionExperience)}</p>` : ""}
      ${experience.tips ? `<p><strong>Candidate tips:</strong> ${escapeHTML(experience.tips)}</p>` : ""}
      <div class="experience-meta"><span class="meta-chip">Moderated candidate report</span></div>
    </article>
  `).join("");
}

async function loadHubTrends() {
  const target = $("#company-trends");
  target.innerHTML = '<div class="hub-empty-state"><h3>Loading company trends</h3></div>';
  try {
    const data = await hubRequest(`/api/hub/trends?companyId=${encodeURIComponent(companyHub.selectedCompanyId)}`);
    companyHub.trends = data.trends;
    renderTrends();
  } catch (error) {
    console.error("Could not load company trends.", error);
    renderHubError(target, error);
  }
}

function renderTrendList(title, rows) {
  return `<section class="trend-list-card"><h3>${escapeHTML(title)}</h3>${rows.length
    ? rows.map((row) => `<div class="trend-row"><span>${escapeHTML(String(row.label))}</span><strong>${Number(row.count)}</strong></div>`).join("")
    : '<p class="trend-empty">No approved attributed data for this section yet.</p>'}</section>`;
}

function renderTrends() {
  const target = $("#company-trends");
  const trends = companyHub.trends;
  if (!trends) return;
  const counts = trends.counts;
  const hasReportedData = counts.reportedQuestions > 0 || counts.approvedExperiences > 0;
  target.innerHTML = `
    <div class="trends-overview">
      <div class="trend-count-card"><strong>${counts.reportedQuestions}</strong><span>Verified or candidate-reported questions</span></div>
      <div class="trend-count-card"><strong>${counts.approvedExperiences}</strong><span>Approved interview experiences</span></div>
      <div class="trend-count-card"><strong>${counts.aiGeneratedPracticeQuestions}</strong><span>AI practice prompts (not historical)</span></div>
    </div>
    <p class="hub-data-note">${escapeHTML(trends.note)}</p>
    ${hasReportedData
      ? `<div class="trend-grid">${renderTrendList("Frequently reported topics", trends.topics)}${renderTrendList("Most discussed skills", trends.skills)}${renderTrendList("Reported difficulty", trends.difficulty)}${renderTrendList("Interview round patterns", trends.rounds)}${renderTrendList("Commonly reported questions", trends.commonQuestions)}<section class="trend-list-card"><h3>Recent candidate experiences</h3>${trends.recentExperiences.length ? trends.recentExperiences.map((item) => `<div class="trend-row"><span>${escapeHTML(item.roleName)} · ${item.reportedYear || "Year not reported"}</span><strong>${item.interviewRounds} rounds</strong></div>`).join("") : '<p class="trend-empty">No approved experiences yet.</p>'}</section></div>`
      : '<div class="hub-empty-state"><span>✳</span><h3>Not enough attributed data to show trends</h3><p>We will show these summaries only after questions or experiences have been approved and stored. AI-generated practice prompts are counted separately and do not contribute to historical trends.</p></div>'}
  `;
}

function setHubUser(user) {
  companyHub.user = user || null;
  const name = user ? user.email.split("@")[0] : "Guest";
  $("#profile-name").textContent = name;
  $("#profile-role").textContent = user ? (user.role === "admin" ? "Administrator" : "Community member") : "Local profile";
  $("#profile-avatar").textContent = user ? name.slice(0, 2).toUpperCase() : "IT";
  $("#hub-account-button").textContent = user ? "Sign out" : "Sign in";
  $("#open-admin-panel").hidden = !user || user.role !== "admin";
}

function openAccountDialog(mode = "login") {
  companyHub.accountMode = mode;
  const isRegister = mode === "register";
  $("#account-dialog-title").textContent = isRegister ? "Create your account" : "Sign in to InterviewTwin";
  $("#account-submit").textContent = isRegister ? "Create account" : "Sign in";
  $("#account-mode-switch").textContent = isRegister ? "Already have an account? Sign in" : "Create an account";
  const password = $("#account-form [name=password]");
  password.autocomplete = isRegister ? "new-password" : "current-password";
  password.minLength = isRegister ? 12 : 1;
  $("#account-error").textContent = "";
  const dialog = $("#account-dialog");
  if (!dialog.open) dialog.showModal();
}

function requireHubAccount() {
  if (companyHub.user) return true;
  openAccountDialog("login");
  return false;
}

async function toggleHubAccount() {
  if (!companyHub.user) {
    openAccountDialog("login");
    return;
  }
  try {
    await hubRequest("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    setHubUser(null);
    companyHub.mockHistory = [];
    renderMockHistory();
    showToast("You have signed out.");
  } catch (error) {
    showToast(error.message);
  }
}

async function submitAccount(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = $("#account-submit");
  const input = Object.fromEntries(new FormData(form).entries());
  submit.disabled = true;
  $("#account-error").textContent = "";
  try {
    const endpoint = companyHub.accountMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const result = await hubRequest(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input)
    });
    setHubUser(result.user);
    $("#account-dialog").close();
    form.reset();
    await refreshHubCompanyData();
    await loadMockHistory();
    if (result.user.role === "admin") await loadAdminOverview();
    showToast(companyHub.accountMode === "register" ? "Account created. Your submissions will be moderated before publishing." : "Welcome back.");
  } catch (error) {
    $("#account-error").textContent = error.message;
  } finally {
    submit.disabled = false;
  }
}

async function loadMockHistory() {
  const container = $("#company-mock-history");
  if (!companyHub.user) {
    container.innerHTML = '<div class="history-empty"><p>Sign in to see your company mock interview history.</p></div>';
    return;
  }
  try {
    const data = await hubRequest("/api/hub/mock/history");
    companyHub.mockHistory = data.sessions;
    renderMockHistory();
  } catch (error) {
    console.error("Could not load company mock history.", error);
    container.innerHTML = `<div class="admin-empty">${escapeHTML(error.message)}</div>`;
  }
}

function renderMockHistory() {
  const container = $("#company-mock-history");
  if (!companyHub.user) {
    container.innerHTML = '<div class="history-empty"><p>Sign in to see your company mock interview history.</p></div>';
    return;
  }
  if (!companyHub.mockHistory.length) {
    container.innerHTML = '<div class="history-empty"><p>No company mock interviews yet. Start one from the Company Interview Hub.</p><button class="outline-button" type="button" data-open-hub>Open Company Hub</button></div>';
    return;
  }
  container.innerHTML = `<table class="mock-history-table"><thead><tr><th>COMPANY / ROLE</th><th>LEVEL</th><th>QUESTIONS</th><th>STATUS</th><th>SCORE</th><th>DATE</th></tr></thead><tbody>${companyHub.mockHistory.map((session) => `<tr><td><strong>${escapeHTML(session.company)}</strong><br>${escapeHTML(session.role)}</td><td>${escapeHTML(session.experienceLevel)}</td><td>${session.questionCount}</td><td>${escapeHTML(session.status)}</td><td>${session.overallScore === null ? "—" : `${session.overallScore}/100`}</td><td>${formatRelativeDate(session.createdAt)}</td></tr>`).join("")}</tbody></table>`;
}

function practiceMockExercise(exercise) {
  const company = hubSelectedCompany();
  const role = $("#hub-role-select").selectedOptions[0];
  currentQuestion = {
    category: `TARGETED PRACTICE · ${exercise.category.toUpperCase()}`,
    text: exercise.prompt,
    concepts: [exercise.concept],
    companyName: company ? company.name : "Company mock",
    roleName: role ? role.textContent : "Interview practice"
  };
  currentQuestionIndex = 0;
  setQuestion(currentQuestion, 0);
  answerInput.value = "";
  updateWordCount();
  $("#analysis-card").classList.add("hidden");
  switchView("practice");
  showToast(`Focused practice for ${exercise.concept}.`);
}

function openContributionDialog(type) {
  if (!requireHubAccount()) return;
  const isExperience = type === "experience";
  $("#contribution-title").textContent = isExperience ? "Share an interview experience" : "Submit an interview question";
  $("#experience-form").classList.toggle("hidden", !isExperience);
  $("#question-submission-form").classList.toggle("hidden", isExperience);
  $("#experience-error").textContent = "";
  $("#question-submission-error").textContent = "";
  syncHubForms().then(() => {
    for (const select of document.querySelectorAll(".hub-company-select")) {
      if (companyHub.selectedCompanyId) select.value = String(companyHub.selectedCompanyId);
    }
    return syncHubForms();
  }).catch((error) => showToast(error.message));
  const dialog = $("#contribution-dialog");
  if (!dialog.open) dialog.showModal();
}

async function submitExperience(event) {
  event.preventDefault();
  if (!requireHubAccount()) return;
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  values.interviewRounds = Number(values.interviewRounds);
  values.questionsAsked = values.questionsAsked.split(/\r?\n/).map((question) => question.trim()).filter(Boolean);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  $("#experience-error").textContent = "";
  try {
    await hubRequest("/api/hub/contributions/experiences", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
    });
    form.reset();
    $("#contribution-dialog").close();
    showToast("Experience submitted privately for moderation.");
    await loadHubExperiences();
  } catch (error) {
    $("#experience-error").textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

async function submitQuestionContribution(event) {
  event.preventDefault();
  if (!requireHubAccount()) return;
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  values.expectedConcepts = values.expectedConcepts.split(",").map((concept) => concept.trim()).filter(Boolean);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  $("#question-submission-error").textContent = "";
  try {
    await hubRequest("/api/hub/contributions/questions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
    });
    form.reset();
    $("#contribution-dialog").close();
    showToast("Question submitted privately for moderation.");
  } catch (error) {
    $("#question-submission-error").textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

function activateHubTab(tabName) {
  document.querySelectorAll(".hub-tab").forEach((tab) => {
    const selected = tab.dataset.hubTab === tabName;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  document.querySelectorAll(".hub-tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `hub-${tabName}-panel`));
  if (tabName === "experiences" && companyHub.selectedCompanyId) loadHubExperiences();
  if (tabName === "trends" && companyHub.selectedCompanyId) loadHubTrends();
}

async function startCompanyMock() {
  if (!requireHubAccount()) return;
  if (!companyHub.selectedCompanyId || !$("#hub-role-select").value) {
    showToast("Choose a company and role first.");
    return;
  }
  if (!ollamaAvailable && !(await checkModelStatus())) {
    showToast("The local AI model is required for mock interviews. Start Ollama and try again.");
    return;
  }
  activateHubTab("mock");
  $("#mock-intro").classList.add("hidden");
  $("#mock-session").classList.remove("hidden");
  $("#mock-question").textContent = "Preparing your first question…";
  $("#mock-feedback").classList.add("hidden");
  $("#mock-complete").classList.add("hidden");
  $("#submit-mock-answer").classList.remove("hidden");
  $("#mock-answer").disabled = true;
  $("#submit-mock-answer").disabled = true;
  try {
    const data = await hubRequest("/api/hub/mock/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(125000),
      body: JSON.stringify({
        companyId: companyHub.selectedCompanyId,
        roleId: Number($("#hub-role-select").value),
        experienceLevel: $("#hub-level-select").value
      })
    });
    companyHub.mockSessionId = data.sessionId;
    companyHub.mockTurn = data.turn;
    renderMockTurn(data.turn);
    showToast(`${data.company} · ${data.role} mock interview started.`);
  } catch (error) {
    $("#mock-question").textContent = "";
    $("#mock-intro").classList.remove("hidden");
    $("#mock-session").classList.add("hidden");
    showToast(error.message);
  }
}

function renderMockTurn(turn) {
  companyHub.mockTurn = turn;
  $("#mock-round-label").textContent = turn.round;
  $("#mock-question-meta").textContent = `Question ${turn.turnNumber} · ${turn.difficulty}`;
  $("#mock-source-label").textContent = turn.sourceLabel;
  $("#mock-source-label").classList.toggle("ai", turn.sourceType === "ai_generated");
  $("#mock-question").textContent = turn.question;
  const description = [turn.description, turn.hints ? `Hint: ${turn.hints}` : ""].filter(Boolean).join(" ");
  $("#mock-question-description").textContent = description || `${turn.category} · Take a moment to structure your answer.`;
  $("#mock-answer").value = "";
  $("#mock-answer").disabled = false;
  $("#submit-mock-answer").disabled = false;
  $("#mock-feedback").classList.add("hidden");
  $("#mock-complete").classList.add("hidden");
  $("#mock-answer").focus({ preventScroll: true });
}

function renderMockFeedback(evaluation) {
  $("#mock-feedback").innerHTML = `
    <h4>Feedback on your answer</h4>
    <p><strong>Coach's read:</strong> ${escapeHTML(evaluation.summary)}</p>
    ${evaluation.strengths.length ? `<p><strong>Strengths:</strong> ${evaluation.strengths.map(escapeHTML).join(" · ")}</p>` : ""}
    ${evaluation.improvements.length ? `<p><strong>Try next:</strong> ${evaluation.improvements.map(escapeHTML).join(" · ")}</p>` : ""}
    <div class="mock-score-row">
      <span class="mock-score-chip">Overall ${evaluation.overall}/100</span>
      <span class="mock-score-chip">Relevance ${evaluation.relevance}/100</span>
      <span class="mock-score-chip">Technical ${evaluation.technicalCorrectness}/100</span>
      <span class="mock-score-chip">Concepts ${evaluation.conceptCoverage}%</span>
      <span class="mock-score-chip">Clarity ${evaluation.clarity}/100</span>
    </div>
    <p><strong>Covered:</strong> ${evaluation.coveredConcepts.length ? evaluation.coveredConcepts.map(escapeHTML).join(", ") : "No concepts detected yet."}</p>
    <p><strong>Worth adding:</strong> ${evaluation.missingConcepts.length ? evaluation.missingConcepts.map(escapeHTML).join(", ") : "All target concepts were covered."}</p>
  `;
  $("#mock-feedback").classList.remove("hidden");
}

async function submitCompanyMockAnswer() {
  if (!companyHub.mockSessionId) return;
  const answer = $("#mock-answer").value.trim();
  if (answer.length < 20) {
    showToast("Add at least 20 characters to your answer before submitting.");
    $("#mock-answer").focus();
    return;
  }
  if (mediaRecorder && mediaRecorder.state === "recording" && recordingTarget === $("#mock-answer")) stopRecording();
  const button = $("#submit-mock-answer");
  button.disabled = true;
  button.textContent = "Evaluating locally…";
  try {
    const result = await hubRequest("/api/hub/mock/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(125000),
      body: JSON.stringify({ sessionId: companyHub.mockSessionId, answer })
    });
    renderMockFeedback(result.evaluation);
    if (result.complete) {
      $("#mock-answer").disabled = true;
      companyHub.mockExercises = result.summary.practiceExercises || [];
      const feedbackRows = result.summary.turnFeedback.map((item) => `
        <div class="mock-final-turn"><strong>Round ${item.roundNumber} · ${escapeHTML(item.round)} · ${escapeHTML(item.sourceLabel)}</strong><p>${escapeHTML(item.question)}</p><span>Overall ${item.evaluation.overall}/100 · ${escapeHTML(item.category)} · ${escapeHTML(item.difficulty)}</span></div>
      `).join("");
      const exercises = companyHub.mockExercises.length
        ? `<div class="mock-practice-exercises"><h4>Targeted practice from your missed concepts</h4>${companyHub.mockExercises.map((exercise, index) => `<div class="mock-final-turn"><strong>${escapeHTML(exercise.concept)}</strong><p>${escapeHTML(exercise.prompt)}</p><button class="outline-button" type="button" data-mock-exercise="${index}">Practice this concept</button></div>`).join("")}</div>`
        : '<p>Your answers covered the expected concepts. Review the individual feedback above for additional refinements.</p>';
      $("#mock-complete").innerHTML = `<h4>Mock interview complete</h4><p>You completed ${result.summary.answeredQuestions} questions across ${result.summary.rounds} rounds.</p><p><strong>Overall score:</strong> ${result.summary.overallScore === null ? "—" : `${result.summary.overallScore}/100`}</p><p>Your result is saved in <strong>My progress → Company mock interviews</strong>.</p><div class="mock-final-feedback">${feedbackRows}</div>${exercises}<button class="outline-button" type="button" data-mock-again>Start another mock</button>`;
      $("#mock-complete").classList.remove("hidden");
      $("#submit-mock-answer").classList.add("hidden");
      await loadMockHistory();
      await loadHubQuestions();
    } else if (result.nextTurn) {
      renderMockTurn(result.nextTurn);
      showToast(`Difficulty adjusted to ${result.difficulty}. Your next question is ready.`);
    }
  } catch (error) {
    console.error("Could not submit the company mock answer.", error);
    showToast(error.message);
  } finally {
    button.textContent = "Submit answer →";
    const complete = !$("#mock-complete").classList.contains("hidden");
    button.disabled = complete;
    button.classList.toggle("hidden", complete);
  }
}

async function performQuestionAction(action, question) {
  if (!question) return;
  if (action === "practice") {
    practiceHubQuestion(question);
    return;
  }
  if (action === "similar") {
    if (companyHub.questions.some((candidate) => candidate.id !== question.id && candidate.category === question.category)) {
      $("#question-details").scrollIntoView({ behavior: "smooth", block: "end" });
      return;
    }
    $("#question-category-filter").value = question.category;
    $("#question-dialog").close();
    await loadHubQuestions();
    return;
  }
  if (!requireHubAccount()) return;
  const endpointAction = action === "complete" ? "complete" : action;
  if (action === "report") {
    const reason = window.prompt("Why should this question be reviewed? (5–500 characters)");
    if (reason === null) return;
    try {
      await hubRequest(`/api/hub/questions/${question.id}/report`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason })
      });
      showToast("Report sent to moderators.");
    } catch (error) {
      showToast(error.message);
    }
    return;
  }
  try {
    const result = await hubRequest(`/api/hub/questions/${question.id}/${endpointAction}`, { method: "POST" });
    if (action === "save") question.isSaved = true;
    if (action === "complete") question.isCompleted = true;
    renderQuestionDetails(question);
    await loadHubQuestions();
    showToast(action === "save" ? "Question saved to your account." : "Question marked as completed.");
    return result;
  } catch (error) {
    showToast(error.message);
  }
}

async function rateActiveQuestion(value) {
  const question = companyHub.activeQuestion;
  if (!question || !value) return;
  if (!requireHubAccount()) return;
  try {
    await hubRequest(`/api/hub/questions/${question.id}/rate`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating: Number(value) })
    });
    showToast("Thanks for rating this question.");
    await loadHubQuestions();
  } catch (error) {
    showToast(error.message);
  }
}

async function loadAdminOverview() {
  if (!companyHub.user || companyHub.user.role !== "admin") return;
  const data = await hubRequest("/api/admin/overview");
  companyHub.adminOverview = data;
  renderAdminOverview();
}

function renderAdminOverview() {
  const data = companyHub.adminOverview;
  if (!data) return;
  $("#admin-activity").innerHTML = Object.entries(data.activity).map(([label, count]) => `
    <div class="admin-activity-card"><strong>${Number(count)}</strong>${escapeHTML(label.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`))}</div>
  `).join("");
  const renderAdminItems = (containerId, rows, emptyText, renderItem) => {
    const container = $(`#${containerId}`);
    container.innerHTML = rows.length ? rows.map(renderItem).join("") : `<div class="admin-empty">${escapeHTML(emptyText)}</div>`;
  };
  renderAdminItems("admin-pending-questions", data.pendingQuestions, "No pending question submissions.", (item) => `
    <article class="admin-item"><strong>${escapeHTML(item.companyName)} · ${escapeHTML(item.roleName)}</strong>${escapeHTML(item.question)}<br>${escapeHTML(item.category)} · ${escapeHTML(item.difficulty)} · ${escapeHTML(item.sourceDetails || "Candidate-submitted")}
      <div class="admin-item-actions"><button type="button" data-moderate="questions" data-id="${item.id}" data-action="approve">Approve</button><button type="button" data-moderate="questions" data-id="${item.id}" data-action="reject">Reject</button></div>
    </article>
  `);
  renderAdminItems("admin-pending-experiences", data.pendingExperiences, "No pending candidate experiences.", (item) => `
    <article class="admin-item"><strong>${escapeHTML(item.companyName)} · ${escapeHTML(item.roleName)}</strong>${escapeHTML(item.description.slice(0, 330))}${item.description.length > 330 ? "…" : ""}
      <div class="admin-item-actions"><button type="button" data-moderate="experiences" data-id="${item.id}" data-action="approve">Approve</button><button type="button" data-moderate="experiences" data-id="${item.id}" data-action="reject">Reject</button></div>
    </article>
  `);
  renderAdminItems("admin-open-reports", data.reports, "No open question reports.", (item) => `
    <article class="admin-item"><strong>${escapeHTML(item.companyName)} · ${escapeHTML(item.category)}</strong>${escapeHTML(item.question)}<br>Report: ${escapeHTML(item.reason)}
      <div class="admin-item-actions"><button type="button" data-report-status="resolved" data-id="${item.id}">Resolve</button><button type="button" data-report-status="dismissed" data-id="${item.id}">Dismiss</button></div>
    </article>
  `);
  companyHub.adminQuestionMap = new Map(data.questions.map((question) => [question.id, question]));
  renderAdminItems("admin-question-list", data.questions, "No questions in the catalog.", (question) => {
    const sourceLabel = ({
      verified_historical: "Verified historical",
      candidate_reported: "Candidate-reported",
      ai_generated: "AI practice",
      admin_added: "Admin-added"
    })[question.sourceType] || "Unattributed";
    return `<article class="admin-item"><strong>${escapeHTML(question.companyName)} · ${escapeHTML(question.roleName)}</strong>${escapeHTML(question.question)}<br>${escapeHTML(sourceLabel)} · ${escapeHTML(question.verificationStatus)}
      <div class="admin-item-actions">
        <button type="button" data-edit-question="${question.id}">Edit</button>
        ${question.sourceType === "ai_generated" ? '<button type="button" disabled title="AI prompts cannot be labeled historical">Cannot verify AI prompt</button>' : `<button type="button" data-verify-question="${question.id}" data-verified="${question.verificationStatus === "verified"}">${question.verificationStatus === "verified" ? "Unverify" : "Verify source"}</button>`}
        <button type="button" data-delete-question="${question.id}">Remove</button>
      </div>
    </article>`;
  });
  renderAdminItems("admin-company-list", data.companies, "No companies in the catalog.", (company) => `
    <article class="admin-item"><strong>${escapeHTML(company.name)}${company.active ? "" : " · inactive"}</strong>${escapeHTML(company.website || "No website")}
      <div class="admin-item-actions"><button type="button" data-edit-company="${company.id}">Edit</button><button type="button" data-toggle-company="${company.id}" data-active="${company.active}">${company.active ? "Deactivate" : "Activate"}</button></div>
    </article>
  `);
  renderAdminItems("admin-role-list", data.roles, "No job roles in the catalog.", (role) => `
    <article class="admin-item"><strong>${escapeHTML(role.companyName)} · ${escapeHTML(role.roleName)}</strong>${escapeHTML(role.experienceLevel)}${role.active ? "" : " · inactive"}
      <div class="admin-item-actions"><button type="button" data-rename-role="${role.id}" data-role-name="${escapeHTML(role.roleName)}">Rename</button><button type="button" data-toggle-role="${role.id}" data-active="${role.active}" data-role-name="${escapeHTML(role.roleName)}">${role.active ? "Deactivate" : "Activate"}</button></div>
    </article>
  `);
  renderCompanyOptions();
}

function resetAdminCompanyForm() {
  const form = $("#admin-company-form");
  form.reset();
  form.elements.companyId.value = "";
  $("#admin-company-form-title").textContent = "Add a company";
  form.querySelector('button[type="submit"]').textContent = "Add company";
}

function resetAdminQuestionForm() {
  const form = $("#admin-question-form");
  form.reset();
  form.elements.questionId.value = "";
  $("#admin-question-form-title").textContent = "Add a question";
  $("#admin-question-save").textContent = "Add question";
  $("#cancel-question-edit").classList.add("hidden");
  form.elements.sourceType.disabled = false;
}

async function submitAdminCompany(event) {
  event.preventDefault();
  if (!companyHub.user || companyHub.user.role !== "admin") return;
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  values.active = values.active === undefined || values.active === "" ? true : values.active === "true";
  const companyId = values.companyId;
  delete values.companyId;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await hubRequest(companyId ? `/api/admin/companies/${companyId}` : "/api/admin/companies", {
      method: companyId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
    });
    resetAdminCompanyForm();
    companyHub.roleCache.clear();
    await loadHubCatalog();
    await loadAdminOverview();
    showToast(companyId ? "Company updated." : "Company added.");
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}

async function submitAdminRole(event) {
  event.preventDefault();
  if (!companyHub.user || companyHub.user.role !== "admin") return;
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  values.companyId = Number(values.companyId);
  try {
    await hubRequest("/api/admin/roles", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
    });
    form.reset();
    companyHub.roleCache.clear();
    await loadHubCatalog();
    await loadAdminOverview();
    showToast("Job role added.");
  } catch (error) {
    showToast(error.message);
  }
}

async function submitAdminQuestion(event) {
  event.preventDefault();
  if (!companyHub.user || companyHub.user.role !== "admin") return;
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  const questionId = values.questionId;
  values.companyId = Number(values.companyId);
  values.roleId = Number(values.roleId);
  values.expectedConcepts = values.expectedConcepts.split(",").map((concept) => concept.trim()).filter(Boolean);
  const button = $("#admin-question-save");
  button.disabled = true;
  try {
    await hubRequest(questionId ? `/api/admin/questions/${questionId}` : "/api/admin/questions", {
      method: questionId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    resetAdminQuestionForm();
    await loadAdminOverview();
    await loadHubQuestions();
    showToast(questionId ? "Question updated." : "Question added to the catalog.");
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}

function editAdminQuestion(questionId) {
  const question = companyHub.adminQuestionMap.get(Number(questionId));
  if (!question) return;
  const form = $("#admin-question-form");
  form.elements.questionId.value = question.id;
  form.elements.companyId.value = String(question.companyId);
  form.elements.experienceLevel.value = question.experienceLevel;
  form.elements.category.value = question.category;
  form.elements.question.value = question.question;
  form.elements.description.value = question.description || "";
  form.elements.difficulty.value = question.difficulty;
  form.elements.interviewRound.value = question.interviewRound || "";
  form.elements.questionType.value = question.questionType || "Conceptual";
  form.elements.expectedConcepts.value = question.expectedConcepts ? question.expectedConcepts.join(", ") : "";
  form.elements.hints.value = question.hints || "";
  form.elements.explanation.value = question.explanation || "";
  form.elements.sourceDetails.value = question.sourceDetails || "";
  form.elements.sourceUrl.value = question.sourceUrl || "";
  form.elements.reportedYear.value = question.reportedYear || "";
  form.elements.sourceType.value = question.sourceType;
  form.elements.sourceType.disabled = true;
  populateRoleSelect(form.elements.roleId, question.companyId, question.experienceLevel, question.roleId)
    .then(() => form.scrollIntoView({ behavior: "smooth", block: "start" }))
    .catch((error) => showToast(error.message));
  $("#admin-question-form-title").textContent = "Edit question";
  $("#admin-question-save").textContent = "Save changes";
  $("#cancel-question-edit").classList.remove("hidden");
}

async function updateModeration(type, id, action) {
  try {
    await hubRequest(`/api/admin/submissions/${type}/${id}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action })
    });
    await loadAdminOverview();
    await refreshHubCompanyData();
    showToast(`Submission ${action === "approve" ? "approved" : "rejected"}.`);
  } catch (error) {
    showToast(error.message);
  }
}

async function editAdminCompany(companyId) {
  const company = companyHub.adminOverview && companyHub.adminOverview.companies.find((item) => item.id === Number(companyId));
  if (!company) return;
  const form = $("#admin-company-form");
  form.elements.companyId.value = company.id;
  form.elements.name.value = company.name;
  form.elements.logo.value = company.logo || "";
  form.elements.description.value = company.description || "";
  form.elements.website.value = company.website || "";
  form.elements.active.value = company.active ? "true" : "false";
  $("#admin-company-form-title").textContent = "Edit company";
  form.querySelector('button[type="submit"]').textContent = "Save company";
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function toggleAdminCompany(companyId, active) {
  const company = companyHub.adminOverview.companies.find((item) => item.id === Number(companyId));
  if (!company) return;
  try {
    await hubRequest(`/api/admin/companies/${company.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...company, active: !active })
    });
    companyHub.roleCache.clear();
    await loadAdminOverview();
    await loadHubCatalog();
    showToast(`Company ${active ? "deactivated" : "activated"}.`);
  } catch (error) {
    showToast(error.message);
  }
}

async function updateAdminRole(roleId, roleName, active) {
  try {
    await hubRequest(`/api/admin/roles/${roleId}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleName, active })
    });
    companyHub.roleCache.clear();
    await loadAdminOverview();
    await loadHubCatalog();
    showToast("Job role updated.");
  } catch (error) {
    showToast(error.message);
  }
}

async function updateQuestionVerification(questionId, verified) {
  const question = companyHub.adminQuestionMap.get(Number(questionId));
  if (!question || question.sourceType === "ai_generated") {
    showToast("AI-generated practice questions cannot be verified as historical.");
    return;
  }
  const sourceDetails = question.sourceDetails || "";
  const sourceUrl = question.sourceUrl || "";
  if (verified && !sourceUrl && sourceDetails.length < 12) {
    showToast("Edit this question and add meaningful source attribution before verifying it.");
    return;
  }
  try {
    await hubRequest(`/api/admin/questions/${questionId}/verification`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verified, sourceDetails, sourceUrl })
    });
    await loadAdminOverview();
    await loadHubQuestions();
    showToast(verified ? "Question marked verified." : "Question verification removed.");
  } catch (error) {
    showToast(error.message);
  }
}

async function deleteAdminQuestion(questionId) {
  if (!window.confirm("Remove this question from the catalog? This also removes its saved states and ratings.")) return;
  try {
    await hubRequest(`/api/admin/questions/${questionId}`, { method: "DELETE" });
    await loadAdminOverview();
    await loadHubQuestions();
    showToast("Question removed.");
  } catch (error) {
    showToast(error.message);
  }
}

async function updateReportStatus(reportId, status) {
  try {
    await hubRequest(`/api/admin/reports/${reportId}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status })
    });
    await loadAdminOverview();
    showToast(`Report ${status}.`);
  } catch (error) {
    showToast(error.message);
  }
}

async function openAdminPanel() {
  if (!companyHub.user || companyHub.user.role !== "admin") {
    showToast("Administrator access is required.");
    return;
  }
  $("#hub-admin-panel").classList.remove("hidden");
  try {
    await loadAdminOverview();
    await syncHubForms();
    $("#hub-admin-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showToast(error.message);
  }
}

function completeExercise(index) {
  const completed = getCompletedExercises();
  const alreadyCompleted = completed.includes(index);
  if (!alreadyCompleted) completed.push(index);
  try {
    localStorage.setItem(EXERCISE_KEY, JSON.stringify(completed));
  } catch (error) {
    console.error("Could not save exercise progress.", error);
    showToast("Couldn't save exercise progress. Check your browser storage settings.");
    return;
  }
  refreshDashboard();
  showToast(alreadyCompleted ? "Nice practice. This rep was already marked complete." : "Nice rep! Exercise marked complete.");
}

function switchView(viewName) {
  document.querySelectorAll(".view-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `${viewName}-view`));
  document.querySelectorAll(".nav-item").forEach((button) => {
    const selected = button.dataset.view === viewName;
    button.classList.toggle("active", selected);
    if (selected) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const labels = { practice: "Practice room", progress: "My progress", exercises: "Practice plans", hub: "Company Interview Hub" };
  $("#breadcrumb-current").textContent = labels[viewName] || labels.practice;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
document.querySelectorAll("[data-view-link]").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.viewLink)));
document.addEventListener("click", (event) => {
  const practiceButton = event.target.closest("[data-go-practice]");
  if (practiceButton) switchView("practice");
  const hubButton = event.target.closest("[data-open-hub]");
  if (hubButton) switchView("hub");
  const tabButton = event.target.closest("[data-hub-tab]");
  if (tabButton) activateHubTab(tabButton.dataset.hubTab);
  const companyCard = event.target.closest("[data-company-id]");
  if (companyCard && companyCard.classList.contains("company-card")) {
    selectHubCompany(companyCard.dataset.companyId).catch((error) => showToast(error.message));
  }
  const questionAction = event.target.closest("[data-question-action]");
  if (questionAction) {
    const question = companyHub.questions.find((item) => item.id === Number(questionAction.dataset.questionId));
    if (questionAction.dataset.questionAction === "details") openQuestion(questionAction.dataset.questionId);
    else performQuestionAction(questionAction.dataset.questionAction, question);
  }
  const detailAction = event.target.closest("[data-detail-action]");
  if (detailAction) performQuestionAction(detailAction.dataset.detailAction, companyHub.activeQuestion);
  const relatedQuestion = event.target.closest("[data-related-question]");
  if (relatedQuestion) openQuestion(relatedQuestion.dataset.relatedQuestion);
  const contributionButton = event.target.closest("[data-open-contribution]");
  if (contributionButton) openContributionDialog(contributionButton.dataset.openContribution);
  const moderationButton = event.target.closest("[data-moderate]");
  if (moderationButton) updateModeration(moderationButton.dataset.moderate, moderationButton.dataset.id, moderationButton.dataset.action);
  const reportButton = event.target.closest("[data-report-status]");
  if (reportButton) updateReportStatus(reportButton.dataset.id, reportButton.dataset.reportStatus);
  const editQuestionButton = event.target.closest("[data-edit-question]");
  if (editQuestionButton) editAdminQuestion(editQuestionButton.dataset.editQuestion);
  const verifyQuestionButton = event.target.closest("[data-verify-question]");
  if (verifyQuestionButton) updateQuestionVerification(verifyQuestionButton.dataset.verifyQuestion, verifyQuestionButton.dataset.verified !== "true");
  const deleteQuestionButton = event.target.closest("[data-delete-question]");
  if (deleteQuestionButton) deleteAdminQuestion(deleteQuestionButton.dataset.deleteQuestion);
  const editCompanyButton = event.target.closest("[data-edit-company]");
  if (editCompanyButton) editAdminCompany(editCompanyButton.dataset.editCompany);
  const toggleCompanyButton = event.target.closest("[data-toggle-company]");
  if (toggleCompanyButton) toggleAdminCompany(toggleCompanyButton.dataset.toggleCompany, toggleCompanyButton.dataset.active === "1" || toggleCompanyButton.dataset.active === "true");
  const renameRoleButton = event.target.closest("[data-rename-role]");
  if (renameRoleButton) {
    const name = window.prompt("Enter the updated role name.", renameRoleButton.dataset.roleName);
    if (name !== null) updateAdminRole(renameRoleButton.dataset.renameRole, name, true);
  }
  const toggleRoleButton = event.target.closest("[data-toggle-role]");
  if (toggleRoleButton) updateAdminRole(toggleRoleButton.dataset.toggleRole, toggleRoleButton.dataset.roleName, !(toggleRoleButton.dataset.active === "1" || toggleRoleButton.dataset.active === "true"));
  const retryButton = event.target.closest("[data-hub-retry]");
  if (retryButton) {
    if (retryButton.dataset.hubRetry === "question-grid") loadHubQuestions();
    else if (retryButton.dataset.hubRetry === "experience-list") loadHubExperiences();
    else if (retryButton.dataset.hubRetry === "company-trends") loadHubTrends();
  }
  const mockAgainButton = event.target.closest("[data-mock-again]");
  if (mockAgainButton) startCompanyMock();
});
$("#open-exercises").addEventListener("click", () => switchView("exercises"));
$("#coach-card").addEventListener("click", startCoach);
$("#retry-model").addEventListener("click", checkModelStatus);
$("#next-question").addEventListener("click", newQuestion);
$("#role-select").addEventListener("change", handleRoleChange);
$("#interview-modes").addEventListener("click", (event) => {
  const button = event.target.closest("[data-interview-mode]");
  if (!button) return;
  const mode = practiceModes[button.dataset.interviewMode];
  if (!mode) return;
  practiceState.mode = button.dataset.interviewMode;
  if (mode.questionType) practiceState.questionType = mode.questionType;
  practiceState.questionNumber = 1;
  updatePracticeSelection(true);
});
$("#practice-difficulties").addEventListener("click", (event) => {
  const button = event.target.closest("[data-practice-difficulty]");
  if (!button || !difficultyGuidance[button.dataset.practiceDifficulty]) return;
  practiceState.difficulty = button.dataset.practiceDifficulty;
  practiceState.questionNumber = 1;
  updatePracticeSelection(true);
});
$("#practice-question-types").addEventListener("click", (event) => {
  const button = event.target.closest("[data-question-type]");
  if (!button || !Object.hasOwn(questionTypeLabels, button.dataset.questionType)) return;
  practiceState.questionType = button.dataset.questionType;
  practiceState.questionNumber = 1;
  updatePracticeSelection(true);
});
$("#programming-language").addEventListener("change", () => {
  updatePracticeSelection(true);
});
$("#interview-duration").addEventListener("change", () => {
  updatePracticeSelection(false);
});
$("#question-count").addEventListener("change", () => {
  practiceState.questionNumber = 1;
  updatePracticeSelection(true);
});
$("#practice-company-select").addEventListener("change", () => {
  persistPracticePreferences();
  if (practiceState.mode === "company") updatePracticeSelection(false);
});
$("#interview-language").addEventListener("change", () => {
  const language = $("#interview-language").value;
  $("#transcription-note").textContent = `Speech recognition uses ${language}. AI feedback follows this preference; the quick local check uses English-language cues. Browser speech services may process audio according to their settings.`;
  persistPracticePreferences();
});
$("#practice-experience").addEventListener("change", () => {
  updatePracticeSelection(false);
});
$("#open-preferred-company").addEventListener("click", openPreferredCompanyPractice);
$("#use-custom-for-type").addEventListener("click", () => {
  practiceState.mode = "custom";
  practiceState.questionNumber = 1;
  updatePracticeSelection(true);
});
$("#question-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-question-choice]");
  if (!button || !currentQuestion.choices) return;
  const choiceIndex = Number(button.dataset.questionChoice);
  const choice = currentQuestion.choices[choiceIndex];
  if (!choice) return;
  currentQuestion.selectedChoice = choiceIndex;
  const reasoning = answerInput.value.split("\n").slice(1).join("\n");
  answerInput.value = `I would choose ${String.fromCharCode(65 + choiceIndex)}: ${choice}\nWhy? ${reasoning}`;
  practiceDrafts.set(currentQuestion.draftKey, { answer: answerInput.value, choice: choiceIndex });
  renderQuestionOptions(currentQuestion);
  updateWordCount();
  answerInput.focus();
});
$("#analysis-category-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-analysis-category]");
  if (!button || !analysisCategories.some(([key]) => key === button.dataset.analysisCategory)) return;
  practiceState.analysisCategory = button.dataset.analysisCategory;
  persistPracticePreferences();
  renderAnalysisCategories();
});
$("#progress-category-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-progress-category]");
  if (!button) return;
  practiceState.progressCategory = button.dataset.progressCategory;
  persistPracticePreferences();
  renderProgressCategory(practiceState.progressCategory);
});
$("#analyze-button").addEventListener("click", runAnalysis);
$("#ai-analyze-button").addEventListener("click", runModelEvaluation);
$("#clear-answer").addEventListener("click", () => {
  answerInput.value = "";
  if (currentQuestion.draftKey) practiceDrafts.delete(currentQuestion.draftKey);
  currentQuestion.selectedChoice = undefined;
  renderQuestionOptions(currentQuestion);
  updateWordCount();
  $("#analysis-card").classList.add("hidden");
  const download = document.querySelector(".audio-download:not(.mock-audio-download)");
  if (download) download.remove();
});
answerInput.addEventListener("input", updateWordCount);
$("#record-button").addEventListener("click", () => mediaRecorder && mediaRecorder.state === "recording" ? stopRecording() : startRecording());
$("#hub-account-button").addEventListener("click", toggleHubAccount);
$("#account-menu").addEventListener("click", toggleHubAccount);
$("#account-form").addEventListener("submit", submitAccount);
$("#account-mode-switch").addEventListener("click", () => openAccountDialog(companyHub.accountMode === "login" ? "register" : "login"));
$("#company-search").addEventListener("input", renderCompanies);
$("#hub-company-select").addEventListener("change", (event) => selectHubCompany(event.target.value).catch((error) => showToast(error.message)));
$("#hub-role-select").addEventListener("change", () => refreshHubCompanyData());
$("#hub-level-select").addEventListener("change", async () => {
  try {
    companyHub.roles = await populateRoleSelect($("#hub-role-select"), companyHub.selectedCompanyId, $("#hub-level-select").value);
    await syncHubForms();
    await refreshHubCompanyData();
  } catch (error) {
    showToast(error.message);
  }
});
["question-category-filter", "question-difficulty-filter", "question-year-filter", "question-round-filter", "question-source-filter"].forEach((id) => {
  $(`#${id}`).addEventListener("change", loadHubQuestions);
});
$("#question-search").addEventListener("input", () => {
  clearTimeout(companyHub.searchTimeout);
  companyHub.searchTimeout = setTimeout(loadHubQuestions, 220);
});
$("#start-company-mock").addEventListener("click", startCompanyMock);
$("#mock-start-panel").addEventListener("click", startCompanyMock);
$("#submit-mock-answer").addEventListener("click", submitCompanyMockAnswer);
$("#mock-record-button").addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state === "recording" && recordingTarget === $("#mock-answer")) stopRecording();
  else startRecording($("#mock-answer"), $("#mock-record-button"));
});
$("#question-details").addEventListener("change", (event) => {
  if (event.target.id === "question-rating") rateActiveQuestion(event.target.value);
});
$("#experience-form").addEventListener("submit", submitExperience);
$("#question-submission-form").addEventListener("submit", submitQuestionContribution);
$("#admin-company-form").addEventListener("submit", submitAdminCompany);
$("#admin-role-form").addEventListener("submit", submitAdminRole);
$("#admin-question-form").addEventListener("submit", submitAdminQuestion);
$("#open-admin-panel").addEventListener("click", openAdminPanel);
$("#close-admin-panel").addEventListener("click", () => $("#hub-admin-panel").classList.add("hidden"));
$("#cancel-question-edit").addEventListener("click", resetAdminQuestionForm);
$("#admin-question-form select[name=companyId]").addEventListener("change", (event) => updateDependentRoles(event.target).catch((error) => showToast(error.message)));
$("#admin-question-form select[name=experienceLevel]").addEventListener("change", () => updateDependentRoles($("#admin-question-form select[name=companyId]")).catch((error) => showToast(error.message)));
document.querySelectorAll(".hub-company-select").forEach((select) => select.addEventListener("change", (event) => updateDependentRoles(event.target).catch((error) => showToast(error.message))));
document.querySelectorAll(".contribution-form select[name=experienceLevel]").forEach((select) => select.addEventListener("change", () => {
  const form = select.closest("form");
  const companySelect = form.querySelector('select[name="companyId"]');
  if (companySelect) updateDependentRoles(companySelect).catch((error) => showToast(error.message));
}));
$("#exercise-list").addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-save-exercise]");
  if (saveButton) {
    const index = Number(saveButton.dataset.saveExercise);
    const card = saveButton.closest(".exercise-card");
    const words = tokenize(card.querySelector("textarea").value).length;
    if (words < 5) {
      showToast("Write a few words to complete this practice rep.");
      card.querySelector("textarea").focus();
      return;
    }
    completeExercise(index);
    return;
  }
  const button = event.target.closest("[data-exercise]");
  if (button) {
    const card = button.closest(".exercise-card");
    card.classList.toggle("is-open");
    if (card.classList.contains("is-open")) card.querySelector("textarea").focus();
  }
});
$("#listen-question").addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    showToast("Question playback isn't available in this browser.");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
});
window.addEventListener("beforeunload", () => {
  if (mediaRecorder && mediaRecorder.state === "recording") stopRecording();
});

updatePracticeSelection(true);
$("#transcription-note").textContent = `Speech recognition uses ${$("#interview-language").value}. AI feedback follows this preference; the quick local check uses English-language cues. Browser speech services may process audio according to their settings.`;
refreshDashboard();
updateWordCount();
checkModelStatus();
loadHubCatalog();

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const databasePath = process.env.DATABASE_PATH || path.join(__dirname, "data", "interviewtwin.sqlite");
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;");

const categories = [
  "Technical Interview",
  "Data Structures and Algorithms",
  "Programming and Coding",
  "HR Interview",
  "Aptitude and Logical Reasoning",
  "Project-Based Questions",
  "Database and SQL",
  "System Design",
  "AI and Machine Learning",
  "Behavioural Questions"
];

const experienceLevels = ["Fresher", "Experienced"];
const sourceTypes = ["verified_historical", "candidate_reported", "ai_generated", "admin_added"];

const schemaVersion = db.prepare("PRAGMA user_version").get().user_version;
if (schemaVersion > 4) {
  throw new Error(`Database schema version ${schemaVersion} is newer than this application supports.`);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    logo TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS job_roles (
    id INTEGER PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role_name TEXT NOT NULL,
    experience_level TEXT NOT NULL CHECK (experience_level IN ('Fresher', 'Experienced')),
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (company_id, role_name, experience_level)
  );
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS auth_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS interview_questions (
    id INTEGER PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role_id INTEGER NOT NULL REFERENCES job_roles(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    interview_round TEXT NOT NULL DEFAULT '',
    question_type TEXT NOT NULL DEFAULT 'Conceptual',
    expected_concepts TEXT NOT NULL DEFAULT '[]',
    hints TEXT NOT NULL DEFAULT '',
    explanation TEXT NOT NULL DEFAULT '',
    source_type TEXT NOT NULL CHECK (source_type IN ('verified_historical', 'candidate_reported', 'ai_generated', 'admin_added')),
    source_details TEXT NOT NULL DEFAULT '',
    source_url TEXT NOT NULL DEFAULT '',
    verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified', 'unverified', 'pending')),
    reported_year INTEGER,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS interview_experiences (
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role_id INTEGER NOT NULL REFERENCES job_roles(id) ON DELETE CASCADE,
    experience_description TEXT NOT NULL,
    questions_asked TEXT NOT NULL DEFAULT '[]',
    interview_rounds INTEGER NOT NULL CHECK (interview_rounds BETWEEN 1 AND 20),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    interview_date TEXT,
    reported_year INTEGER,
    selection_experience TEXT NOT NULL DEFAULT '',
    tips TEXT NOT NULL DEFAULT '',
    moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS question_submissions (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role_id INTEGER NOT NULL REFERENCES job_roles(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    expected_concepts TEXT NOT NULL DEFAULT '[]',
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    interview_round TEXT NOT NULL DEFAULT '',
    reported_year INTEGER,
    source_details TEXT NOT NULL DEFAULT '',
    source_url TEXT NOT NULL DEFAULT '',
    moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS saved_questions (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, question_id)
  );
  CREATE TABLE IF NOT EXISTS completed_questions (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, question_id)
  );
  CREATE TABLE IF NOT EXISTS question_reports (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
    report_reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, question_id)
  );
  CREATE TABLE IF NOT EXISTS question_ratings (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, question_id)
  );
  CREATE TABLE IF NOT EXISTS mock_sessions (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role_id INTEGER NOT NULL REFERENCES job_roles(id) ON DELETE CASCADE,
    experience_level TEXT NOT NULL CHECK (experience_level IN ('Fresher', 'Experienced')),
    current_round INTEGER NOT NULL DEFAULT 1 CHECK (current_round BETWEEN 1 AND 3),
    difficulty TEXT NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
    overall_score REAL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TEXT
  );
  CREATE TABLE IF NOT EXISTS mock_turns (
    id INTEGER PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES mock_sessions(id) ON DELETE CASCADE,
    turn_number INTEGER NOT NULL,
    round_number INTEGER NOT NULL CHECK (round_number BETWEEN 1 AND 3),
    question_id INTEGER REFERENCES interview_questions(id) ON DELETE SET NULL,
    question_text TEXT NOT NULL,
    source_type TEXT NOT NULL CHECK (source_type IN ('verified_historical', 'candidate_reported', 'ai_generated', 'admin_added')),
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    answer TEXT NOT NULL DEFAULT '',
    evaluation TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (session_id, turn_number)
  );
  CREATE INDEX IF NOT EXISTS idx_roles_company ON job_roles(company_id, experience_level);
  CREATE INDEX IF NOT EXISTS idx_questions_company_role ON interview_questions(company_id, role_id, category, difficulty);
  CREATE INDEX IF NOT EXISTS idx_questions_source ON interview_questions(source_type, verification_status);
  CREATE INDEX IF NOT EXISTS idx_experiences_public ON interview_experiences(company_id, moderation_status, created_at);
  CREATE INDEX IF NOT EXISTS idx_submissions_pending ON question_submissions(moderation_status, created_at);
  CREATE INDEX IF NOT EXISTS idx_mock_user ON mock_sessions(user_id, created_at);
`);

if (schemaVersion === 1) {
  db.exec("ALTER TABLE job_roles ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1));");
}
if (schemaVersion > 0 && schemaVersion < 3) {
  db.exec("ALTER TABLE question_submissions ADD COLUMN expected_concepts TEXT NOT NULL DEFAULT '[]';");
}
if (schemaVersion > 0 && schemaVersion < 4) {
  db.exec("ALTER TABLE question_submissions ADD COLUMN reported_year INTEGER;");
}
if (schemaVersion < 4) {
  db.exec("PRAGMA user_version = 4;");
}

const companies = [
  ["Google", "G", "https://about.google/"],
  ["Microsoft", "MS", "https://www.microsoft.com/"],
  ["Amazon", "A", "https://www.amazon.com/"],
  ["Meta", "M", "https://about.meta.com/"],
  ["Apple", "A", "https://www.apple.com/"],
  ["TCS", "TCS", "https://www.tcs.com/"],
  ["Infosys", "I", "https://www.infosys.com/"],
  ["Wipro", "W", "https://www.wipro.com/"],
  ["Accenture", "A", "https://www.accenture.com/"],
  ["IBM", "IBM", "https://www.ibm.com/"],
  ["Deloitte", "D", "https://www.deloitte.com/"],
  ["OnePlus", "1+", "https://www.oneplus.com/"],
  ["Flipkart", "F", "https://www.flipkart.com/"],
  ["Cognizant", "C", "https://www.cognizant.com/"],
  ["Capgemini", "C", "https://www.capgemini.com/"],
  ["Oracle", "O", "https://www.oracle.com/"],
  ["Adobe", "A", "https://www.adobe.com/"]
];
const roleNames = ["Software Engineer", "Frontend Engineer", "Backend Engineer", "Data Analyst", "Product Manager"];
const addCompany = db.prepare("INSERT OR IGNORE INTO companies (name, logo, website) VALUES (?, ?, ?)");
const companyId = db.prepare("SELECT id FROM companies WHERE name = ? COLLATE NOCASE");
const addRole = db.prepare("INSERT OR IGNORE INTO job_roles (company_id, role_name, experience_level) VALUES (?, ?, ?)");

for (const [name, logo, website] of companies) {
  addCompany.run(name, logo, website);
  const { id } = companyId.get(name);
  for (const role of roleNames) {
    for (const level of experienceLevels) addRole.run(id, role, level);
  }
}

module.exports = { db, categories, experienceLevels, sourceTypes };

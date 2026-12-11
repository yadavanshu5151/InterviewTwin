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

if (process.env.DATABASE_URL) {
  module.exports = require("./database-postgres.js");
} else if (process.env.VERCEL) {
  const missingDatabase = () => Promise.reject(Object.assign(
    new Error("DATABASE_URL is required for the Vercel deployment."),
    { code: "DATABASE_URL_REQUIRED" }
  ));
  const statement = { all: missingDatabase, get: missingDatabase, run: missingDatabase };
  module.exports = {
    db: {
      prepare: () => statement,
      exec: missingDatabase,
      transaction: missingDatabase
    },
    ready: Promise.resolve(),
    categories,
    experienceLevels,
    sourceTypes
  };
} else {
  const sqlite = require("./database-sqlite.js");
  const sqlitePrepare = sqlite.db.prepare.bind(sqlite.db);
  const db = {
    prepare(sql) {
      return sqlitePrepare(sql.replace(/\s+RETURNING\s+id\s*$/i, ""));
    },
    exec: sqlite.db.exec.bind(sqlite.db),
    close: sqlite.db.close.bind(sqlite.db)
  };
  module.exports = { ...sqlite, db, ready: Promise.resolve() };
}

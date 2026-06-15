const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', '..', 'finwise.db'));

const addCol = (t, c, d) => {
  try { db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`); console.log(`Added: ${t}.${c}`); }
  catch { console.log(`Skip (exists): ${t}.${c}`); }
};

// Add userId to all tables
addCol('income_sources',    'user_id',      'INTEGER NOT NULL DEFAULT 1');
addCol('income_sources',    'is_teacher',   'INTEGER DEFAULT 0');
addCol('income_sources',    'teacher_grade','INTEGER');
addCol('income_sources',    'teacher_step', 'INTEGER');
addCol('income_sources',    'allowances',   'REAL DEFAULT 0');
addCol('debts',             'user_id',      'INTEGER NOT NULL DEFAULT 1');
addCol('projects_funds',    'user_id',      'INTEGER NOT NULL DEFAULT 1');
addCol('budget_allocations','user_id',      'INTEGER NOT NULL DEFAULT 1');

// Add additional_income table if missing
db.exec(`CREATE TABLE IF NOT EXISTS additional_income (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  amount REAL NOT NULL DEFAULT 0,
  frequency TEXT DEFAULT 'monthly',
  is_active INTEGER DEFAULT 1,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
)`);
console.log('additional_income table OK');

// Add transactions table if missing
db.exec(`CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL DEFAULT 1,
  date TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK(type IN ('income','expense')),
  created_at TEXT DEFAULT (datetime('now'))
)`);
console.log('transactions table OK');

// Create users table
db.exec(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  plan TEXT DEFAULT 'free',
  trial_ends_at TEXT,
  plan_expires_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
)`);
console.log('users table OK');

// Create sessions table
db.exec(`CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
)`);
console.log('sessions table OK');

// Create subscriptions table
db.exec(`CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  billing_cycle TEXT DEFAULT 'monthly',
  category TEXT DEFAULT 'entertainment',
  next_due_date TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
)`);
console.log('subscriptions table OK');

// Verify
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('Tables:', tables.map(t => t.name).join(', '));

db.close();
console.log('\n✅ Migration completed successfully');

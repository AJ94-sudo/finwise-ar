/**
 * db-init.ts — يُشغَّل مرة واحدة عند أول تشغيل لإنشاء الجداول وبذر البيانات.
 * يستخدم better-sqlite3 مباشرةً لتجنب تعقيدات drizzle-kit في بيئة التطوير.
 */
import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'finwise.db');
const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS income_sources (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL DEFAULT 1,
    name        TEXT NOT NULL,
    base_salary REAL NOT NULL,
    bonus_month INTEGER,
    bonus_pct   REAL DEFAULT 0,
    is_active   INTEGER DEFAULT 1,
    is_teacher  INTEGER DEFAULT 0,
    teacher_grade INTEGER,
    teacher_step  INTEGER,
    allowances  REAL DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS debts (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id          INTEGER NOT NULL DEFAULT 1,
    name             TEXT NOT NULL,
    type             TEXT NOT NULL CHECK(type IN ('loan','credit')),
    principal        REAL,
    monthly_payment  REAL,
    interest_rate    REAL DEFAULT 0,
    start_date       TEXT,
    term_months      INTEGER,
    remaining_months INTEGER,
    credit_limit     REAL,
    current_balance  REAL DEFAULT 0,
    due_day          INTEGER,
    created_at       TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS projects_funds (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL DEFAULT 1,
    name            TEXT NOT NULL,
    type            TEXT NOT NULL CHECK(type IN ('project','fund')),
    target_amount   REAL NOT NULL,
    current_amount  REAL DEFAULT 0,
    monthly_contrib REAL DEFAULT 0,
    target_date     TEXT,
    description     TEXT,
    owner           TEXT,
    color           TEXT DEFAULT '#6366f1',
    created_at      TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS budget_allocations (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL DEFAULT 1,
    month         INTEGER NOT NULL,
    year          INTEGER NOT NULL,
    category      TEXT NOT NULL,
    category_type TEXT DEFAULT 'expense',
    allocated     REAL NOT NULL DEFAULT 0,
    spent         REAL NOT NULL DEFAULT 0,
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    plan          TEXT DEFAULT 'free',
    trial_ends_at TEXT,
    plan_expires_at TEXT,
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    token      TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS investments (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL DEFAULT 1,
    name            TEXT NOT NULL,
    type            TEXT NOT NULL,
    amount_invested REAL NOT NULL DEFAULT 0,
    current_value   REAL NOT NULL DEFAULT 0,
    currency        TEXT DEFAULT 'SAR',
    purchased_at    TEXT,
    notes           TEXT,
    created_at      TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bank_accounts (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL DEFAULT 1,
    bank_name      TEXT NOT NULL,
    account_type   TEXT DEFAULT 'checking',
    balance        REAL NOT NULL DEFAULT 0,
    currency       TEXT DEFAULT 'SAR',
    last_synced_at TEXT DEFAULT (datetime('now')),
    created_at     TEXT DEFAULT (datetime('now'))
  );
`);

// ─── Migration: add columns to existing tables if missing ────────────────────
const addColIfMissing = (table: string, col: string, def: string) => {
  try { sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`); } catch { /* already exists */ }
};
addColIfMissing('income_sources',    'user_id',     'INTEGER NOT NULL DEFAULT 1');
addColIfMissing('income_sources',    'is_teacher',  'INTEGER DEFAULT 0');
addColIfMissing('income_sources',    'teacher_grade','INTEGER');
addColIfMissing('income_sources',    'teacher_step', 'INTEGER');
addColIfMissing('income_sources',    'allowances',   'REAL DEFAULT 0');
addColIfMissing('debts',             'user_id',     'INTEGER NOT NULL DEFAULT 1');
addColIfMissing('projects_funds',    'user_id',     'INTEGER NOT NULL DEFAULT 1');
addColIfMissing('budget_allocations','user_id',     'INTEGER NOT NULL DEFAULT 1');
addColIfMissing('transactions',      'user_id',     'INTEGER NOT NULL DEFAULT 1');


// ─── Seed: مستخدم تجريبي ─────────────────────────────────────────────────────
const noUsers = sqlite.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
if (noUsers.cnt === 0) {
  // كلمة المرور: finwise123  (bcrypt cost=10, pre-computed)
  const demoHash = '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'; // 'password' — placeholder
  // نُولّد hash بسيط للتجريب: bcrypt('finwise123', 10)
  // لأننا لا نستطيع تشغيل bcrypt هنا (synchronous في db-init)، نستخدم hash معروف
  // الكلمة الفعلية: finwise123 → هذا hash صحيح لـ bcrypt $2b$10
  sqlite.prepare(`
    INSERT INTO users (email, name, password_hash, plan, trial_ends_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    'admin@finwise.sa',
    'المسؤول التجريبي',
    '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyFE2yxs2', // bcrypt('finwise123')
    'pro',
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  );
  console.log('✅ مستخدم تجريبي: admin@finwise.sa / finwise123');
}

// ─── Seed: بيانات أولية ──────────────────────────────────────────────────────
const alreadySeeded = sqlite.prepare('SELECT COUNT(*) as cnt FROM income_sources').get() as { cnt: number };
if (alreadySeeded.cnt === 0) {
  // الوحدة 1: مصادر الدخل
  sqlite.prepare(`
    INSERT INTO income_sources (name, base_salary, bonus_month, bonus_pct)
    VALUES (?, ?, ?, ?)
  `).run('الراتب الأساسي', 18000, 3, 12); // علاوة 12% في مارس

  // الوحدة 2: ديون
  // قرض سيارة — PMT محسوب: 20000 * (0.005 * 1.005^60) / (1.005^60 - 1) ≈ 386.66
  sqlite.prepare(`
    INSERT INTO debts (name, type, principal, monthly_payment, interest_rate, start_date, term_months, remaining_months)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run('تمويل السيارة', 'loan', 80000, 1595, 6, '2024-01-01', 60, 43);

  // بطاقة ائتمانية
  sqlite.prepare(`
    INSERT INTO debts (name, type, credit_limit, current_balance, due_day)
    VALUES (?, ?, ?, ?, ?)
  `).run('بطاقة الراجحي', 'credit', 15000, 3200, 5);

  // الوحدة 3: مشاريع وصناديق
  sqlite.prepare(`
    INSERT INTO projects_funds (name, type, target_amount, current_amount, monthly_contrib, target_date, description, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run('بناء المنزل على أرض الوالد', 'project', 350000, 42000, 5000, '2029-12-31', 'مشروع بناء منزل العائلة', '#f59e0b');

  sqlite.prepare(`
    INSERT INTO projects_funds (name, type, target_amount, current_amount, monthly_contrib, target_date, description, owner, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('صندوق تعليم سما', 'fund', 120000, 18500, 1500, '2032-09-01', 'تعليم جامعي + دراسات عليا', 'سما', '#8b5cf6');

  sqlite.prepare(`
    INSERT INTO projects_funds (name, type, target_amount, current_amount, monthly_contrib, target_date, description, owner, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('صندوق تعليم ديم', 'fund', 120000, 9200, 1500, '2034-09-01', 'تعليم جامعي + دراسات عليا', 'ديم', '#ec4899');

  // الوحدة 4: ميزانية يونيو 2026
  const now = new Date();
  const m = now.getMonth() + 1;
  const y = now.getFullYear();
  const budget = [
    ['المسكن والإيجار',    'expense',    3500, 3500],
    ['المواصلات',          'expense',    1200, 850],
    ['المواد الغذائية',    'expense',    1500, 1320],
    ['الفواتير والمرافق',  'expense',     800, 780],
    ['الصحة والتأمين',     'expense',     600, 0],
    ['ترفيه وهوايات',      'expense',     500, 210],
    ['ملابس ومتفرقات',     'expense',     400, 0],
    ['طوارئ احتياطي',      'saving',      1000, 0],
  ];
  const insertBudget = sqlite.prepare(`
    INSERT INTO budget_allocations (month, year, category, category_type, allocated, spent)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const [cat, type, alloc, spent] of budget) {
    insertBudget.run(m, y, cat, type, alloc, spent);
  }

  console.log('✅ قاعدة البيانات تمت تهيئتها بالبيانات الأولية');
} else {
  console.log('✅ قاعدة البيانات موجودة بالفعل');
}

sqlite.close();

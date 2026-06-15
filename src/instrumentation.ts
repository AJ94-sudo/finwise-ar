/**
 * instrumentation.ts — v4: Hybrid Architecture Migration
 * يُشغَّل تلقائياً عند بدء Next.js server
 *
 * ترتيب العمليات:
 * 1. إنشاء الجداول الجديدة (CREATE IF NOT EXISTS)
 * 2. migrations للأعمدة الجديدة على جداول قائمة
 * 3. مسح بيانات المعلمين بالترميز القديم (teacher_step < 100)
 * 4. تهيئة صناديق الادخار (سما، ديم، المنزل) إن لم تكن موجودة
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const Database = (await import('better-sqlite3')).default;
    const path     = await import('path');

    const DB_PATH = path.join(process.cwd(), 'finwise.db');
    const sqlite  = new Database(DB_PATH);
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');

    // ─── 1. إنشاء الجداول ─────────────────────────────────────────────────────
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS income_sources (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        name             TEXT NOT NULL,
        base_salary      REAL NOT NULL DEFAULT 0,
        bonus_month      INTEGER,
        bonus_pct        REAL DEFAULT 0,
        is_active        INTEGER DEFAULT 1,
        is_teacher       INTEGER DEFAULT 0,
        teacher_grade    INTEGER,
        teacher_step     INTEGER,
        allowances       REAL DEFAULT 0,
        created_at       TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS additional_income (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        name             TEXT NOT NULL,
        type             TEXT NOT NULL,
        amount           REAL NOT NULL DEFAULT 0,
        frequency        TEXT DEFAULT 'monthly',
        is_active        INTEGER DEFAULT 1,
        notes            TEXT,
        created_at       TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS debts (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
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
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        name             TEXT NOT NULL,
        type             TEXT NOT NULL CHECK(type IN ('project','fund')),
        target_amount    REAL NOT NULL,
        current_amount   REAL DEFAULT 0,
        monthly_contrib  REAL DEFAULT 0,
        target_date      TEXT,
        description      TEXT,
        owner            TEXT,
        color            TEXT DEFAULT '#10b981',
        created_at       TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS budget_allocations (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        month            INTEGER NOT NULL,
        year             INTEGER NOT NULL,
        category         TEXT NOT NULL,
        category_type    TEXT DEFAULT 'expense',
        allocated        REAL NOT NULL DEFAULT 0,
        spent            REAL NOT NULL DEFAULT 0,
        created_at       TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        tx_date          TEXT NOT NULL,
        description      TEXT NOT NULL,
        amount           REAL NOT NULL,
        category         TEXT DEFAULT 'uncategorized',
        source           TEXT DEFAULT 'manual',
        notes            TEXT,
        created_at       TEXT DEFAULT (datetime('now'))
      );
    `);

    // ─── 2. Migrations للأعمدة الجديدة ────────────────────────────────────────
    const colMigrations = [
      `ALTER TABLE income_sources ADD COLUMN is_teacher INTEGER DEFAULT 0`,
      `ALTER TABLE income_sources ADD COLUMN teacher_grade INTEGER`,
      `ALTER TABLE income_sources ADD COLUMN teacher_step INTEGER`,
      `ALTER TABLE income_sources ADD COLUMN allowances REAL DEFAULT 0`,
    ];
    for (const m of colMigrations) {
      try { sqlite.exec(m); } catch { /* العمود موجود */ }
    }

    // ─── 3. مسح بيانات المعلمين بالترميز القديم (teacher_step 1-36) ───────────
    // الترميز الجديد: level × 100 + degree → أدنى قيمة = 101
    // أي قيمة ≤ 100 = ترميز قديم يجب حذفه
    const oldTeacherData = sqlite.prepare(
      `SELECT COUNT(*) as cnt FROM income_sources WHERE is_teacher = 1 AND teacher_step <= 100`
    ).get() as { cnt: number };
    if (oldTeacherData.cnt > 0) {
      sqlite.prepare(
        `DELETE FROM income_sources WHERE is_teacher = 1 AND teacher_step <= 100`
      ).run();
      console.log(`🔄 FinWise AR: حُذفت ${oldTeacherData.cnt} سجل(ات) بالترميز القديم — أعد الإدخال`);
    }

    // حذف بيانات Seed القديمة
    sqlite.prepare(
      `DELETE FROM income_sources WHERE name = 'الراتب الأساسي' AND base_salary = 18000`
    ).run();

    // ─── 4. تهيئة صناديق الادخار الافتراضية (إن لم تكن موجودة) ──────────────
    const fundsCount = (sqlite.prepare(
      `SELECT COUNT(*) as cnt FROM projects_funds`
    ).get() as { cnt: number }).cnt;

    if (fundsCount === 0) {
      sqlite.exec(`
        INSERT INTO projects_funds (name, type, target_amount, monthly_contrib, owner, color, description) VALUES
          ('صندوق سما', 'fund', 100000, 500, 'سما', '#10b981', 'صندوق ادخار لسما'),
          ('صندوق ديم', 'fund', 100000, 500, 'ديم', '#6366f1', 'صندوق ادخار لديم'),
          ('مشروع المنزل', 'project', 500000, 2000, NULL, '#f59e0b', 'هدف بناء المنزل');
      `);
      console.log('🏦 FinWise AR: تم إنشاء الصناديق الافتراضية (سما، ديم، المنزل)');
    }

    console.log('✅ FinWise AR v4: قاعدة البيانات جاهزة');
    sqlite.close();
  }
}

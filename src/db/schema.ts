import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ─── الوحدة 0: المستخدمون ─────────────────────────────────────────────────────
export const users = sqliteTable('users', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  email:        text('email').notNull().unique(),
  name:         text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  plan:         text('plan', { enum: ['free', 'pro', 'premium'] }).default('free'),
  role:         text('role', { enum: ['user', 'admin'] }).default('user'),
  trialEndsAt:  text('trial_ends_at'),          // ISO date — null = no trial
  planExpiresAt:text('plan_expires_at'),         // ISO date — null = unlimited (mock)
  points:       integer('points').default(0),
  level:        text('level').default('مبتدئ'),
  referralCode: text('referral_code').unique(),
  referredBy:   integer('referred_by'),
  createdAt:    text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 0b: جلسات الدخول ─────────────────────────────────────────────────
export const sessions = sqliteTable('sessions', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  userId:    integer('user_id').notNull(),
  token:     text('token').notNull().unique(),   // random secure token
  expiresAt: text('expires_at').notNull(),        // ISO date
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 1: مصادر الدخل الأساسية (الراتب) ────────────────────────────────
export const incomeSources = sqliteTable('income_sources', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  userId:       integer('user_id').notNull().default(1),    // عزل بيانات المستخدم
  name:         text('name').notNull(),
  baseSalary:   real('base_salary').notNull().default(0),
  bonusMonth:   integer('bonus_month'),
  bonusPct:     real('bonus_pct').default(0),
  isActive:     integer('is_active', { mode: 'boolean' }).default(true),
  isTeacher:    integer('is_teacher', { mode: 'boolean' }).default(false),
  teacherGrade: integer('teacher_grade'),
  teacherStep:  integer('teacher_step'),
  allowances:   real('allowances').default(0),
  createdAt:    text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 2: مصادر الدخل الإضافية ──────────────────────────────────────────
export const additionalIncome = sqliteTable('additional_income', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  userId:    integer('user_id').notNull().default(1),
  name:      text('name').notNull(),
  type:      text('type').notNull(),
  amount:    real('amount').notNull().default(0),
  frequency: text('frequency').default('monthly'),
  isActive:  integer('is_active', { mode: 'boolean' }).default(true),
  notes:     text('notes'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 3: الديون والائتمان ──────────────────────────────────────────────
export const debts = sqliteTable('debts', {
  id:             integer('id').primaryKey({ autoIncrement: true }),
  userId:         integer('user_id').notNull().default(1),
  name:           text('name').notNull(),
  type:           text('type', { enum: ['loan', 'credit'] }).notNull(),
  principal:      real('principal'),
  monthlyPayment: real('monthly_payment'),
  interestRate:   real('interest_rate').default(0),
  startDate:      text('start_date'),
  termMonths:     integer('term_months'),
  remainingMonths:integer('remaining_months'),
  creditLimit:    real('credit_limit'),
  currentBalance: real('current_balance').default(0),
  dueDay:         integer('due_day'),
  createdAt:      text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 4: المشاريع والصناديق ────────────────────────────────────────────
export const projectsFunds = sqliteTable('projects_funds', {
  id:            integer('id').primaryKey({ autoIncrement: true }),
  userId:        integer('user_id').notNull().default(1),
  name:          text('name').notNull(),
  type:          text('type', { enum: ['project', 'fund'] }).notNull(),
  targetAmount:  real('target_amount').notNull(),
  currentAmount: real('current_amount').default(0),
  monthlyContrib:real('monthly_contrib').default(0),
  targetDate:    text('target_date'),
  description:   text('description'),
  owner:         text('owner'),
  color:         text('color').default('#10b981'),
  createdAt:     text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 5: الميزانية الصفرية ─────────────────────────────────────────────
export const budgetAllocations = sqliteTable('budget_allocations', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  userId:       integer('user_id').notNull().default(1),
  month:        integer('month').notNull(),
  year:         integer('year').notNull(),
  category:     text('category').notNull(),
  categoryType: text('category_type').default('expense'),
  allocated:    real('allocated').notNull().default(0),
  spent:        real('spent').notNull().default(0),
  createdAt:    text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 6: المعاملات ──────────────────────────────────────────────────────
export const transactions = sqliteTable('transactions', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  userId:       integer('user_id').notNull().default(1),
  date:         text('date').notNull(),
  amount:       real('amount').notNull(),
  category:     text('category').notNull(),
  description:  text('description'),
  type:         text('type', { enum: ['income', 'expense'] }).notNull(),
  createdAt:    text('created_at').default(sql`(datetime('now'))`),
});

// ─── الوحدة 7: الاشتراكات المتكررة ────────────────────────────────────────────────
export const subscriptions = sqliteTable('subscriptions', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  userId:       integer('user_id').notNull().default(1),
  name:         text('name').notNull(),
  amount:       real('amount').notNull(),
  billingCycle: text('billing_cycle', { enum: ['monthly', 'yearly'] }).default('monthly'),
  category:     text('category').default('entertainment'),
  nextDueDate:  text('next_due_date'), // ISO date
  isActive:     integer('is_active', { mode: 'boolean' }).default(true),
  createdAt:    text('created_at').default(sql`(datetime('now'))`),
});

// ─── Types ────────────────────────────────────────────────────────────────────
export type User                = typeof users.$inferSelect;
export type NewUser             = typeof users.$inferInsert;
export type Session             = typeof sessions.$inferSelect;
export type IncomeSource        = typeof incomeSources.$inferSelect;
export type NewIncomeSource     = typeof incomeSources.$inferInsert;
export type AdditionalIncome    = typeof additionalIncome.$inferSelect;
export type NewAdditionalIncome = typeof additionalIncome.$inferInsert;
export type Debt                = typeof debts.$inferSelect;
export type NewDebt             = typeof debts.$inferInsert;
export type ProjectFund         = typeof projectsFunds.$inferSelect;
export type NewProjectFund      = typeof projectsFunds.$inferInsert;
export type BudgetAllocation    = typeof budgetAllocations.$inferSelect;
export type NewBudgetAllocation = typeof budgetAllocations.$inferInsert;
export type Transaction         = typeof transactions.$inferSelect;
export type NewTransaction      = typeof transactions.$inferInsert;
export type Subscription        = typeof subscriptions.$inferSelect;
export type NewSubscription     = typeof subscriptions.$inferInsert;

// ─── الوحدة 8: الإشعارات ──────────────────────────────────────────────────────────
export const notifications = sqliteTable('notifications', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  userId:    integer('user_id').notNull(),
  title:     text('title').notNull(),
  message:   text('message').notNull(),
  type:      text('type', { enum: ['info', 'warning', 'success', 'system'] }).default('info'),
  isRead:    integer('is_read', { mode: 'boolean' }).default(false),
  link:      text('link'), // optional URL to redirect to
  createdAt: text('created_at').default(sql`(datetime('now'))`),
});
export type Notification    = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

// ─── الوحدة 9: إعدادات النظام ─────────────────────────────────────────────────────
export const settings = sqliteTable('settings', {
  key:       text('key').primaryKey(), // e.g. 'allow_registration', 'maintenance_mode'
  value:     text('value').notNull(),  // e.g. 'true', 'false', '0', '1'
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
});
export type Setting    = typeof settings.$inferSelect;
export type NewSetting = typeof settings.$inferInsert;

// ─── الوحدة 10: الاستثمارات ────────────────────────────────────────────────────────
export const investments = sqliteTable('investments', {
  id:            integer('id').primaryKey({ autoIncrement: true }),
  userId:        integer('user_id').notNull().default(1),
  name:          text('name').notNull(),
  type:          text('type', { enum: ['stock', 'crypto', 'real_estate', 'fund', 'gold'] }).notNull(),
  amountInvested:real('amount_invested').notNull().default(0),
  currentValue:  real('current_value').notNull().default(0),
  currency:      text('currency').default('SAR'),
  purchasedAt:   text('purchased_at'),
  notes:         text('notes'),
  createdAt:     text('created_at').default(sql`(datetime('now'))`),
});
export type Investment    = typeof investments.$inferSelect;
export type NewInvestment = typeof investments.$inferInsert;

// ─── الوحدة 11: الربط البنكي (محاكاة) ──────────────────────────────────────────────
export const bankAccounts = sqliteTable('bank_accounts', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  userId:       integer('user_id').notNull().default(1),
  bankName:     text('bank_name').notNull(),
  accountType:  text('account_type', { enum: ['checking', 'savings', 'credit'] }).default('checking'),
  balance:      real('balance').notNull().default(0),
  currency:     text('currency').default('SAR'),
  lastSyncedAt: text('last_synced_at').default(sql`(datetime('now'))`),
  createdAt:    text('created_at').default(sql`(datetime('now'))`),
});
export type BankAccount    = typeof bankAccounts.$inferSelect;
export type NewBankAccount = typeof bankAccounts.$inferInsert;

// ─── Plan definitions ─────────────────────────────────────────────────────────
export type Plan = 'free' | 'pro' | 'premium';
export const PLAN_LIMITS: Record<Plan, {
  incomeSources: number; projects: number; debts: number;
  analytics: boolean; snowball: boolean; fire: boolean; alerts: boolean; export: boolean;
}> = {
  free:    { incomeSources: 1,  projects: 0,  debts: false as unknown as number, analytics: false, snowball: false, fire: false, alerts: false, export: false },
  pro:     { incomeSources: 99, projects: 5,  debts: 99,  analytics: true,  snowball: true,  fire: true,  alerts: true,  export: false },
  premium: { incomeSources: 99, projects: 99, debts: 99,  analytics: true,  snowball: true,  fire: true,  alerts: true,  export: true },
};

// ─── الوحدة 12: التلعيب والتحديات ─────────────────────────────────────────────
export const challenges = sqliteTable('challenges', {
  id:          integer('id').primaryKey({ autoIncrement: true }),
  name:        text('name').notNull(),
  description: text('description').notNull(),
  points:      integer('points').notNull().default(100),
  icon:        text('icon').default('trophy'),
  isActive:    integer('is_active', { mode: 'boolean' }).default(true),
  createdAt:   text('created_at').default(sql`(datetime('now'))`),
});

export const userChallenges = sqliteTable('user_challenges', {
  id:          integer('id').primaryKey({ autoIncrement: true }),
  userId:      integer('user_id').notNull().default(1),
  challengeId: integer('challenge_id').notNull(),
  status:      text('status', { enum: ['active', 'completed', 'abandoned'] }).default('active'),
  progress:    integer('progress').default(0), // percentage 0-100
  completedAt: text('completed_at'),
  joinedAt:    text('joined_at').default(sql`(datetime('now'))`),
});

export type Challenge       = typeof challenges.$inferSelect;
export type NewChallenge    = typeof challenges.$inferInsert;
export type UserChallenge   = typeof userChallenges.$inferSelect;
export type NewUserChallenge= typeof userChallenges.$inferInsert;

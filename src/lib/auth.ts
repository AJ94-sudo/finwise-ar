import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '@/db';
import { users, sessions } from '@/db/schema';
import { eq } from 'drizzle-orm';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'finwise-ar-secret-2026-change-in-production'
);

export const COOKIE_NAME = 'fw_session';
export const SESSION_DAYS = 30;

// ─── JWT ──────────────────────────────────────────────────────────────────────
export async function signToken(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<Record<string, unknown> | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as Record<string, unknown>;
  } catch {
    return null;
  }
}

// ─── Get current user from cookie (server side) ───────────────────────────────
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyToken(token);
    if (!payload?.userId) return null;

    const user = await db.select().from(users).where(eq(users.id, payload.userId as number)).get();
    if (!user) return null;

    // Check if plan is still active
    const plan = getUserPlan(user);
    return { ...user, effectivePlan: plan };
  } catch {
    return null;
  }
}

// ─── Plan resolution (considers trial) ───────────────────────────────────────
export function getUserPlan(user: { plan: string | null; trialEndsAt: string | null; planExpiresAt: string | null }) {
  const now = new Date();

  // Check trial
  if (user.trialEndsAt && new Date(user.trialEndsAt) > now) {
    return 'pro'; // trial gives pro access
  }

  // Check paid plan expiry
  if (user.planExpiresAt && new Date(user.planExpiresAt) < now) {
    return 'free'; // expired
  }

  return (user.plan || 'free') as 'free' | 'pro' | 'premium';
}

// ─── Plan feature check ───────────────────────────────────────────────────────
export function canAccess(plan: string, feature: string): boolean {
  const matrix: Record<string, string[]> = {
    free:    ['dashboard', 'income-basic', 'budget-basic'],
    pro:     ['dashboard', 'income-basic', 'income-full', 'budget-basic', 'budget-full',
              'debts', 'projects', 'analytics', 'snowball', 'fire', 'alerts', 'transactions'],
    premium: ['dashboard', 'income-basic', 'income-full', 'budget-basic', 'budget-full',
              'debts', 'projects', 'analytics', 'snowball', 'fire', 'alerts', 'transactions',
              'export', 'family'],
  };
  return (matrix[plan] || matrix.free).includes(feature);
}

// ─── Cookie helpers ───────────────────────────────────────────────────────────
export function getSessionCookieOptions() {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

// ─── Plan labels ──────────────────────────────────────────────────────────────
export const PLAN_LABELS: Record<string, { ar: string; color: string; bg: string }> = {
  free:    { ar: 'مجاني',    color: '#71717a', bg: 'rgba(113,113,122,0.12)' },
  pro:     { ar: 'احترافي',  color: '#6366f1', bg: 'rgba(99,102,241,0.12)'  },
  premium: { ar: 'مميز',     color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
};

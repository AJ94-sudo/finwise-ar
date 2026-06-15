import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

// Seed endpoint — creates demo account if not exists
// GET /api/seed-demo
export async function GET() {
  try {
    const existing = await db.select().from(users).where(eq(users.email, 'demo@finwise.sa')).get();
    if (existing) return NextResponse.json({ ok: true, message: 'already exists', email: 'demo@finwise.sa', password: 'finwise123' });

    const hash = await bcrypt.hash('finwise123', 10);
    const trialEndsAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

    await db.insert(users).values({
      email: 'demo@finwise.sa',
      name: 'حساب تجريبي',
      passwordHash: hash,
      plan: 'pro',
      trialEndsAt,
    });

    return NextResponse.json({ ok: true, message: 'Demo account created!', email: 'demo@finwise.sa', password: 'finwise123' });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

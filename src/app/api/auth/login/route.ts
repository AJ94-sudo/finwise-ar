import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { signToken, getSessionCookieOptions, getUserPlan, PLAN_LABELS } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password)
      return NextResponse.json({ error: 'البريد وكلمة المرور مطلوبان' }, { status: 400 });

    const user = await db.select().from(users).where(eq(users.email, email.toLowerCase())).get();
    if (!user)
      return NextResponse.json({ error: 'البريد أو كلمة المرور غير صحيحة' }, { status: 401 });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid)
      return NextResponse.json({ error: 'البريد أو كلمة المرور غير صحيحة' }, { status: 401 });

    const effectivePlan = getUserPlan(user);
    const token = await signToken({ userId: user.id, email: user.email, plan: effectivePlan });

    const res = NextResponse.json({
      user: {
        id: user.id, email: user.email, name: user.name,
        plan: effectivePlan, planLabel: PLAN_LABELS[effectivePlan]?.ar || 'مجاني',
        trialEndsAt: user.trialEndsAt,
      },
    });
    res.cookies.set({ ...getSessionCookieOptions(), value: token });
    return res;
  } catch (e) {
    console.error('[login]', e);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

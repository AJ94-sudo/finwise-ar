import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { users, settings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { signToken, getSessionCookieOptions, PLAN_LABELS } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, name, password, referralCode } = await req.json();

    const allowReg = await db.select().from(settings).where(eq(settings.key, 'allow_registration')).get();
    if (allowReg && allowReg.value === 'false') {
      return NextResponse.json({ error: 'عذراً، التسجيل موقوف حالياً من قبل الإدارة.' }, { status: 403 });
    }

    if (!email || !name || !password)
      return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 });

    if (password.length < 8)
      return NextResponse.json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' }, { status: 400 });

    // Check email exists
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).get();
    if (existing)
      return NextResponse.json({ error: 'البريد الإلكتروني مسجّل مسبقاً' }, { status: 409 });

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Trial: 14 days pro
    const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    
    // Referral Logic
    let referredById = null;
    let initialPoints = 0;
    if (referralCode) {
      const referrer = await db.select().from(users).where(eq(users.referralCode, referralCode)).get();
      if (referrer) {
        referredById = referrer.id;
        initialPoints = 500; // Bonus for signing up via referral
        // Reward the referrer
        await db.update(users).set({ points: (referrer.points || 0) + 500 }).where(eq(users.id, referrer.id));
      }
    }

    const myReferralCode = 'FW' + Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create user
    const result = await db.insert(users).values({
      email: email.toLowerCase(),
      name: name.trim(),
      passwordHash,
      plan: 'free',
      trialEndsAt,
      referralCode: myReferralCode,
      referredBy: referredById,
      points: initialPoints
    }).returning();

    // Create JWT
    const token = await signToken({ userId: result[0].id, email: result[0].email, plan: result[0].plan });

    const res = NextResponse.json({
      user: { id: result[0].id, email: result[0].email, name: result[0].name, plan: result[0].plan, trialEndsAt, planLabel: PLAN_LABELS['pro'].ar },
      message: 'تم إنشاء الحساب بنجاح! تجربة مجانية 14 يوماً',
    });

    res.cookies.set({ ...getSessionCookieOptions(), value: token });
    return res;
  } catch (e) {
    console.error('[register]', e);
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 });
  }
}

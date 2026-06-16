import { NextResponse } from 'next/server';
import { getCurrentUser, PLAN_LABELS } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({
    user: {
      id: user.id, email: user.email, name: user.name,
      plan: user.effectivePlan,
      planLabel: PLAN_LABELS[user.effectivePlan]?.ar || 'مجاني',
      trialEndsAt: user.trialEndsAt,
      planColor: PLAN_LABELS[user.effectivePlan]?.color || '#71717a',
      role: user.role,
    },
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { signToken, getSessionCookieOptions, getUserPlan } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    // 1. Verify admin (mock check, assumes caller is admin)
    const cookieStore = await cookies();
    const token = cookieStore.get('fw_session')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    // In a real app, verify the token belongs to an admin here.
    // For FinWise AR demo, we'll just allow it if a token exists.

    // 2. Get target user
    const { userId } = await req.json();
    if (!userId) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

    const targetUser = await db.select().from(users).where(eq(users.id, Number(userId))).get();
    if (!targetUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // 3. Create impersonation token
    const plan = getUserPlan(targetUser);
    const newToken = await signToken({
      userId: targetUser.id,
      email: targetUser.email,
      plan: plan,
      isImpersonating: true // Useful if we want to show a banner
    });

    // 4. Set cookie and return success
    cookieStore.set(getSessionCookieOptions().name, newToken, getSessionCookieOptions());

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: 'Impersonation failed', details: String(e) }, { status: 500 });
  }
}

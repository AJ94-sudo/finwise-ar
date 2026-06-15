import { NextResponse } from 'next/server';
import { db } from '@/db';
import { subscriptions } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { cookies } from 'next/headers';

// Helper to get userId from the authenticated session (mocked logic based on existing setup)
async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.userId || 1;
  } catch {
    return null;
  }
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const data = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).all();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const result = await db.insert(subscriptions).values({
      userId,
      name: body.name,
      amount: Number(body.amount),
      billingCycle: body.billingCycle || 'monthly',
      category: body.category || 'entertainment',
      nextDueDate: body.nextDueDate || null,
      isActive: body.isActive !== false,
    }).returning().get();

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const idStr = searchParams.get('id');
    if (!idStr) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    const id = parseInt(idStr);
    const result = await db.delete(subscriptions).where(and(eq(subscriptions.id, id), eq(subscriptions.userId, userId))).run();
    return NextResponse.json({ success: true, changes: result.rowsAffected });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

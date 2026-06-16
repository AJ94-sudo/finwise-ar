import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

async function checkAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const userId = payload.userId;
    if (!userId) return false;
    const user = await db.select().from(users).where(eq(users.id, userId)).get();
    return user?.role === 'admin';
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const { title, message, type } = await req.json();
    if (!title || !message) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    // Fetch all users
    const allUsers = await db.select({ id: users.id }).from(users).all();
    
    // Insert notification for all users
    const insertData = allUsers.map(u => ({
      userId: u.id,
      title,
      message,
      type: type || 'system',
    }));

    // In a real app with 10k users, batch this. Here we just run it.
    for (const data of insertData) {
      await db.insert(notifications).values(data).run();
    }

    return NextResponse.json({ success: true, count: insertData.length });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to broadcast' }, { status: 500 });
  }
}

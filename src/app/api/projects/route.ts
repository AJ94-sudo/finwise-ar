import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { cookies } from 'next/headers';
async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  if (!token) return 1;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.userId || 1;
  } catch {
    return 1;
  }
}

import { projectsFunds } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

function calcProgress(current: number, target: number): number {
  if (!target || target === 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function calcMonthsRemaining(targetDate: string | null): number | null {
  if (!targetDate) return null;
  const now = new Date();
  const target = new Date(targetDate);
  const months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  return Math.max(0, months);
}

function calcRequiredMonthly(remaining: number, monthsLeft: number | null): number | null {
  if (!monthsLeft || monthsLeft === 0) return null;
  return Math.ceil(remaining / monthsLeft);
}

export async function GET(req: any) {
  const userId = await getUserId();
  try {
    const rows = await db.select().from(projectsFunds).where(eq(projectsFunds.userId, userId)).all();
    const data = rows.map(r => {
      const progress = calcProgress(r.currentAmount ?? 0, r.targetAmount);
      const remaining = r.targetAmount - (r.currentAmount ?? 0);
      const monthsLeft = calcMonthsRemaining(r.targetDate);
      return {
        ...r,
        progress,
        remaining: Math.max(0, remaining),
        monthsLeft,
        requiredMonthly: calcRequiredMonthly(remaining, monthsLeft),
        isCompleted: progress >= 100,
      };
    });
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: 'فشل جلب البيانات' }, { status: 500 });
  }
}

export async function POST(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { name, type, targetAmount, currentAmount, monthlyContrib, targetDate, description, owner, color } = body;
    if (!name || !type || !targetAmount) {
      return NextResponse.json({ error: 'الاسم والنوع والهدف مطلوبة' }, { status: 400 });
    }
    const result = await db.insert(projectsFunds).values({
      userId,
      name, type,
      targetAmount: Number(targetAmount),
      currentAmount: currentAmount ? Number(currentAmount) : 0,
      monthlyContrib: monthlyContrib ? Number(monthlyContrib) : 0,
      targetDate: targetDate || null,
      description: description || null,
      owner: owner || null,
      color: color || '#6366f1',
    }).returning();
    return NextResponse.json(result[0], { status: 201 });
  } catch (e: any) {
    console.error('PROJECTS POST ERROR:', e);
    return NextResponse.json({ error: 'فشل الإضافة', details: String(e) }, { status: 500 });
  }
}

export async function PUT(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { id, name, type, targetAmount, currentAmount, monthlyContrib, targetDate, description, owner, color } = body;
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });
    
    const fields: any = {};
    if (name !== undefined) fields.name = name;
    if (type !== undefined) fields.type = type;
    if (targetAmount !== undefined) fields.targetAmount = Number(targetAmount);
    if (currentAmount !== undefined) fields.currentAmount = Number(currentAmount);
    if (monthlyContrib !== undefined) fields.monthlyContrib = Number(monthlyContrib);
    if (targetDate !== undefined) fields.targetDate = targetDate || null;
    if (description !== undefined) fields.description = description || null;
    if (owner !== undefined) fields.owner = owner || null;
    if (color !== undefined) fields.color = color;

    const result = await db.update(projectsFunds).set(fields).where(and(eq(projectsFunds.id, Number(id)), eq(projectsFunds.userId, userId))).returning();
    return NextResponse.json(result[0]);
  } catch (e: any) {
    console.error('PROJECTS PUT ERROR:', e);
    return NextResponse.json({ error: 'فشل التعديل', details: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: any) {
  const userId = await getUserId();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });
    await db.delete(projectsFunds).where(and(eq(projectsFunds.id, Number(id)), eq(projectsFunds.userId, userId))).run();
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الحذف' }, { status: 500 });
  }
}

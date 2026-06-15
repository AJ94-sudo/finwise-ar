/**
 * /api/additional-income — CRUD مصادر الدخل الإضافية
 * Types: gov_support | dividends | trade | freelance | rental | other
 * Frequencies: monthly | annual
 */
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

import { additionalIncome } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

const TYPE_LABELS: Record<string, string> = {
  gov_support: 'دعم حكومي',
  dividends:   'عوائد أسهم',
  trade:       'تجارة',
  freelance:   'عمل حر',
  rental:      'إيجار',
  other:       'أخرى',
};

function enrichItem(item: typeof additionalIncome.$inferSelect) {
  // تحويل إلى مبلغ شهري موحَّد
  const monthlyAmount = item.frequency === 'annual'
    ? Math.round((item.amount / 12) * 100) / 100
    : item.amount;

  return {
    ...item,
    typeLabel: TYPE_LABELS[item.type] ?? item.type,
    monthlyAmount,
  };
}

export async function GET(req: any) {
  const userId = await getUserId();
  try {
    const rows = await db.select().from(additionalIncome).where(eq(additionalIncome.userId, userId)).all();
    return NextResponse.json(rows.map(enrichItem));
  } catch (e) {
    return NextResponse.json({ error: 'فشل جلب البيانات' }, { status: 500 });
  }
}

export async function POST(req: any) {
  const userId = await getUserId();
  try {
    const { name, type, amount, frequency, notes } = await req.json();
    if (!name || !type || !amount) {
      return NextResponse.json({ error: 'الاسم والنوع والمبلغ مطلوبة' }, { status: 400 });
    }
    const result = await db.insert(additionalIncome).values({
      userId,
      name,
      type,
      amount: Number(amount),
      frequency: frequency ?? 'monthly',
      notes: notes ?? null,
    }).returning().get();
    return NextResponse.json(enrichItem(result), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الإضافة', detail: String(e) }, { status: 500 });
  }
}

export async function PUT(req: any) {
  const userId = await getUserId();
  try {
    const { id, name, type, amount, frequency, notes, isActive } = await req.json();
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });
    const result = await db.update(additionalIncome).set({
      name, type,
      amount: Number(amount),
      frequency: frequency ?? 'monthly',
      notes: notes ?? null,
      isActive: Boolean(isActive !== false),
    }).where(and(eq(additionalIncome.id, Number(id)), eq(additionalIncome.userId, userId))).returning().get();
    return NextResponse.json(enrichItem(result));
  } catch (e) {
    return NextResponse.json({ error: 'فشل التعديل' }, { status: 500 });
  }
}

export async function DELETE(req: any) {
  const userId = await getUserId();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });
    await db.delete(additionalIncome).where(and(eq(additionalIncome.id, Number(id)), eq(additionalIncome.userId, userId))).run();
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الحذف' }, { status: 500 });
  }
}

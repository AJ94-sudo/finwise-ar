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

import { debts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// صيغة PMT لحساب القسط الشهري
function calcPMT(principal: number, annualRate: number, termMonths: number): number {
  if (annualRate === 0) return principal / termMonths;
  const r = annualRate / 100 / 12;
  const n = termMonths;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

// حساب تاريخ الانتهاء التلقائي
function calcEndDate(startDate: string, termMonths: number): string {
  const d = new Date(startDate);
  d.setMonth(d.getMonth() + termMonths);
  return d.toISOString().slice(0, 10);
}

// نسبة استخدام البطاقة %
function creditUtilization(balance: number, limit: number): number {
  if (!limit || limit === 0) return 0;
  return Math.round((balance / limit) * 100);
}

export async function GET(req: any) {
  const userId = await getUserId();
  try {
    const rows = await db.select().from(debts).where(eq(debts.userId, userId)).all();
    const data = rows.map(d => ({
      ...d,
      endDate: d.startDate && d.termMonths
        ? calcEndDate(d.startDate, d.termMonths)
        : null,
      utilization: d.type === 'credit'
        ? creditUtilization(d.currentBalance ?? 0, d.creditLimit ?? 0)
        : null,
      highUtilization: d.type === 'credit' && d.currentBalance && d.creditLimit
        ? d.currentBalance / d.creditLimit > 0.7
        : false,
    }));
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: 'فشل جلب البيانات' }, { status: 500 });
  }
}

export async function POST(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { name, type, principal, interestRate, termMonths, startDate, creditLimit, currentBalance, dueDay } = body;
    if (!name || !type) {
      return NextResponse.json({ error: 'الاسم والنوع مطلوبان' }, { status: 400 });
    }

    let monthlyPayment = body.monthlyPayment ? Number(body.monthlyPayment) : null;
    if (type === 'loan' && principal && interestRate !== undefined && termMonths) {
      monthlyPayment = Math.round(calcPMT(Number(principal), Number(interestRate), Number(termMonths)) * 100) / 100;
    }

    const result = await db.insert(debts).values({
      userId,
      name, type,
      principal: principal ? Number(principal) : null,
      monthlyPayment,
      interestRate: interestRate ? Number(interestRate) : 0,
      startDate: startDate || null,
      termMonths: termMonths ? Number(termMonths) : null,
      remainingMonths: termMonths ? Number(termMonths) : null,
      creditLimit: creditLimit ? Number(creditLimit) : null,
      currentBalance: currentBalance ? Number(currentBalance) : 0,
      dueDay: dueDay ? Number(dueDay) : null,
    }).returning().get();

    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الإضافة' }, { status: 500 });
  }
}

export async function PUT(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });

    // إعادة حساب القسط إذا تغيرت المعطيات
    if (fields.type === 'loan' && fields.principal && fields.interestRate !== undefined && fields.termMonths) {
      fields.monthlyPayment = Math.round(
        calcPMT(Number(fields.principal), Number(fields.interestRate), Number(fields.termMonths)) * 100
      ) / 100;
    }

    const result = await db.update(debts)
      .set(fields)
      .where(and(eq(debts.id, Number(id)), eq(debts.userId, userId)))
      .returning().get();
    return NextResponse.json(result);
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
    await db.delete(debts).where(and(eq(debts.id, Number(id)), eq(debts.userId, userId))).run();
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الحذف' }, { status: 500 });
  }
}

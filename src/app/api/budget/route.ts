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

import { budgetAllocations, incomeSources, additionalIncome, debts, projectsFunds } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

function computeEffectiveSalary(src: typeof incomeSources.$inferSelect): number {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  if (src.bonusMonth && src.bonusMonth === currentMonth && src.bonusPct) {
    return src.baseSalary * (1 + src.bonusPct / 100);
  }
  return src.baseSalary;
}

export async function GET(req: any) {
  const userId = await getUserId();
  try {
    const { searchParams } = new URL(req.url);
    const now = new Date();
    const month = Number(searchParams.get('month') || now.getMonth() + 1);
    const year = Number(searchParams.get('year') || now.getFullYear());

    // Fix Data Leakage: Add `where(eq(table.userId, userId))` to all queries
    const [allIncome, allAdditionalIncome, allDebts, allFunds, allocations] = await Promise.all([
      db.select().from(incomeSources).where(eq(incomeSources.userId, userId)).all(),
      db.select().from(additionalIncome).where(eq(additionalIncome.userId, userId)).all(),
      db.select().from(debts).where(eq(debts.userId, userId)).all(),
      db.select().from(projectsFunds).where(eq(projectsFunds.userId, userId)).all(),
      db.select().from(budgetAllocations)
        .where(and(eq(budgetAllocations.userId, userId), eq(budgetAllocations.month, month), eq(budgetAllocations.year, year)))
        .all(),
    ]);

    // Calculate total income (Basic + Additional)
    const baseIncomeSum = allIncome
      .filter(s => s.isActive !== false)
      .reduce((sum, s) => sum + computeEffectiveSalary(s), 0);
      
    const additionalIncomeSum = allAdditionalIncome
      .filter(a => a.isActive !== false)
      .reduce((sum, a) => sum + (a.frequency === 'annual' ? (a.amount / 12) : a.amount), 0);
      
    const totalIncome = baseIncomeSum + additionalIncomeSum;

    // Debt payments
    const totalDebtPayments = allDebts
      .filter(d => d.type === 'loan' && d.monthlyPayment)
      .reduce((sum, d) => sum + (d.monthlyPayment ?? 0), 0);

    // Fund contributions
    const totalFundContribs = allFunds
      .reduce((sum, f) => sum + (f.monthlyContrib ?? 0), 0);

    // Budget Allocations
    const totalAllocated = allocations.reduce((sum, a) => sum + a.allocated, 0);
    const totalSpent = allocations.reduce((sum, a) => sum + a.spent, 0);

    // Net available
    const netAvailable = totalIncome - totalDebtPayments - totalFundContribs;
    const remaining = netAvailable - totalAllocated;

    // Net Worth Calculation
    const totalAssets = allFunds.reduce((sum, f) => sum + (f.currentAmount ?? 0), 0);
    
    const totalLiabilities = allDebts
      .filter(d => d.type === 'loan')
      .reduce((sum, d) => {
        if (!d.principal || !d.termMonths || !d.remainingMonths) return sum;
        const paidMonths = d.termMonths - d.remainingMonths;
        if (!d.monthlyPayment || !d.interestRate) return sum + d.principal;
        const r = d.interestRate / 100 / 12;
        const n = d.termMonths;
        const outstanding = r === 0
          ? Math.max(0, d.principal - (paidMonths * d.monthlyPayment))
          : Math.max(0, d.monthlyPayment * (1 - Math.pow(1 + r, -(n - paidMonths))) / r);
        return sum + outstanding;
      }, 0)
      + allDebts.filter(d => d.type === 'credit').reduce((sum, d) => sum + (d.currentBalance ?? 0), 0);

    return NextResponse.json({
      month, year,
      totalIncome,
      totalDebtPayments,
      totalFundContribs,
      netAvailable,
      totalAllocated,
      totalSpent,
      remaining,
      netWorth: totalAssets - totalLiabilities,
      totalAssets,
      totalLiabilities,
      allocations,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'فشل جلب البيانات' }, { status: 500 });
  }
}

export async function POST(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { month, year, category, categoryType, allocated, spent } = body;
    if (!month || !year || !category) {
      return NextResponse.json({ error: 'الشهر والسنة والفئة مطلوبة' }, { status: 400 });
    }
    const result = await db.insert(budgetAllocations).values({
      userId,
      month: Number(month), year: Number(year),
      category, categoryType: categoryType || 'expense',
      allocated: Number(allocated) || 0,
      spent: Number(spent) || 0,
    }).returning();
    return NextResponse.json(result[0], { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الإضافة' }, { status: 500 });
  }
}

export async function PUT(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { id, category, categoryType, allocated, spent } = body;
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });
    const result = await db.update(budgetAllocations)
      .set({ category, categoryType, allocated: Number(allocated), spent: Number(spent) })
      .where(and(eq(budgetAllocations.id, Number(id)), eq(budgetAllocations.userId, userId)))
      .returning();
    return NextResponse.json(result[0]);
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
    await db.delete(budgetAllocations).where(and(eq(budgetAllocations.id, Number(id)), eq(budgetAllocations.userId, userId))).run();
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الحذف' }, { status: 500 });
  }
}

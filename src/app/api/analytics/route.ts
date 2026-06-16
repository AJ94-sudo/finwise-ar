import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { incomeSources, additionalIncome, debts, projectsFunds, budgetAllocations } from '@/db/schema';
import { eq } from 'drizzle-orm';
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

// ─── Constants ────────────────────────────────────────────────────────────────
const TRANSPORT = 700;
const GOSI_RATE = 0.0975;

function computeNetSalary(src: typeof incomeSources.$inferSelect): number {
  const base = src.baseSalary || 0;
  const deduction = Math.round(base * GOSI_RATE * 100) / 100;
  const allowances = src.allowances || 0;
  return base - deduction + allowances + TRANSPORT;
}

// ─── Debt Snowball Simulator ──────────────────────────────────────────────────
function simulateSnowball(
  loanDebts: Array<{ name: string; balance: number; payment: number; rate: number }>,
  extraPayment: number
) {
  if (!loanDebts.length) return { order: [], totalInterest: 0, months: 0 };

  // Sort by balance ascending (Snowball method)
  const sorted = [...loanDebts].sort((a, b) => a.balance - b.balance);
  let balances = sorted.map(d => ({ ...d, remaining: d.balance, totalInterest: 0, paidOff: false, monthsPaidOff: 0 }));
  let totalInterest = 0;
  let month = 0;
  let extra = extraPayment;

  while (balances.some(b => b.remaining > 0) && month < 600) {
    month++;
    let currentExtra = extra;

    // Apply interest and payments
    for (const b of balances) {
      if (b.remaining <= 0) continue;
      const monthlyInterest = (b.rate / 100 / 12) * b.remaining;
      b.remaining += monthlyInterest;
      b.totalInterest += monthlyInterest;
      totalInterest += monthlyInterest;

      const payment = Math.min(b.payment, b.remaining);
      b.remaining -= payment;
    }

    // Apply extra to smallest remaining
    for (const b of balances) {
      if (b.remaining <= 0) { b.paidOff = true; continue; }
      const extra2 = Math.min(currentExtra, b.remaining);
      b.remaining -= extra2;
      currentExtra -= extra2;
      if (b.remaining <= 0) {
        b.paidOff = true;
        b.monthsPaidOff = month;
        // Roll payment into extra for next
        extra += b.payment;
      }
      if (currentExtra <= 0) break;
    }

    if (balances.every(b => b.remaining <= 0)) break;
  }

  return {
    order: balances.map((b, i) => ({
      name: b.name,
      originalBalance: sorted[i].balance,
      monthlyPayment: sorted[i].payment,
      totalInterest: Math.round(b.totalInterest),
      monthsPaidOff: b.monthsPaidOff || month,
    })),
    totalInterest: Math.round(totalInterest),
    months: month,
  };
}

// ─── Avalanche (highest interest first) ──────────────────────────────────────
function simulateAvalanche(
  loanDebts: Array<{ name: string; balance: number; payment: number; rate: number }>,
  extraPayment: number
) {
  if (!loanDebts.length) return { totalInterest: 0, months: 0 };
  const sorted = [...loanDebts].sort((a, b) => b.rate - a.rate);
  let balances = sorted.map(d => ({ ...d, remaining: d.balance }));
  let totalInterest = 0;
  let month = 0;
  let extra = extraPayment;

  while (balances.some(b => b.remaining > 0) && month < 600) {
    month++;
    let currentExtra = extra;
    for (const b of balances) {
      if (b.remaining <= 0) continue;
      const interest = (b.rate / 100 / 12) * b.remaining;
      b.remaining += interest;
      totalInterest += interest;
      b.remaining -= Math.min(b.payment, b.remaining);
    }
    for (const b of balances) {
      if (b.remaining <= 0) continue;
      const ex = Math.min(currentExtra, b.remaining);
      b.remaining -= ex; currentExtra -= ex;
      if (b.remaining <= 0) extra += b.payment;
      if (currentExtra <= 0) break;
    }
    if (balances.every(b => b.remaining <= 0)) break;
  }
  return { totalInterest: Math.round(totalInterest), months: month };
}

// ─── 10-Year Wealth Projection ────────────────────────────────────────────────
function project10Years(monthlySavings: number, currentNetWorth: number, annualReturn = 0.07) {
  const monthlyReturn = annualReturn / 12;
  let wealth = currentNetWorth;
  const projection: Array<{ year: number; wealth: number; contributions: number }> = [];
  let totalContrib = 0;

  for (let y = 1; y <= 10; y++) {
    for (let m = 0; m < 12; m++) {
      wealth = wealth * (1 + monthlyReturn) + monthlySavings;
      totalContrib += monthlySavings;
    }
    projection.push({ year: new Date().getFullYear() + y, wealth: Math.round(wealth), contributions: Math.round(totalContrib) });
  }
  return projection;
}

// ─── GET /api/analytics ───────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const userId = await getUserId();
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [allIncome, allAdditional, allDebts, allFunds, allocations] = await Promise.all([
      db.select().from(incomeSources).where(eq(incomeSources.userId, userId)).all(),
      db.select().from(additionalIncome).where(eq(additionalIncome.userId, userId)).all(),
      db.select().from(debts).where(eq(debts.userId, userId)).all(),
      db.select().from(projectsFunds).where(eq(projectsFunds.userId, userId)).all(),
      db.select().from(budgetAllocations).where(eq(budgetAllocations.userId, userId)).all(),
    ]);

    // ── Income ────────────────────────────────────────────────────────────────
    const activeIncome = allIncome.filter(s => s.isActive);
    const totalNet = activeIncome.reduce((sum, s) => sum + computeNetSalary(s), 0);
    const totalBase = activeIncome.reduce((sum, s) => sum + (s.baseSalary || 0), 0);
    const addMonthly = allAdditional
      .filter(a => a.isActive)
      .reduce((sum, a) => sum + (a.frequency === 'monthly' ? a.amount : a.amount / 12), 0);
    const totalIncome = totalNet + addMonthly;

    // ── Debts ─────────────────────────────────────────────────────────────────
    const loans = allDebts.filter(d => d.type === 'loan');
    const credits = allDebts.filter(d => d.type === 'credit');
    const totalMonthlyPayments = loans.reduce((sum, d) => sum + (d.monthlyPayment ?? 0), 0);
    const totalPrincipal = loans.reduce((sum, d) => sum + (d.principal ?? 0), 0);
    const creditBalance = credits.reduce((sum, d) => sum + (d.currentBalance ?? 0), 0);
    const totalLiabilities = totalPrincipal + creditBalance;

    // ── Projects/Funds ────────────────────────────────────────────────────────
    const totalFundContribs = allFunds.reduce((sum, f) => sum + (f.monthlyContrib ?? 0), 0);
    const totalAssets = allFunds.reduce((sum, f) => sum + (f.currentAmount ?? 0), 0);
    const netWorth = totalAssets - totalLiabilities;

    // ── Budget ────────────────────────────────────────────────────────────────
    const thisMonthBudget = allocations.filter(a => a.month === month && a.year === year);
    const totalAllocated = thisMonthBudget.reduce((sum, a) => sum + a.allocated, 0);
    const totalSpent = thisMonthBudget.reduce((sum, a) => sum + a.spent, 0);

    // ── Net available ─────────────────────────────────────────────────────────
    const netAvailable = totalIncome - totalMonthlyPayments - totalFundContribs;
    const monthlySavings = netAvailable * 0.2;
    const monthlyExpenses = totalIncome - monthlySavings - totalMonthlyPayments - totalFundContribs;
    const savingsRate = totalIncome > 0 ? (monthlySavings / totalIncome) * 100 : 0;
    const debtRatio = totalIncome > 0 ? (totalMonthlyPayments / totalIncome) * 100 : 0;

    // ── Health Score (0–100) ──────────────────────────────────────────────────
    const debtScore = debtRatio < 15 ? 25 : debtRatio < 30 ? 15 : debtRatio < 50 ? 5 : 0;
    const savingsScore = savingsRate > 20 ? 25 : savingsRate > 10 ? 17 : savingsRate > 5 ? 8 : 0;
    const emergencyMonths = totalIncome > 0 ? totalAssets / totalIncome : 0;
    const emergencyScore = emergencyMonths > 6 ? 25 : emergencyMonths > 3 ? 17 : emergencyMonths > 1 ? 8 : 0;
    const avgGoalProgress = allFunds.length > 0
      ? allFunds.reduce((sum, f) => sum + (f.targetAmount > 0 ? (f.currentAmount ?? 0) / f.targetAmount : 0), 0) / allFunds.length * 100
      : 0;
    const goalScore = avgGoalProgress > 50 ? 25 : avgGoalProgress > 25 ? 17 : avgGoalProgress > 5 ? 8 : 0;
    const healthScore = debtScore + savingsScore + emergencyScore + goalScore;

    // ── Debt Snowball ─────────────────────────────────────────────────────────
    const loanDebts = loans.map(d => ({
      name: d.name,
      balance: d.principal ?? 0,
      payment: d.monthlyPayment ?? 0,
      rate: d.interestRate ?? 0,
    })).filter(d => d.balance > 0 && d.payment > 0);

    const extraPayment = Math.max(0, netAvailable * 0.1); // 10% of net as extra
    const snowball = simulateSnowball(loanDebts, extraPayment);
    const avalanche = simulateAvalanche(loanDebts, extraPayment);
    const snowballSaving = Math.max(0, snowball.totalInterest - avalanche.totalInterest);

    const debtFreeDate = snowball.months > 0
      ? new Date(Date.now() + snowball.months * 30 * 24 * 60 * 60 * 1000)
          .toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })
      : null;

    // ── 10-Year Projection ────────────────────────────────────────────────────
    const projection = project10Years(monthlySavings, netWorth > 0 ? netWorth : 0);

    // ── FIRE Calculator ───────────────────────────────────────────────────────
    const annualExpenses = monthlyExpenses * 12;
    const fireTarget = annualExpenses * 25; // 4% rule
    const yearsToFire = monthlySavings > 0 && fireTarget > netWorth
      ? Math.log(1 + ((fireTarget - netWorth) * 0.07 / 12) / monthlySavings) / Math.log(1.07 / 12 + 1) / 12
      : 0;
    const fireYear = yearsToFire > 0 ? new Date().getFullYear() + Math.ceil(yearsToFire) : null;

    // ── Goals Timeline ────────────────────────────────────────────────────────
    const goalsTimeline = allFunds.map(f => {
      const remaining = Math.max(0, (f.targetAmount || 0) - (f.currentAmount || 0));
      const monthly = f.monthlyContrib || 0;
      const months = monthly > 0 ? Math.ceil(remaining / monthly) : null;
      const completionDate = months
        ? new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000)
            .toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })
        : null;
      return {
        id: f.id, name: f.name,
        target: f.targetAmount, current: f.currentAmount || 0,
        progress: f.targetAmount > 0 ? Math.min(100, Math.round((f.currentAmount || 0) / f.targetAmount * 100)) : 0,
        monthsLeft: months, completionDate, color: f.color || '#6366f1',
        owner: f.owner,
      };
    });

    // ── Smart Alerts ──────────────────────────────────────────────────────────
    const alerts: Array<{ type: string; icon: string; title: string; body: string }> = [];

    if (debtRatio > 40)
      alerts.push({ type: 'danger', icon: '⚠️', title: 'نسبة ديون مرتفعة', body: `أقساطك الشهرية تمثل ${debtRatio.toFixed(0)}% من دخلك — الحد الآمن 30%` });
    else if (debtRatio > 30)
      alerts.push({ type: 'warning', icon: '🔶', title: 'تنبيه الديون', body: `نسبة الأقساط ${debtRatio.toFixed(0)}% من الدخل — يُنصح بعدم تجاوز 30%` });

    if (savingsRate < 10 && totalIncome > 0)
      alerts.push({ type: 'warning', icon: '💡', title: 'معدل ادخار منخفض', body: `تدّخر ${savingsRate.toFixed(1)}% من دخلك — الهدف 20% لتحقيق الأمان المالي` });

    const nearGoal = allFunds.find(f => f.targetAmount > 0 && (f.currentAmount || 0) / f.targetAmount > 0.85 && (f.currentAmount || 0) / f.targetAmount < 1);
    if (nearGoal)
      alerts.push({ type: 'success', icon: '🎯', title: `اقتربت من هدف "${nearGoal.name}"`, body: `وصلت لـ ${Math.round((nearGoal.currentAmount || 0) / nearGoal.targetAmount * 100)}% — تابع الادخار!` });

    if (emergencyMonths < 3 && totalIncome > 0)
      alerts.push({ type: 'info', icon: '🛡️', title: 'صندوق الطوارئ', body: `رصيدك الحالي يكفي ${emergencyMonths.toFixed(1)} شهر فقط — الهدف 3–6 أشهر` });

    if (thisMonthBudget.some(a => a.spent > a.allocated))
      alerts.push({ type: 'danger', icon: '📊', title: 'تجاوز الميزانية', body: 'إحدى فئات ميزانيتك تجاوزت التخصيص هذا الشهر' });

    // ── Budget trend (last 6 months) ──────────────────────────────────────────
    const budgetTrend: Array<{ month: string; allocated: number; spent: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, month - 1 - i, 1);
      const m = d.getMonth() + 1; const y = d.getFullYear();
      const rows = allocations.filter(a => a.month === m && a.year === y);
      const MONTHS_AR = ['','يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
      budgetTrend.push({
        month: MONTHS_AR[m],
        allocated: rows.reduce((s, r) => s + r.allocated, 0),
        spent: rows.reduce((s, r) => s + r.spent, 0),
      });
    }

    return NextResponse.json({
      // Health
      healthScore: {
        total: healthScore,
        grade: healthScore >= 80 ? 'ممتاز' : healthScore >= 60 ? 'جيد' : healthScore >= 40 ? 'متوسط' : 'يحتاج تحسين',
        color: healthScore >= 80 ? '#34d399' : healthScore >= 60 ? '#6366f1' : healthScore >= 40 ? '#fbbf24' : '#f43f5e',
        breakdown: {
          debtRatio:    { score: debtScore,    max: 25, label: 'نسبة الديون',      value: `${debtRatio.toFixed(1)}%` },
          savingsRate:  { score: savingsScore,  max: 25, label: 'معدل الادخار',    value: `${savingsRate.toFixed(1)}%` },
          emergency:    { score: emergencyScore,max: 25, label: 'صندوق الطوارئ',  value: `${emergencyMonths.toFixed(1)} شهر` },
          goals:        { score: goalScore,     max: 25, label: 'الأهداف المالية', value: `${avgGoalProgress.toFixed(0)}%` },
        },
      },
      // Overview
      overview: { totalIncome, totalNet, addMonthly, totalMonthlyPayments, totalFundContribs, netAvailable, savingsRate, debtRatio, netWorth, totalAssets, totalLiabilities, monthlySavings },
      // Debts
      debts: {
        snowball: { ...snowball, extraPayment },
        avalanche,
        snowballSaving,
        debtFreeDate,
        totalLiabilities, totalMonthlyPayments,
        loans: loanDebts,
      },
      // Projections
      projection10yr: projection,
      fire: { annualExpenses: Math.round(annualExpenses), fireTarget: Math.round(fireTarget), netWorth, yearsToFire: Math.ceil(yearsToFire), fireYear, monthlySavings: Math.round(monthlySavings) },
      // Goals
      goalsTimeline,
      // Alerts
      alerts,
      // Trend
      budgetTrend,
    });
  } catch (e) {
    console.error('[analytics]', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

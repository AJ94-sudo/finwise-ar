'use client';

import { useState, useMemo } from 'react';
import { ArrowRight, TrendingDown, Zap, ShieldAlert, BadgeInfo } from 'lucide-react';
import Link from 'next/link';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

type DebtData = {
  id: number;
  name: string;
  currentBalance: number;
  monthlyPayment: number;
  interestRate: number;
};

export function DebtStrategyClient({ initialDebts }: { initialDebts: DebtData[] }) {
  const [extraPayment, setExtraPayment] = useState<number>(500);

  // Simulation logic
  const simulatePayoff = (method: 'snowball' | 'avalanche') => {
    let debts = initialDebts.map(d => ({ ...d }));
    let monthCount = 0;
    let totalInterestPaid = 0;
    const chartData: { month: string; totalBalance: number }[] = [];

    let totalBalance = debts.reduce((sum, d) => sum + d.currentBalance, 0);
    chartData.push({ month: 'الآن', totalBalance });

    while (debts.some(d => d.currentBalance > 0) && monthCount < 360) {
      monthCount++;
      let extraCash = extraPayment;

      // Add monthly interest and pay minimums
      for (let i = 0; i < debts.length; i++) {
        if (debts[i].currentBalance <= 0) continue;

        // Interest
        const monthlyInterest = debts[i].currentBalance * (debts[i].interestRate / 100 / 12);
        totalInterestPaid += monthlyInterest;
        debts[i].currentBalance += monthlyInterest;

        // Min payment
        const payment = Math.min(debts[i].currentBalance, debts[i].monthlyPayment);
        debts[i].currentBalance -= payment;

        // If debt is paid off, its min payment rolls over to extra cash
        if (debts[i].currentBalance <= 0) {
          extraCash += (debts[i].monthlyPayment - payment);
        }
      }

      // Apply extra cash based on strategy
      debts.sort((a, b) => {
        if (a.currentBalance <= 0) return 1;
        if (b.currentBalance <= 0) return -1;
        if (method === 'snowball') return a.currentBalance - b.currentBalance; // Lowest balance first
        return b.interestRate - a.interestRate; // Highest interest first
      });

      for (let i = 0; i < debts.length; i++) {
        if (debts[i].currentBalance <= 0) continue;
        if (extraCash <= 0) break;

        const payment = Math.min(debts[i].currentBalance, extraCash);
        debts[i].currentBalance -= payment;
        extraCash -= payment;
      }

      totalBalance = debts.reduce((sum, d) => sum + d.currentBalance, 0);
      chartData.push({ month: `شهر ${monthCount}`, totalBalance: Math.max(0, totalBalance) });
    }

    return { monthCount, totalInterestPaid, chartData };
  };

  const snowball = useMemo(() => simulatePayoff('snowball'), [initialDebts, extraPayment]);
  const avalanche = useMemo(() => simulatePayoff('avalanche'), [initialDebts, extraPayment]);

  const recommended = avalanche.totalInterestPaid < snowball.totalInterestPaid ? 'avalanche' : 'snowball';

  if (initialDebts.length === 0) {
    return (
      <div className="page-wrap">
        <h1 className="text-2xl font-bold mb-8">مخطط سداد الديون</h1>
        <div className="card text-center text-muted">لا يوجد ديون مسجلة حالياً لبناء خطة سداد.</div>
      </div>
    );
  }

  return (
    <div className="page-wrap animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/debts" className="p-2 hover:bg-[var(--bg-hover)] rounded-full transition-colors text-[var(--text-muted)] hover:text-white">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            المخطط الذكي لسداد الديون <Zap className="text-[var(--warning)]" size={28} />
          </h1>
          <p className="text-[var(--text-muted)] mt-1">
            قارن بين طرق سداد الديون واكتشف أسرع طريق للحرية المالية.
          </p>
        </div>
      </div>

      {/* Inputs */}
      <div className="glass-card mb-8">
        <label className="block text-sm font-bold text-[var(--text-secondary)] mb-2">
          المبلغ الإضافي الشهري (فوق الأقساط الأساسية)
        </label>
        <div className="flex items-center gap-4">
          <input 
            type="number" 
            value={extraPayment} 
            onChange={(e) => setExtraPayment(Number(e.target.value) || 0)}
            className="w-full max-w-xs p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border)] focus:border-[var(--accent)] outline-none text-xl font-bold transition-all"
          />
          <span className="text-[var(--text-muted)]">ريال / شهر</span>
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-3 flex items-center gap-1">
          <BadgeInfo size={14} /> كلما زاد هذا المبلغ، كلما أصبحت خطة السداد أسرع.
        </p>
      </div>

      <div className="grid-2">
        {/* Snowball Card */}
        <div className={`card relative overflow-hidden ${recommended === 'snowball' ? 'border-[var(--accent)] shadow-accent' : ''}`}>
          {recommended === 'snowball' && (
            <div className="absolute top-0 right-0 bg-[var(--accent)] text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              موصى به لك
            </div>
          )}
          <h3 className="text-xl font-bold mb-2">طريقة كرة الثلج ❄️</h3>
          <p className="text-sm text-[var(--text-muted)] mb-6">سداد الديون الصغيرة أولاً لبناء الحافز والزخم.</p>
          
          <div className="grid-2 gap-4 mb-6">
            <div className="bg-[var(--bg-elevated)] p-4 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--text-muted)] mb-1">وقت السداد المتوقع</div>
              <div className="text-2xl font-black text-[var(--text-primary)]">{snowball.monthCount} <span className="text-sm font-normal">شهر</span></div>
            </div>
            <div className="bg-[var(--bg-elevated)] p-4 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--text-muted)] mb-1">الفوائد الإجمالية</div>
              <div className="text-2xl font-black text-[var(--negative)]">{snowball.totalInterestPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-sm font-normal">ر.س</span></div>
            </div>
          </div>
        </div>

        {/* Avalanche Card */}
        <div className={`card relative overflow-hidden ${recommended === 'avalanche' ? 'border-[var(--accent)] shadow-accent' : ''}`}>
          {recommended === 'avalanche' && (
            <div className="absolute top-0 right-0 bg-[var(--accent)] text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              توفير أكبر للفوائد
            </div>
          )}
          <h3 className="text-xl font-bold mb-2">طريقة الانهيار الجليدي 🏔️</h3>
          <p className="text-sm text-[var(--text-muted)] mb-6">سداد الديون ذات الفائدة الأعلى أولاً لتوفير المال.</p>
          
          <div className="grid-2 gap-4 mb-6">
            <div className="bg-[var(--bg-elevated)] p-4 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--text-muted)] mb-1">وقت السداد المتوقع</div>
              <div className="text-2xl font-black text-[var(--text-primary)]">{avalanche.monthCount} <span className="text-sm font-normal">شهر</span></div>
            </div>
            <div className="bg-[var(--bg-elevated)] p-4 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--text-muted)] mb-1">الفوائد الإجمالية</div>
              <div className="text-2xl font-black text-[var(--negative)]">{avalanche.totalInterestPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-sm font-normal">ر.س</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card mt-8">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <TrendingDown size={20} className="text-[var(--accent)]" /> مسار انخفاض الديون (محاكاة)
        </h3>
        <div className="h-80 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={recommended === 'snowball' ? snowball.chartData : avalanche.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--negative)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--negative)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '12px', color: 'var(--text-primary)' }}
                itemStyle={{ color: 'var(--negative)', fontWeight: 'bold' }}
                formatter={(val: any) => [Number(val).toLocaleString() + ' ر.س', 'الرصيد المتبقي']}
                labelStyle={{ color: 'var(--text-muted)', marginBottom: '8px' }}
              />
              <Area type="monotone" dataKey="totalBalance" stroke="var(--negative)" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

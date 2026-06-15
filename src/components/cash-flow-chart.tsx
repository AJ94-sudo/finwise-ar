'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOCK_MONTHS = [
  { month: 'يناير',   income: 18000, expenses: 12000, net: 6000 },
  { month: 'فبراير',  income: 18000, expenses: 11500, net: 6500 },
  { month: 'مارس',    income: 20160, expenses: 12800, net: 7360 }, // مع العلاوة 12%
  { month: 'أبريل',   income: 18000, expenses: 11200, net: 6800 },
  { month: 'مايو',    income: 18000, expenses: 13200, net: 4800 },
  { month: 'يونيو',   income: 18000, expenses: 10500, net: 7500 },
];

export function CashFlowChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={MOCK_MONTHS} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#f43f5e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
        <Tooltip
          contentStyle={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: '12px', color: 'var(--text-primary)', fontSize: '13px',
          }}
          formatter={(value: number, name: string) => [
            `${value.toLocaleString('en-US')} ر.س`,
            name === 'income' ? 'الدخل' : name === 'expenses' ? 'المصروفات' : 'الصافي',
          ]}
        />
        <Area type="monotone" dataKey="income"   stroke="#6366f1" fill="url(#incomeGrad)"  strokeWidth={2} />
        <Area type="monotone" dataKey="expenses" stroke="#f43f5e" fill="url(#expenseGrad)" strokeWidth={2} />
        <Area type="monotone" dataKey="net"      stroke="#10b981" fill="url(#netGrad)"     strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

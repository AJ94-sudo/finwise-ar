'use client';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { TrendingUp, Flame, Target, Shield, BarChart3, Calendar } from 'lucide-react';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';
const COLORS_CHART = ['#6366f1', '#34d399', '#fbbf24', '#f43f5e', '#a78bfa', '#60a5fa'];

// ── Custom Tooltip ─────────────────────────────────────────────────────────────
function ChartTip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.625rem 0.875rem', fontSize: '0.78rem' }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 700 }}>{p.name}: {SAR(p.value)}</div>
      ))}
    </div>
  );
}

// ── Ring Chart ─────────────────────────────────────────────────────────────────
function FireRing({ pct, color }: { pct: number; color: string }) {
  const r = 52; const circ = 2 * Math.PI * r;
  const dash = Math.min(1, pct / 100) * circ;
  return (
    <svg width={120} height={120} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={60} cy={60} r={r} fill="none" stroke="#27272a" strokeWidth={10} />
      <circle cx={60} cy={60} r={r} fill="none" stroke={color} strokeWidth={10}
        strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease' }} />
    </svg>
  );
}

// ── Section Card ───────────────────────────────────────────────────────────────
function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
        {icon}
        <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{title}</h2>
      </div>
      <div style={{ padding: '1.25rem' }}>{children}</div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics').then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="page-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <div style={{ textAlign: 'center', color: '#52525b' }}>
        <BarChart3 size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
        <div>جارٍ تحليل البيانات...</div>
      </div>
    </div>
  );

  if (!data) return null;

  const health = data.healthScore as { total: number; grade: string; color: string; breakdown: Record<string, { score: number; max: number; label: string; value: string }> };
  const overview = data.overview as { totalIncome: number; netWorth: number; savingsRate: number; debtRatio: number; monthlySavings: number; totalMonthlyPayments: number; netAvailable: number };
  const debtsData = data.debts as { snowball: { order: { name: string; originalBalance: number; monthlyPayment: number; totalInterest: number; monthsPaidOff: number }[]; totalInterest: number; months: number }; avalanche: { totalInterest: number; months: number }; snowballSaving: number; debtFreeDate: string | null; totalLiabilities: number; totalMonthlyPayments: number };
  const proj = data.projection10yr as { year: number; wealth: number; contributions: number }[];
  const fire = data.fire as { annualExpenses: number; fireTarget: number; netWorth: number; yearsToFire: number; fireYear: number | null; monthlySavings: number };
  const goals = data.goalsTimeline as { id: number; name: string; target: number; current: number; progress: number; monthsLeft: number | null; completionDate: string | null; color: string; owner: string | null }[];
  const budgetTrend = data.budgetTrend as { month: string; allocated: number; spent: number }[];

  const fireProgress = fire.fireTarget > 0 ? Math.min(100, Math.round((fire.netWorth / fire.fireTarget) * 100)) : 0;
  const r = (size: number) => ((size - 16) / 2);

  return (
    <div className="page-wrap space-y-6">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>التحليلات والتقارير</h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>نظرة شاملة على صحتك المالية ومستقبلك</p>
        </div>
      </div>

      {/* Top KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', width: '100%' }}>
        {[
          { label: 'الدخل الشهري الصافي', value: SAR(overview.totalIncome), color: '#6366f1', sub: 'إجمالي المصادر' },
          { label: 'صافي الثروة', value: SAR(overview.netWorth), color: overview.netWorth >= 0 ? '#34d399' : '#f43f5e', sub: 'أصول ناقص ديون' },
          { label: 'معدل الادخار', value: `${overview.savingsRate.toFixed(1)}%`, color: overview.savingsRate >= 20 ? '#34d399' : overview.savingsRate >= 10 ? '#fbbf24' : '#f43f5e', sub: 'من إجمالي الدخل' },
          { label: 'نسبة الديون', value: `${overview.debtRatio.toFixed(1)}%`, color: overview.debtRatio < 30 ? '#34d399' : overview.debtRatio < 40 ? '#fbbf24' : '#f43f5e', sub: 'أقساط / دخل' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.125rem 1.25rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, letterSpacing: '-0.03em', marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: '0.72rem', color: '#52525b' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Health Score + FIRE side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', width: '100%' }}>

        {/* Health Score */}
        <SectionCard title="درجة الصحة المالية" icon={<Shield size={16} style={{ color: health.color }} />}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <FireRing pct={health.total} color={health.color} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.75rem', fontWeight: 900, color: health.color }}>{health.total}</span>
                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>/ 100</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: health.color, marginBottom: '0.75rem' }}>{health.grade}</div>
              {Object.values(health.breakdown).map(b => (
                <div key={b.label} style={{ marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 3 }}>
                    <span>{b.label}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{b.score}/{b.max} — {b.value}</span>
                  </div>
                  <div style={{ height: 5, background: '#27272a', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(b.score / b.max) * 100}%`, background: health.color, borderRadius: 99, transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* FIRE Calculator */}
        <SectionCard title="حاسبة الاستقلال المالي (FIRE)" icon={<Flame size={16} style={{ color: '#f97316' }} />}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <FireRing pct={fireProgress} color="#f97316" />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.375rem', fontWeight: 900, color: '#f97316' }}>{fireProgress}%</span>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              {[
                { label: 'المصروف السنوي', value: SAR(fire.annualExpenses) },
                { label: 'هدف FIRE (25×)', value: SAR(fire.fireTarget) },
                { label: 'الأصول الحالية', value: SAR(fire.netWorth) },
                { label: 'الادخار الشهري', value: SAR(fire.monthlySavings) },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.4rem', borderBottom: '1px solid #272727', paddingBottom: '0.4rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{r.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{r.value}</span>
                </div>
              ))}
              {fire.fireYear && (
                <div style={{ marginTop: '0.5rem', padding: '0.5rem 0.75rem', background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)', borderRadius: 8, textAlign: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: '#f97316', fontWeight: 700 }}>🔥 الاستقلال المالي بعد {fire.yearsToFire} سنة ({fire.fireYear})</span>
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* 10-Year Wealth Projection */}
      <SectionCard title="توقعات الثروة لـ 10 سنوات" icon={<TrendingUp size={16} style={{ color: '#6366f1' }} />}>
        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={proj} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <defs>
                <linearGradient id="wealthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="contribGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="year" tick={{ fill: '#52525b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#52525b', fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="contributions" name="مدفوعاتك" stroke="#34d399" fill="url(#contribGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="wealth" name="الثروة المتوقعة" stroke="#6366f1" fill="url(#wealthGrad)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: '#6366f1', borderRadius: 99, display: 'inline-block' }} /> الثروة المتوقعة (بعائد 7%)</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 3, background: '#34d399', borderRadius: 99, display: 'inline-block' }} /> مجموع المدفوعات</span>
        </div>
      </SectionCard>

      {/* Budget Trend + Snowball side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', width: '100%' }}>

        {/* Budget Trend */}
        <SectionCard title="اتجاه الميزانية (6 أشهر)" icon={<BarChart3 size={16} style={{ color: '#60a5fa' }} />}>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetTrend} margin={{ top: 5, right: 5, bottom: 5, left: 5 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="month" tick={{ fill: '#52525b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#52525b', fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="allocated" name="المخصص" fill="#6366f1" radius={[4, 4, 0, 0]} opacity={0.8} />
                <Bar dataKey="spent" name="المنفق" fill="#f43f5e" radius={[4, 4, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Debt Snowball */}
        <SectionCard title="محرك كرة الثلج للديون ❄️" icon={<Target size={16} style={{ color: '#60a5fa' }} />}>
          {debtsData.snowball.order.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#52525b', padding: '2rem 0' }}>
              <span style={{ fontSize: '2rem' }}>🎉</span>
              <div style={{ marginTop: 8, fontSize: '0.875rem' }}>لا توجد قروض نشطة!</div>
            </div>
          ) : (
            <>
              {/* Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
                {[
                  { label: 'تاريخ الخلاص', value: debtsData.debtFreeDate || '—', color: '#34d399' },
                  { label: 'فوائد مدفوعة', value: SAR(debtsData.snowball.totalInterest), color: '#f43f5e' },
                  { label: 'توفير Avalanche', value: SAR(debtsData.snowballSaving), color: '#fbbf24' },
                ].map(s => (
                  <div key={s.label} style={{ background: '#161616', borderRadius: 8, padding: '0.5rem 0.625rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.62rem', color: '#52525b', marginBottom: 3 }}>{s.label}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              {/* Order */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                {debtsData.snowball.order.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.5rem 0.625rem', background: '#161616', borderRadius: 8 }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: COLORS_CHART[i % COLORS_CHART.length] + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 800, color: COLORS_CHART[i % COLORS_CHART.length], flexShrink: 0 }}>{i + 1}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#e4e4e7', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
                      <div style={{ fontSize: '0.68rem', color: '#52525b' }}>فائدة: {SAR(d.totalInterest)} • {d.monthsPaidOff} شهر</div>
                    </div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: COLORS_CHART[i % COLORS_CHART.length], flexShrink: 0 }}>{SAR(d.originalBalance)}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      {/* Goals Timeline */}
      {goals.length > 0 && (
        <SectionCard title="الجدول الزمني للأهداف" icon={<Calendar size={16} style={{ color: '#fbbf24' }} />}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {goals.map(g => (
              <div key={g.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: g.color, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#e4e4e7' }}>{g.name}</span>
                    {g.owner && <span style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem', borderRadius: 4, background: g.color + '22', color: g.color }}>{g.owner}</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.72rem' }}>
                    <span style={{ color: '#52525b' }}>{SAR(g.current)} / {SAR(g.target)}</span>
                    {g.completionDate && <span style={{ color: 'var(--text-muted)' }}>⏱ {g.completionDate}</span>}
                    <span style={{ fontWeight: 800, color: g.color }}>{g.progress}%</span>
                  </div>
                </div>
                <div style={{ height: 7, background: '#27272a', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${g.progress}%`, background: `linear-gradient(90deg, ${g.color}99, ${g.color})`, borderRadius: 99, transition: 'width 0.8s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, CreditCard,
  AlertCircle, ArrowUpRight, ArrowRight, BarChart3,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from 'recharts';
import { CashFlowChart } from '@/components/cash-flow-chart';
import { HealthScoreCard } from '@/components/health-score';
import { SmartAlerts } from '@/components/smart-alerts';
import Link from 'next/link';

// ─── Format helpers ───────────────────────────────────────────────────────────
const SAR  = (n: number | null | undefined) => ((n ?? 0).toLocaleString('en-US', { maximumFractionDigits: 0 })) + ' ر.س';
const PCT  = (n: number | null | undefined) => ((n ?? 0).toFixed(1)) + '%';

// ─── Types ────────────────────────────────────────────────────────────────────
interface BudgetSummary {
  totalIncome: number; totalDebtPayments: number; totalFundContribs: number;
  netAvailable: number; totalAllocated: number; remaining: number;
  netWorth: number; totalAssets: number; totalLiabilities: number;
  allocations: Array<{ category: string; allocated: number; spent: number; category_type: string }>;
}

// ─── Stat Card — SaaS style (icon + label | big value | delta + link) ─────────
function StatCard({
  label, value, icon: Icon, iconColor, iconBg,
  delta, href,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  delta?: { label: string; positive: boolean };
  href?: string;
}) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid #2a2a2a',
      borderRadius: 14,
      padding: '1.125rem 1.25rem',
      display: 'flex', flexDirection: 'column', gap: '0.75rem',
      transition: 'border-color 0.12s',
      cursor: href ? 'pointer' : 'default',
    }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'}
    >
      {/* Top row: icon + label */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '0.72rem', fontWeight: 600,
          color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em',
        }}>
          {label}
        </span>
        <div style={{
          width: 34, height: 34, borderRadius: 9,
          background: iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={16} style={{ color: iconColor }} />
        </div>
      </div>

      {/* Value — large white */}
      <div style={{
        fontSize: 'clamp(1.25rem, 2vw, 1.55rem)',
        fontWeight: 700,
        color: 'var(--text-primary)',
        letterSpacing: '-0.03em',
        lineHeight: 1,
      }}>
        {value}
      </div>

      {/* Footer: delta badge + link */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {delta ? (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            fontSize: '0.72rem', fontWeight: 600,
            color: delta.positive ? '#34d399' : '#f43f5e',
            background: delta.positive ? 'rgba(52,211,153,0.1)' : 'rgba(244,63,94,0.1)',
            padding: '0.18rem 0.5rem', borderRadius: 5,
          }}>
            {delta.positive ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
            {delta.label}
          </span>
        ) : <span/>}
        {href && (
          <Link href={href} style={{
            fontSize: '0.72rem', color: '#a5b4fc', display: 'flex',
            alignItems: 'center', gap: 3, textDecoration: 'none',
            opacity: 0.8,
          }}>
            عرض التفاصيل <ArrowRight size={11}/>
          </Link>
        )}
      </div>
    </div>
  );
}

// ─── Budget bar row ───────────────────────────────────────────────────────────
function BudgetRow({ label, spent, allocated, color }: {
  label: string; spent: number; allocated: number; color: string;
}) {
  const pct = allocated > 0 ? Math.min(100, (spent / allocated) * 100) : 0;
  const over = spent > allocated;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      {/* Category dot */}
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }}/>
      {/* Label */}
      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', width: 100, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      {/* Bar */}
      <div style={{ flex: 1, height: 5, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: over ? '#f43f5e' : color, borderRadius: 99, transition: 'width 0.4s' }}/>
      </div>
      {/* Numbers */}
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', flexShrink: 0, width: 110, textAlign: 'end' }}>
        <span style={{ color: over ? '#f43f5e' : '#e4e4e7', fontWeight: 600 }}>
          {spent.toLocaleString('en-US')}
        </span>{' / '}{allocated.toLocaleString('en-US')} ر.س
      </span>
    </div>
  );
}

// ─── Donut chart (50/30/20) ───────────────────────────────────────────────────
const DONUT_COLORS = ['#34d399', '#6366f1', '#fbbf24'];
const DONUT_LABELS = ['أساسيات 50%', 'كماليات 30%', 'ادخار 20%'];

function BudgetDonut({ total }: { total: number }) {
  const data = [
    { name: 'أساسيات',  value: 50 },
    { name: 'كماليات',  value: 30 },
    { name: 'ادخار',    value: 20 },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const idx = data.findIndex(d => d.name === payload[0].name);
    const amount = total > 0 ? total * (payload[0].value / 100) : 0;
    return (
      <div style={{
        background: 'var(--bg-elevated)', border: '1px solid #333', borderRadius: 8,
        padding: '0.5rem 0.75rem', fontSize: '0.8rem', color: '#e4e4e7',
      }}>
        <div style={{ color: DONUT_COLORS[idx], fontWeight: 700 }}>{payload[0].name}</div>
        <div>{payload[0].value}% — {SAR(amount)}</div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Title */}
      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>توزيع الميزانية</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>قاعدة 50 / 30 / 20</div>
      </div>

      {/* Donut */}
      <div style={{ flex: 1, minHeight: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={DONUT_COLORS[i]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
        {data.map((d, i) => {
          const amount = total > 0 ? total * (d.value / 100) : 0;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: DONUT_COLORS[i], flexShrink: 0 }}/>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.name}</span>
              </div>
              <div style={{ textAlign: 'end' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{d.value}%</span>
                {total > 0 && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginRight: 4 }}> — {SAR(amount)}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
export default function DashboardPage() {
  const [data, setData] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/budget').then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const now = new Date();
  const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const monthLabel = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  // Loading spinner
  if (loading) {
    return (
      <div className="page-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            border: '2px solid #6366f1', borderTopColor: 'transparent',
            animation: 'spin 0.7s linear infinite', margin: '0 auto 10px',
          }}/>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>جارٍ التحميل...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const raw = data ?? {};
  const d = {
    totalIncome:       (raw as BudgetSummary).totalIncome       ?? 0,
    totalDebtPayments: (raw as BudgetSummary).totalDebtPayments ?? 0,
    totalFundContribs: (raw as BudgetSummary).totalFundContribs ?? 0,
    netAvailable:      (raw as BudgetSummary).netAvailable      ?? 0,
    totalAllocated:    (raw as BudgetSummary).totalAllocated    ?? 0,
    remaining:         (raw as BudgetSummary).remaining         ?? 0,
    netWorth:          (raw as BudgetSummary).netWorth          ?? 0,
    totalAssets:       (raw as BudgetSummary).totalAssets       ?? 0,
    totalLiabilities:  (raw as BudgetSummary).totalLiabilities  ?? 0,
    allocations:       Array.isArray((raw as BudgetSummary).allocations) ? (raw as BudgetSummary).allocations : [],
  };

  const isBalanced   = Math.abs(d.remaining) < 1;
  const debtRatio    = d.totalIncome > 0 ? (d.totalDebtPayments / d.totalIncome * 100) : 0;
  const BAR_COLORS   = ['#6366f1','#8b5cf6','#34d399','#fbbf24','#f43f5e','#60a5fa'];

  return (
    <div className="page-wrap space-y-6">

      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            لوحة التحكم
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
            {monthLabel}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => window.print()} className="btn btn-ghost btn-sm" style={{ gap: '0.5rem' }}>
            <BarChart3 size={14}/> تصدير التقرير
          </button>
          <Link href="/income" className="btn btn-primary btn-sm">
            <ArrowUpRight size={14}/> إضافة دخل
          </Link>
        </div>
      </div>

      {/* ── Smart Alerts ──────────────────────────────────────────────────── */}
      <SmartAlerts />

      {/* ── Health Score + Quick Links row ───────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', width: '100%' }}>
        <HealthScoreCard />
        {/* Quick Links */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid #2a2a2a', borderRadius: 14, padding: '1.25rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.875rem' }}>روابط سريعة</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.5rem' }}>
            {[
              { href: '/analytics', label: '📊 التحليلات', color: '#6366f1' },
              { href: '/debts', label: '❄️ كرة الثلج', color: '#60a5fa' },
              { href: '/projects', label: '🎯 الأهداف', color: '#fbbf24' },
              { href: '/budget', label: '💰 الميزانية', color: '#34d399' },
            ].map(l => (
              <Link key={l.href} href={l.href} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '0.625rem', borderRadius: 9,
                background: l.color + '10', border: `1px solid ${l.color}22`,
                color: l.color, fontSize: '0.8rem', fontWeight: 600,
                textDecoration: 'none', transition: 'background 0.15s',
              }}>{l.label}</Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Unbalanced Alert ─────────────────────────────────────────────── */}
      {!isBalanced && d.netAvailable > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.75rem 1rem',
          background: 'rgba(251,191,36,0.07)',
          border: '1px solid rgba(251,191,36,0.18)',
          borderRadius: 10,
        }}>
          <AlertCircle size={16} style={{ color: '#fbbf24', flexShrink: 0 }}/>
          <span style={{ fontSize: '0.85rem', color: '#d4d4d8' }}>
            <strong style={{ color: '#fbbf24' }}>الميزانية غير متوازنة — </strong>
            {d.remaining > 0 ? `${SAR(d.remaining)} غير موزَّع` : `تجاوزت بمقدار ${SAR(Math.abs(d.remaining))}`}
            <Link href="/budget" style={{ marginRight: 8, color: '#a5b4fc', fontWeight: 600, fontSize: '0.85rem' }}>
              وزّع الآن ←
            </Link>
          </span>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TOP SECTION — 2-Column Split:
          [Left: 2×2 stat cards] | [Right: Cashflow chart]
         ══════════════════════════════════════════════════════════════════ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.25rem',
        alignItems: 'stretch',
      }}>

        {/* ── Left: 2×2 Stat Cards ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gridTemplateRows: '1fr 1fr',
          gap: '1rem',
        }}>
          <StatCard
            label="صافي الثروة"
            value={SAR(d.netWorth)}
            icon={d.netWorth >= 0 ? TrendingUp : TrendingDown}
            iconColor={d.netWorth >= 0 ? '#34d399' : '#f43f5e'}
            iconBg={d.netWorth >= 0 ? 'rgba(52,211,153,0.12)' : 'rgba(244,63,94,0.12)'}
            delta={
              d.totalLiabilities > 0
                ? { label: `ديون ${SAR(d.totalLiabilities)}`, positive: false }
                : { label: 'لا توجد ديون', positive: true }
            }
            href="/debts"
          />
          <StatCard
            label="الدخل الشهري"
            value={SAR(d.totalIncome)}
            icon={ArrowUpRight}
            iconColor="#6366f1"
            iconBg="rgba(99,102,241,0.15)"
            delta={d.totalIncome > 0 ? { label: 'بعد التأمينات', positive: true } : undefined}
            href="/income"
          />
          <StatCard
            label="إجمالي الأقساط"
            value={SAR(d.totalDebtPayments)}
            icon={CreditCard}
            iconColor="#f43f5e"
            iconBg="rgba(244,63,94,0.12)"
            delta={
              debtRatio > 0
                ? { label: `${PCT(debtRatio)} من الدخل`, positive: debtRatio < 30 }
                : undefined
            }
            href="/debts"
          />
          <StatCard
            label="المتاح للميزانية"
            value={SAR(d.netAvailable)}
            icon={Wallet}
            iconColor="#60a5fa"
            iconBg="rgba(96,165,250,0.12)"
            delta={
              d.netAvailable > 0
                ? { label: `${PCT(d.netAvailable / (d.totalIncome || 1) * 100)} من الدخل`, positive: true }
                : undefined
            }
            href="/budget"
          />
        </div>

        {/* ── Right: Cashflow Line Chart ── */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid #2a2a2a',
          borderRadius: 14,
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>التدفق النقدي</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>آخر 6 أشهر</div>
          </div>
          {/* Chart legend */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
            {[
              { color: '#6366f1', label: 'دخل' },
              { color: '#f43f5e', label: 'مصروفات' },
              { color: '#34d399', label: 'صافي' },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }}/>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label}</span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1, minHeight: 200 }}>
            <CashFlowChart />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          BOTTOM SECTION — 3-Column:
          [2/3: Budget table] | [1/3: Donut chart]
         ══════════════════════════════════════════════════════════════════ */}
      <div className="grid-2-1" style={{
        gap: '1.25rem',
        alignItems: 'stretch',
      }}>

        {/* ── Left 2/3: Budget Allocations ── */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid #2a2a2a',
          borderRadius: 14,
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.125rem' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                الميزانية الصفرية
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{monthLabel}</div>
            </div>
            <Link href="/budget" className="btn btn-ghost btn-sm">
              عرض الكل <ArrowRight size={13}/>
            </Link>
          </div>

          {d.allocations.length > 0 ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', flex: 1 }}>
                {d.allocations.slice(0, 7).map((a, i) => (
                  <BudgetRow
                    key={i}
                    label={a.category}
                    spent={a.spent}
                    allocated={a.allocated}
                    color={BAR_COLORS[i % BAR_COLORS.length]}
                  />
                ))}
              </div>
              {/* Summary footer */}
              <div style={{
                marginTop: '1rem', paddingTop: '0.875rem',
                borderTop: '1px solid #2a2a2a',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>إجمالي المخصص</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                    {SAR(d.totalAllocated)}
                  </span>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700,
                    color: isBalanced ? '#34d399' : '#fbbf24',
                    background: isBalanced ? 'rgba(52,211,153,0.1)' : 'rgba(251,191,36,0.1)',
                    padding: '0.18rem 0.5rem', borderRadius: 5,
                  }}>
                    {isBalanced ? '✓ متوازن' : `متبقٍ: ${SAR(Math.abs(d.remaining))}`}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
              padding: '2rem', textAlign: 'center',
            }}>
              <BarChart3 size={28} style={{ color: '#3f3f46' }}/>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                لا توجد تخصيصات في الميزانية
              </p>
              <Link href="/budget" className="btn btn-primary btn-sm">إضافة تخصيص</Link>
            </div>
          )}
        </div>

        {/* ── Right 1/3: Donut Chart ── */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid #2a2a2a',
          borderRadius: 14,
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {d.totalIncome > 0 ? (
            <BudgetDonut total={d.totalIncome} />
          ) : (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
              textAlign: 'center',
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: 'rgba(99,102,241,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <BarChart3 size={22} style={{ color: '#6366f1' }}/>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                أضف الراتب لتظهر<br/>نسب توزيع الميزانية
              </p>
              <Link href="/income" className="btn btn-primary btn-sm">إضافة الراتب</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

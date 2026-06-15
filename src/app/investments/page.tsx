'use client';

import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Briefcase, Bitcoin, Building, Coins, ArrowUpRight, ShieldCheck } from 'lucide-react';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';

const MOCK_PERFORMANCE = [
  { month: 'يناير', value: 120000 },
  { month: 'فبراير', value: 125000 },
  { month: 'مارس', value: 123000 },
  { month: 'أبريل', value: 135000 },
  { month: 'مايو', value: 142000 },
  { month: 'يونيو', value: 158000 },
];

const ASSETS = [
  { id: '1', name: 'الأسهم المحلية (TASI)', value: 85000, return: '+12.4%', icon: TrendingUp, color: '#3b82f6' },
  { id: '2', name: 'الأسهم الأمريكية (S&P500)', value: 45000, return: '+18.2%', icon: Briefcase, color: '#8b5cf6' },
  { id: '3', name: 'العملات الرقمية (Crypto)', value: 15000, return: '+45.0%', icon: Bitcoin, color: '#f59e0b' },
  { id: '4', name: 'صناديق ريت (العقارية)', value: 13000, return: '+4.1%', icon: Building, color: '#10b981' },
];

export default function InvestmentsPage() {
  const totalValue = ASSETS.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="page-wrap">
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>محفظة الاستثمارات 📈</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>تتبع نمو ثروتك وتوزيع أصولك الاستثمارية بذكاء.</p>
        </div>
        <button style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          background: 'var(--text-primary)', color: 'var(--bg-base)',
          padding: '0.625rem 1.25rem', borderRadius: '99px',
          fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', border: 'none'
        }}>
          <ShieldCheck size={16} /> استيراد آلي للمحفظة
        </button>
      </header>

      {/* Overview Bento */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>إجمالي قيمة المحفظة</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0.5rem 0', color: '#fff' }}>{SAR(totalValue)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#34d399' }}>
            <ArrowUpRight size={14} /> +24,500 ر.س (منذ بداية العام)
          </div>
        </div>

        {/* Chart Card */}
        <div className="stat-card" style={{ gridColumn: 'span 2', padding: '1.5rem 0' }}>
          <div style={{ padding: '0 1.5rem', marginBottom: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>نمو المحفظة خلال 6 أشهر</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={MOCK_PERFORMANCE} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000)}k`} />
              <Tooltip 
                contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text-primary)' }}
                formatter={(value: number) => [`${value.toLocaleString('en-US')} ر.س`, 'القيمة']}
              />
              <Area type="monotone" dataKey="value" stroke="var(--accent)" fill="url(#invGrad)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Asset Allocation Grid */}
      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>توزيع الأصول (Asset Allocation)</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {ASSETS.map(asset => (
          <div key={asset.id} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: `${asset.color}15`, color: asset.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <asset.icon size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {asset.name}
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{SAR(asset.value)}</div>
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--positive)', display: 'flex', alignItems: 'center' }}>
                <ArrowUpRight size={12} /> {asset.return}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>عائد سنوي</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

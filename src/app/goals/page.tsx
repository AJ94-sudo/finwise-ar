'use client';

import { useState } from 'react';
import { Target, Car, Home, Plane, ShieldAlert, Plus, MoreHorizontal } from 'lucide-react';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';

interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  monthlySaved: number;
  icon: any;
  color: string;
}

const MOCK_GOALS: Goal[] = [
  { id: '1', name: 'شراء سيارة جديدة', target: 85000, current: 42500, monthlySaved: 2500, icon: Car, color: '#3b82f6' },
  { id: '2', name: 'صندوق الطوارئ', target: 50000, current: 50000, monthlySaved: 1000, icon: ShieldAlert, color: '#10b981' },
  { id: '3', name: 'رحلة سويسرا', target: 20000, current: 8000, monthlySaved: 1500, icon: Plane, color: '#f59e0b' },
  { id: '4', name: 'الدفعة الأولى للمنزل', target: 250000, current: 45000, monthlySaved: 4000, icon: Home, color: '#8b5cf6' },
];

function CircularProgress({ pct, color, size = 60 }: { pct: number; color: string; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={5} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={5}
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-primary)' }}>
        {Math.round(pct)}%
      </div>
    </div>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(MOCK_GOALS);
  const totalTarget = goals.reduce((sum, g) => sum + g.target, 0);
  const totalSaved = goals.reduce((sum, g) => sum + g.current, 0);

  return (
    <div className="page-wrap">
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>أهداف الادخار 🎯</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>خطط لمستقبلك المالي وحقق أحلامك بخطوات ثابتة.</p>
        </div>
        <button style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          background: 'var(--accent)', color: '#fff',
          padding: '0.625rem 1.25rem', borderRadius: '99px',
          fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', border: 'none',
          boxShadow: '0 4px 15px var(--accent-glow)'
        }}>
          <Plus size={16} /> إضافة هدف جديد
        </button>
      </header>

      {/* Overview Bento */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--accent), #8b5cf6)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.9 }}>إجمالي المدخرات للأهداف</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, margin: '0.5rem 0' }}>{SAR(totalSaved)}</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>من أصل {SAR(totalTarget)} مستهدفة</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>معدل الادخار الشهري للأهداف</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.5rem 0' }}>
            {SAR(goals.reduce((sum, g) => sum + g.monthlySaved, 0))}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--positive)' }}>✓ مستمر بانتظام</div>
        </div>
      </div>

      {/* Goals Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {goals.map(goal => {
          const pct = Math.min(100, (goal.current / goal.target) * 100);
          const isComplete = pct >= 100;
          const monthsLeft = isComplete ? 0 : Math.ceil((goal.target - goal.current) / goal.monthlySaved);

          return (
            <div key={goal.id} className="card" style={{ padding: '1.5rem', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 16, background: `${goal.color}15`, color: goal.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <goal.icon size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{goal.name}</h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      يدخر {SAR(goal.monthlySaved)} / شهر
                    </div>
                  </div>
                </div>
                <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <MoreHorizontal size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <CircularProgress pct={pct} color={isComplete ? 'var(--positive)' : goal.color} size={64} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>المجمع</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{SAR(goal.current)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>الهدف</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{SAR(goal.target)}</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {isComplete ? (
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--positive)' }}>🎉 اكتمل الهدف بنجاح!</span>
                ) : (
                  <>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>الوقت المتبقي:</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{monthsLeft} أشهر</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

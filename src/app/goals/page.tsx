'use client';

import { useEffect, useState } from 'react';
import { Target, Plus, Pencil, Trash2, PiggyBank } from 'lucide-react';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';
const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#38bdf8', '#f43f5e'];

interface Goal {
  id: number;
  name: string;
  type: 'fund';
  targetAmount: number;
  currentAmount: number;
  monthlyContrib: number;
  color: string;
  owner?: string;
  progress: number;
  remaining: number;
  monthsLeft: number | null;
  isCompleted: boolean;
}

const EMPTY: Partial<Goal> = { type: 'fund', name: '', targetAmount: 0, currentAmount: 0, monthlyContrib: 0, color: '#10b981' };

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
  const [goals, setGoals] = useState<Goal[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Partial<Goal>>(EMPTY);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch('/api/projects').then(r => r.json()).then(d => {
      setGoals(d.filter((i: any) => i.type === 'fund'));
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    const method = editing.id ? 'PUT' : 'POST';
    try {
      const res = await fetch('/api/projects', {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      if (!res.ok) throw new Error('فشل الحفظ');
      setModal(false); setEditing(EMPTY); load();
    } catch (e: any) {
      alert('خطأ في الاتصال: ' + e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('هل تريد حذف هذا الهدف؟')) return;
    await fetch(`/api/projects?id=${id}`, { method: 'DELETE' });
    load();
  };

  const set = (k: keyof Goal, v: unknown) => setEditing(p => ({ ...p, [k]: v }));

  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalSaved = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
  const totalMonthly = goals.reduce((sum, g) => sum + (g.monthlyContrib || 0), 0);

  return (
    <div className="page-wrap space-y-6">
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>أهداف الادخار 🎯</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>خطط لمستقبلك المالي وحقق أحلامك بخطوات ثابتة.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(EMPTY); setModal(true); }}>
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
            {SAR(totalMonthly)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--positive)' }}>✓ مستمر بانتظام</div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</div>
      ) : goals.length === 0 ? (
        <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
          <PiggyBank size={48} className="mx-auto mb-4 opacity-50" />
          <p>لا توجد أهداف مدخلة حالياً. ابدأ بإضافة أول هدف لك!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {goals.map(goal => {
            const isComplete = goal.progress >= 100;
            const monthsLeft = isComplete ? 0 : (goal.monthlyContrib > 0 ? Math.ceil(goal.remaining / goal.monthlyContrib) : '—');

            return (
              <div key={goal.id} className="card" style={{ padding: '1.5rem', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: 48, height: 48, borderRadius: 16, background: `${goal.color}15`, color: goal.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Target size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {goal.name} {goal.owner && <span style={{ fontSize: '0.7rem', color: goal.color, background: `${goal.color}15`, padding: '2px 6px', borderRadius: 4 }}>{goal.owner}</span>}
                      </h3>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        يدخر {SAR(goal.monthlyContrib)} / شهر
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditing(goal); setModal(true); }}>
                      <Pencil size={14} />
                    </button>
                    <button className="btn btn-ghost btn-icon btn-sm text-red-500" onClick={() => remove(goal.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <CircularProgress pct={goal.progress} color={isComplete ? 'var(--positive)' : goal.color} size={64} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>المجمع</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{SAR(goal.currentAmount || 0)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>الهدف</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{SAR(goal.targetAmount)}</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {isComplete ? (
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--positive)' }}>🎉 اكتمل الهدف بنجاح!</span>
                  ) : (
                    <>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>الوقت المتبقي:</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {monthsLeft === '—' ? 'لا يوجد ادخار شهري' : `${monthsLeft} أشهر`}
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="font-bold text-lg mb-6">
              {editing.id ? 'تعديل الهدف' : 'إضافة هدف جديد'}
            </h2>
            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label">الاسم</label>
                <input placeholder="مثال: شراء سيارة"
                  value={editing.name || ''}
                  onChange={e => set('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">المستفيد (اختياري)</label>
                <input placeholder="مثال: العائلة"
                  value={editing.owner || ''}
                  onChange={e => set('owner', e.target.value)} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">الهدف المالي (ر.س)</label>
                  <input type="number" min="0" placeholder="120000"
                    value={editing.targetAmount || ''}
                    onChange={e => set('targetAmount', Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">المُجمَّع حتى الآن (ر.س)</label>
                  <input type="number" min="0" placeholder="18500"
                    value={editing.currentAmount || ''}
                    onChange={e => set('currentAmount', Number(e.target.value))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">الاشتراك الشهري المخطط (ر.س)</label>
                <input type="number" min="0" placeholder="1500"
                  value={editing.monthlyContrib || ''}
                  onChange={e => set('monthlyContrib', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">اللون المميز</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {COLORS.map(c => (
                    <button key={c} onClick={() => set('color', c)}
                      className="transition-transform hover:scale-110"
                      style={{
                        width: 32, height: 32, borderRadius: '50%',
                        border: editing.color === c ? '3px solid #fff' : '2px solid transparent',
                        boxShadow: editing.color === c ? '0 0 0 2px var(--text-primary)' : 'none',
                        background: c, cursor: 'pointer', padding: 0
                      }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button className="btn btn-primary flex-1" onClick={save}>حفظ الهدف</button>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

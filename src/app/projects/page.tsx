'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Home, PiggyBank, CheckCircle } from 'lucide-react';
import { ProgressBar } from '@/components/progress-bar';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';

interface ProjectFund {
  id: number; name: string; type: 'project' | 'fund';
  targetAmount: number; currentAmount: number; monthlyContrib: number;
  targetDate?: string; description?: string; owner?: string; color?: string;
  progress: number; remaining: number; monthsLeft: number | null;
  requiredMonthly: number | null; isCompleted: boolean;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#38bdf8', '#f43f5e'];
const EMPTY: Partial<ProjectFund> = { type: 'project', name: '', targetAmount: 0, currentAmount: 0, monthlyContrib: 0, color: '#6366f1' };

export default function ProjectsPage() {
  const [items, setItems] = useState<ProjectFund[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Partial<ProjectFund>>(EMPTY);
  const [loading, setLoading] = useState(true);

  const load = () =>
    fetch('/api/projects').then(r => r.json()).then(d => { setItems(d); setLoading(false); });

  useEffect(() => { load(); }, []);

  const save = async () => {
    const method = editing.id ? 'PUT' : 'POST';
    try {
      const res = await fetch('/api/projects', {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      if (!res.ok) {
        const data = await res.json();
        alert('خطأ: ' + (data.error || 'فشل الحفظ'));
        return;
      }
      setModal(false); setEditing(EMPTY); load();
    } catch (e: any) {
      alert('خطأ في الاتصال: ' + e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('هل تريد حذف هذا البند؟')) return;
    await fetch(`/api/projects?id=${id}`, { method: 'DELETE' });
    load();
  };

  const set = (k: keyof ProjectFund, v: unknown) => setEditing(p => ({ ...p, [k]: v }));

  const projects = items.filter(i => i.type === 'project');
  const funds    = items.filter(i => i.type === 'fund');
  const totalTarget  = items.reduce((sum, i) => sum + i.targetAmount, 0);
  const totalCurrent = items.reduce((sum, i) => sum + i.currentAmount, 0);
  const totalMonthly = items.reduce((sum, i) => sum + i.monthlyContrib, 0);

  return (
    <div className="page-wrap space-y-6">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.75rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>المشاريع والصناديق</h1>
          <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:3 }}>أهدافك المالية طويلة الأمد وصناديق الادخار</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(EMPTY); setModal(true); }}>
          <Plus size={16} /> إضافة مشروع / صندوق
        </button>
      </div>

      {/* Summary — 3-col stat grid */}
      <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap:'1rem', width:'100%' }}>
        {[
          { label:'إجمالي المُجمَّع', value: SAR(totalCurrent), sub:`من أصل ${SAR(totalTarget)}`, color:'#34d399' },
          { label:'التزامات شهرية',   value: SAR(totalMonthly), sub:`موزّعة على ${items.length} بند`, color:'#6366f1' },
          { label:'التقدم الإجمالي',  value: (totalTarget>0?Math.round((totalCurrent/totalTarget)*100):0)+'%', sub:`متبقٍ: ${SAR(Math.max(0,totalTarget-totalCurrent))}`, color:'#fbbf24' },
        ].map(s => (
          <div key={s.label} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.125rem 1.25rem' }}>
            <div style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:8 }}>{s.label}</div>
            <div style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.03em', marginBottom:4 }}>{s.value}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Projects */}
      {projects.length > 0 && (
        <section style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.25rem', width:'100%' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1rem' }}>
            <Home size={18} style={{ color:'#fbbf24' }} />
            <h2 style={{ fontWeight:700, fontSize:'0.95rem', color:'var(--text-primary)' }}>مشاريع طويلة الأمد</h2>
            <span className="badge badge-yellow">{projects.length}</span>
          </div>
          <div className="space-y-3">
            {projects.map(p => (
              <ProgressBar
                key={p.id}
                label={p.name}
                current={p.currentAmount}
                target={p.targetAmount}
                color={p.color}
                monthlyContrib={p.monthlyContrib}
                monthsLeft={p.monthsLeft}
                requiredMonthly={p.requiredMonthly}
                actions={
                  <>
                    {p.isCompleted && <CheckCircle size={16} style={{ color:'#34d399' }} />}
                    <button className="btn btn-ghost btn-icon"
                      onClick={() => { setEditing(p); setModal(true); }}>
                      <Pencil size={13} />
                    </button>
                    <button className="btn btn-danger btn-icon" onClick={() => remove(p.id)}>
                      <Trash2 size={13} />
                    </button>
                  </>
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* Savings Funds */}
      {funds.length > 0 && (
        <section style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.25rem', width:'100%' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.625rem', marginBottom:'1rem' }}>
            <PiggyBank size={18} style={{ color:'#8b5cf6' }} />
            <h2 style={{ fontWeight:700, fontSize:'0.95rem', color:'var(--text-primary)' }}>صناديق الادخار</h2>
            <span className="badge badge-indigo">{funds.length}</span>
          </div>
          <div className="space-y-3">
            {funds.map(f => (
              <ProgressBar
                key={f.id}
                label={f.name}
                current={f.currentAmount}
                target={f.targetAmount}
                color={f.color}
                owner={f.owner}
                monthlyContrib={f.monthlyContrib}
                monthsLeft={f.monthsLeft}
                requiredMonthly={f.requiredMonthly}
                actions={
                  <>
                    {f.isCompleted && <CheckCircle size={16} style={{ color:'#34d399' }} />}
                    <button className="btn btn-ghost btn-icon"
                      onClick={() => { setEditing(f); setModal(true); }}>
                      <Pencil size={13} />
                    </button>
                    <button className="btn btn-danger btn-icon" onClick={() => remove(f.id)}>
                      <Trash2 size={13} />
                    </button>
                  </>
                }
              />
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</div>
      )}

      {/* Modal */}
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="font-bold text-lg mb-6">
              {editing.id ? 'تعديل البند' : 'إضافة مشروع / صندوق'}
            </h2>
            <div className="form-grid">
              <div>
                <label className="form-label">النوع</label>
                <select value={editing.type || 'project'}
                  onChange={e => set('type', e.target.value)}>
                  <option value="project">مشروع طويل الأمد</option>
                  <option value="fund">صندوق ادخار</option>
                </select>
              </div>
              <div>
                <label className="form-label">الاسم</label>
                <input placeholder={editing.type === 'fund' ? 'مثال: صندوق تعليم سما' : 'مثال: بناء المنزل'}
                  value={editing.name || ''}
                  onChange={e => set('name', e.target.value)} />
              </div>
              {editing.type === 'fund' && (
                <div>
                  <label className="form-label">المستفيد (اختياري)</label>
                  <input placeholder="مثال: سما، ديم"
                    value={editing.owner || ''}
                    onChange={e => set('owner', e.target.value)} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">الهدف المالي (ر.س)</label>
                  <input type="number" min="0" placeholder="120000"
                    value={editing.targetAmount || ''}
                    onChange={e => set('targetAmount', Number(e.target.value))} />
                </div>
                <div>
                  <label className="form-label">المُجمَّع حتى الآن (ر.س)</label>
                  <input type="number" min="0" placeholder="18500"
                    value={editing.currentAmount || ''}
                    onChange={e => set('currentAmount', Number(e.target.value))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">الاشتراك الشهري (ر.س)</label>
                  <input type="number" min="0" placeholder="1500"
                    value={editing.monthlyContrib || ''}
                    onChange={e => set('monthlyContrib', Number(e.target.value))} />
                </div>
                <div>
                  <label className="form-label">التاريخ المستهدف</label>
                  <input type="date" value={editing.targetDate || ''}
                    onChange={e => set('targetDate', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="form-label">الوصف (اختياري)</label>
                <input placeholder="ملاحظات..."
                  value={editing.description || ''}
                  onChange={e => set('description', e.target.value)} />
              </div>
              <div>
                <label className="form-label">لون الشريط</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(c => (
                    <button key={c} onClick={() => set('color', c)}
                      className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110"
                      style={{
                        background: c,
                        borderColor: editing.color === c ? 'white' : 'transparent',
                      }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button className="btn btn-primary flex-1" onClick={save}>حفظ</button>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


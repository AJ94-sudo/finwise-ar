'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Pencil, PieChart, CheckCircle2 } from 'lucide-react';
import { PieChart as RechartsPie, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';
const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#38bdf8','#f43f5e','#a78bfa'];

interface Allocation {
  id: number; category: string; categoryType: string;
  allocated: number; spent: number;
}
interface BudgetData {
  month: number; year: number;
  totalIncome: number; netAvailable: number;
  totalAllocated: number; remaining: number;
  totalSpent: number;
  allocations: Allocation[];
}

const EMPTY_ALLOC: Partial<Allocation> = { category: '', categoryType: 'expense', allocated: 0, spent: 0 };

const CATEGORY_PRESETS = [
  'المسكن والإيجار','المواصلات','المواد الغذائية',
  'الفواتير والمرافق','الصحة والتأمين','ترفيه وهوايات',
  'ملابس ومتفرقات','طوارئ احتياطي','مدخرات','استثمار',
];

export default function BudgetPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year,  setYear]  = useState(now.getFullYear());
  const [data,  setData]  = useState<BudgetData | null>(null);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Partial<Allocation>>(EMPTY_ALLOC);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch(`/api/budget?month=${month}&year=${year}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const method = editing.id ? 'PUT' : 'POST';
    const body = editing.id ? editing : { ...editing, month, year };
    await fetch('/api/budget', {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setModal(false); setEditing(EMPTY_ALLOC); load();
  };

  const remove = async (id: number) => {
    if (!confirm('حذف هذا البند؟')) return;
    await fetch(`/api/budget?id=${id}`, { method: 'DELETE' });
    load();
  };

  const set = (k: keyof Allocation, v: unknown) => setEditing(p => ({ ...p, [k]: v }));

  const d = data;
  const allocations = d?.allocations ?? [];
  const isZeroBalanced = d ? Math.abs(d.remaining) < 1 : false;
  const remainingColor = !d ? '#475569' : d.remaining > 0 ? '#f59e0b' : d.remaining < -1 ? '#f43f5e' : '#10b981';

  const pieData = allocations.filter(a => a.allocated > 0).map(a => ({
    name: a.category, value: a.allocated,
  }));

  const MONTHS_AR = ['','يناير','فبراير','مارس','أبريل','مايو','يونيو',
    'يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  return (
    <div className="page-wrap space-y-8">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.75rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>الميزانية الصفرية</h1>
          <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:3 }}>وزّع كل ريال حتى يصل المتبقي إلى صفر</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            style={{ width: 'auto', padding: '8px 12px' }}>
            {MONTHS_AR.slice(1).map((m, i) => (
              <option key={i+1} value={i+1}>{m}</option>
            ))}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))}
            style={{ width: 'auto', padding: '8px 12px' }}>
            {[2024,2025,2026,2027,2028].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => { setEditing(EMPTY_ALLOC); setModal(true); }}>
            <Plus size={16} /> إضافة فئة
          </button>
        </div>
      </div>

      {/* KPI Row — 4 stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', width:'100%' }}>
        {[
          { label: 'المتاح للتوزيع', value: d ? SAR(d.netAvailable) : '—', color: '#6366f1' },
          { label: 'المُخَصَّص',       value: d ? SAR(d.totalAllocated) : '—', color: '#60a5fa' },
          { label: 'المُنَفَق',        value: d ? SAR(d.totalSpent) : '—', color: '#a78bfa' },
          { label: 'المتبقي',        value: d ? SAR(Math.abs(d.remaining)) : '—', color: remainingColor },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.125rem 1.25rem' }}>
            <div style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:8 }}>{label}</div>
            <div style={{ fontSize:'1.375rem', fontWeight:800, color, letterSpacing:'-0.02em' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Zero Balance Status */}
      <div style={{
        display:'flex', alignItems:'center', gap:'0.75rem',
        padding:'0.75rem 1rem',
        background: isZeroBalanced ? 'rgba(52,211,153,0.07)' : 'rgba(245,158,11,0.07)',
        border: `1px solid ${isZeroBalanced ? 'rgba(52,211,153,0.2)' : 'rgba(245,158,11,0.2)'}`,
        borderRadius: 10,
      }}>
        {isZeroBalanced ? (
          <><CheckCircle2 size={18} style={{ color:'#34d399', flexShrink:0 }} />
          <span style={{ fontWeight:600, color:'#34d399', fontSize:'0.875rem' }}>✓ الميزانية متوازنة — كل ريال في مكانه الصحيح</span></>
        ) : (
          <><PieChart size={18} style={{ color:'#fbbf24', flexShrink:0 }} />
          <span style={{ color:'var(--text-muted)', fontSize:'0.875rem' }}>
            {d && d.remaining > 0
              ? `لديك ${SAR(d.remaining)} غير موزّع — أضف فئة أو زِد في التخصيصات`
              : d ? `تجاوزت الميزانية بمقدار ${SAR(Math.abs(d.remaining))}` : 'جارٍ الحساب...'}
          </span></>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:'1.25rem', alignItems:'start', width:'100%' }}>
        {/* Allocation Table */}
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
          <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' }}>
            <h2 style={{ fontWeight:700, fontSize:'0.9rem', color:'var(--text-primary)' }}>التخصيصات — {MONTHS_AR[month]} {year}</h2>
          </div>
          <table className="fw-table" style={{ width:'100%' }}>
            <thead>
              <tr>
                <th>الفئة</th>
                <th>النوع</th>
                <th>المخصص</th>
                <th>المنفق</th>
                <th>التقدم</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</td></tr>
              ) : allocations.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
                  لا توجد تخصيصات — أضف أول فئة
                </td></tr>
              ) : allocations.map((a, idx) => {
                const pct = a.allocated > 0 ? Math.min(100, Math.round((a.spent / a.allocated) * 100)) : 0;
                const over = a.spent > a.allocated;
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ background: COLORS[idx % COLORS.length] }} />
                        <span className="font-medium">{a.category}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        a.categoryType === 'saving' ? 'badge-info'
                        : a.categoryType === 'investment' ? 'badge-success'
                        : 'badge-info'
                      }`} style={{
                        background: a.categoryType === 'expense' ? 'rgba(99,102,241,0.15)' : undefined,
                        color: a.categoryType === 'expense' ? '#6366f1' : undefined,
                      }}>
                        {a.categoryType === 'saving' ? 'ادخار'
                          : a.categoryType === 'investment' ? 'استثمار'
                          : 'مصروف'}
                      </span>
                    </td>
                    <td className="font-mono">{SAR(a.allocated)}</td>
                    <td>
                      <span style={{ color: over ? '#f43f5e' : 'var(--text-primary)', fontWeight: over ? 700 : 400 }}>
                        {SAR(a.spent)}
                      </span>
                    </td>
                    <td style={{ minWidth: 80 }}>
                      <div className="flex items-center gap-2">
                        <div className="progress-track flex-1" style={{ height: 6 }}>
                          <div className="progress-fill" style={{
                            width: `${pct}%`,
                            background: over ? '#f43f5e' : COLORS[idx % COLORS.length],
                          }} />
                        </div>
                        <span className="text-xs" style={{ color: 'var(--text-muted)', minWidth: 28 }}>{pct}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-2 justify-end">
                        <button className="btn btn-ghost py-1.5 px-2"
                          onClick={() => { setEditing(a); setModal(true); }}>
                          <Pencil size={13} />
                        </button>
                        <button className="btn btn-danger py-1.5 px-2" onClick={() => remove(a.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {/* Totals row */}
              {allocations.length > 0 && (
                <tr style={{ background: 'rgba(99,102,241,0.05)', fontWeight: 700 }}>
                  <td colSpan={2}>المجموع</td>
                  <td className="font-mono">{SAR(d?.totalAllocated ?? 0)}</td>
                  <td style={{ color: '#f43f5e' }}>{SAR(d?.totalSpent ?? 0)}</td>
                  <td colSpan={2}>
                    <span className={`badge ${isZeroBalanced ? 'badge-success' : 'badge-warning'}`}>
                      {isZeroBalanced ? '✓ صفري' : `فرق: ${SAR(Math.abs(d?.remaining ?? 0))}`}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pie Chart / Donut */}
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.25rem' }}>
          <h2 style={{ fontWeight:700, fontSize:'0.9rem', color:'var(--text-primary)', marginBottom:'1rem' }}>توزيع الميزانية</h2>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <RechartsPie>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                    paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '10px', color: '#f1f5f9', fontSize: '12px',
                    }}
                    formatter={(v: any) => [SAR(Number(v))]}
                  />
                </RechartsPie>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4">
                {pieData.slice(0, 6).map((p, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
                    </div>
                    <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                      {d ? Math.round((p.value / d.totalAllocated) * 100) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-48" style={{ color: 'var(--text-muted)' }}>
              لا توجد بيانات
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="font-bold text-lg mb-6">
              {editing.id ? 'تعديل التخصيص' : 'إضافة فئة ميزانية'}
            </h2>
            <div className="form-grid">
              <div>
                <label className="form-label">الفئة</label>
                <input list="cat-presets" placeholder="مثال: مواصلات"
                  value={editing.category || ''}
                  onChange={e => set('category', e.target.value)} />
                <datalist id="cat-presets">
                  {CATEGORY_PRESETS.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <label className="form-label">النوع</label>
                <select value={editing.categoryType || 'expense'}
                  onChange={e => set('categoryType', e.target.value)}>
                  <option value="expense">مصروف</option>
                  <option value="saving">ادخار</option>
                  <option value="investment">استثمار</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">المخصص (ر.س)</label>
                  <input type="number" min="0" placeholder="1500"
                    value={editing.allocated || ''}
                    onChange={e => set('allocated', Number(e.target.value))} />
                </div>
                <div>
                  <label className="form-label">المنفق فعلياً (ر.س)</label>
                  <input type="number" min="0" placeholder="0"
                    value={editing.spent || ''}
                    onChange={e => set('spent', Number(e.target.value))} />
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


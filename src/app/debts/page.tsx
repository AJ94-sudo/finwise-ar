'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, CreditCard, Landmark, AlertTriangle, Zap } from 'lucide-react';
import Link from 'next/link';

const SAR = (n: number | null | undefined) =>
  n != null ? n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س' : '—';

interface Debt {
  id: number; name: string; type: 'loan' | 'credit';
  principal?: number; monthlyPayment?: number; interestRate?: number;
  startDate?: string; termMonths?: number; remainingMonths?: number;
  creditLimit?: number; currentBalance?: number; dueDay?: number;
  endDate?: string; utilization?: number; highUtilization?: boolean;
}

const EMPTY: Partial<Debt> = { type: 'loan', name: '', interestRate: 0, currentBalance: 0 };

export default function DebtsPage() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Partial<Debt>>(EMPTY);
  const [loading, setLoading] = useState(true);

  const load = () =>
    fetch('/api/debts').then(r => r.json()).then(d => { setDebts(d); setLoading(false); });

  useEffect(() => { load(); }, []);

  const save = async () => {
    const method = editing.id ? 'PUT' : 'POST';
    await fetch('/api/debts', {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    setModal(false); setEditing(EMPTY); load();
  };

  const remove = async (id: number) => {
    if (!confirm('هل تريد حذف هذا الدين؟')) return;
    await fetch(`/api/debts?id=${id}`, { method: 'DELETE' });
    load();
  };

  const loans = debts.filter(d => d.type === 'loan');
  const credits = debts.filter(d => d.type === 'credit');
  const totalMonthly = loans.reduce((sum, d) => sum + (d.monthlyPayment ?? 0), 0);
  const totalCredit = credits.reduce((sum, d) => sum + (d.currentBalance ?? 0), 0);

  const set = (k: keyof Debt, v: unknown) => setEditing(p => ({ ...p, [k]: v }));

  return (
    <div className="page-wrap space-y-8">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.75rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>الديون والائتمان</h1>
          <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:3 }}>إدارة القروض والبطاقات الائتمانية بصيغة PMT</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link href="/debts/strategy" className="btn" style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap size={16} color="var(--warning)" /> المخطط الذكي للسداد
          </Link>
          <button className="btn btn-primary" onClick={() => { setEditing(EMPTY); setModal(true); }}>
            <Plus size={16} /> إضافة دين
          </button>
        </div>
      </div>

      {/* Summary — 3-col stat grid */}
      <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap:'1rem', width:'100%' }}>
        {[
          { label:'إجمالي الأقساط الشهرية', value: SAR(totalMonthly), sub: `${loans.length} قروض نشطة`, color:'#f43f5e' },
          { label:'رصيد البطاقات', value: SAR(totalCredit), sub: `${credits.length} بطاقة`, color:'#fbbf24' },
          { label:'عدد القروض النشطة', value: String(loans.length), sub: 'قرض نشط', color:'#60a5fa' },
        ].map(s => (
          <div key={s.label} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.125rem 1.25rem' }}>
            <div style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:8 }}>{s.label}</div>
            <div style={{ fontSize:'1.625rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.03em', marginBottom:4 }}>{s.value}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Loans Table */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden', width:'100%' }}>
        <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:'0.625rem' }}>
          <Landmark size={16} style={{ color:'#60a5fa' }} />
          <h2 style={{ fontWeight:700, fontSize:'0.9rem', color:'var(--text-primary)' }}>القروض والتمويلات</h2>
        </div>
        <table className="fw-table" style={{ width:'100%' }}>
          <thead>
            <tr>
              <th>الاسم</th>
              <th>الأصل</th>
              <th>الفائدة %</th>
              <th>القسط الشهري</th>
              <th>المدة المتبقية</th>
              <th>تاريخ الانتهاء</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</td></tr>
            ) : loans.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>لا توجد قروض</td></tr>
            ) : loans.map(d => (
              <tr key={d.id}>
                <td><span className="font-medium">{d.name}</span></td>
                <td className="font-mono">{SAR(d.principal)}</td>
                <td>{d.interestRate}%</td>
                <td>
                  <span className="font-bold" style={{ color: '#f43f5e' }}>{SAR(d.monthlyPayment)}</span>
                </td>
                <td>
                  {d.remainingMonths != null ? (
                    <span>{d.remainingMonths} شهر</span>
                  ) : '—'}
                </td>
                <td>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {d.endDate ?? '—'}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2 justify-end">
                    <button className="btn btn-ghost py-1.5 px-3"
                      onClick={() => { setEditing(d); setModal(true); }}>
                      <Pencil size={14} />
                    </button>
                    <button className="btn btn-danger py-1.5 px-3" onClick={() => remove(d.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Credit Cards */}
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden', width:'100%' }}>
        <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:'0.625rem' }}>
          <CreditCard size={16} style={{ color:'#a78bfa' }} />
          <h2 style={{ fontWeight:700, fontSize:'0.9rem', color:'var(--text-primary)' }}>البطاقات الائتمانية</h2>
        </div>
        <div className="p-6 space-y-4">
          {loading ? (
            <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</p>
          ) : credits.length === 0 ? (
            <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>لا توجد بطاقات ائتمانية</p>
          ) : credits.map(d => {
            const util = d.utilization ?? 0;
            const barColor = util > 70 ? '#f43f5e' : util > 40 ? '#fbbf24' : '#34d399';
            return (
              <div key={d.id} style={{ margin:'0.75rem 1.25rem', padding:'1rem', borderRadius:10, border:'1px solid var(--border)', background:'#222' }}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{d.name}</span>
                      {d.highUtilization && (
                        <span className="badge badge-danger flex items-center gap-1">
                          <AlertTriangle size={10} /> استخدام مرتفع
                        </span>
                      )}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      استحقاق يوم {d.dueDay} من كل شهر
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost py-1.5 px-3"
                      onClick={() => { setEditing(d); setModal(true); }}>
                      <Pencil size={14} />
                    </button>
                    <button className="btn btn-danger py-1.5 px-3" onClick={() => remove(d.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="progress-track mb-2">
                  <div className="progress-fill" style={{ width: `${util}%`, background: barColor }} />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--text-muted)' }}>الرصيد: <strong style={{ color: barColor }}>{SAR(d.currentBalance)}</strong></span>
                  <span style={{ color: 'var(--text-muted)' }}>السقف: {SAR(d.creditLimit)}</span>
                  <span className={`badge ${util > 70 ? 'badge-danger' : util > 40 ? 'badge-warning' : 'badge-success'}`}>
                    {util}% مستخدم
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="font-bold text-lg mb-6">
              {editing.id ? 'تعديل الدين' : 'إضافة دين جديد'}
            </h2>
            <div className="form-grid">
              <div>
                <label className="form-label">الاسم</label>
                <input placeholder="مثال: تمويل السيارة"
                  value={editing.name || ''}
                  onChange={e => set('name', e.target.value)} />
              </div>
              <div>
                <label className="form-label">النوع</label>
                <select value={editing.type || 'loan'}
                  onChange={e => set('type', e.target.value)}>
                  <option value="loan">قرض / تمويل</option>
                  <option value="credit">بطاقة ائتمانية</option>
                </select>
              </div>

              {editing.type === 'loan' && (<>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label">أصل القرض (ر.س)</label>
                    <input type="number" min="0" placeholder="80000"
                      value={editing.principal || ''}
                      onChange={e => set('principal', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="form-label">الفائدة السنوية %</label>
                    <input type="number" min="0" step="0.1" placeholder="6"
                      value={editing.interestRate || ''}
                      onChange={e => set('interestRate', Number(e.target.value))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label">عدد الأقساط</label>
                    <input type="number" min="1" placeholder="60"
                      value={editing.termMonths || ''}
                      onChange={e => set('termMonths', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="form-label">الأقساط المتبقية</label>
                    <input type="number" min="0" placeholder="43"
                      value={editing.remainingMonths || ''}
                      onChange={e => set('remainingMonths', Number(e.target.value))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">تاريخ البدء</label>
                  <input type="date" value={editing.startDate || ''}
                    onChange={e => set('startDate', e.target.value)} />
                </div>
              </>)}

              {editing.type === 'credit' && (<>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label">السقف الائتماني (ر.س)</label>
                    <input type="number" min="0" placeholder="15000"
                      value={editing.creditLimit || ''}
                      onChange={e => set('creditLimit', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="form-label">الرصيد الحالي (ر.س)</label>
                    <input type="number" min="0" placeholder="3200"
                      value={editing.currentBalance || ''}
                      onChange={e => set('currentBalance', Number(e.target.value))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">يوم الاستحقاق الشهري</label>
                  <input type="number" min="1" max="31" placeholder="5"
                    value={editing.dueDay || ''}
                    onChange={e => set('dueDay', Number(e.target.value))} />
                </div>
              </>)}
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


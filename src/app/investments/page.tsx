'use client';

import { useState, useEffect } from 'react';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Briefcase, Bitcoin, Building, Coins, ArrowUpRight, ShieldCheck, Plus, Trash2, Landmark } from 'lucide-react';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';

type Investment = {
  id: number;
  name: string;
  type: string;
  amountInvested: number;
  currentValue: number;
  currency: string;
  purchasedAt: string;
  notes: string;
};

const ASSET_TYPES: Record<string, { label: string, color: string, icon: any }> = {
  stock: { label: 'أسهم', color: '#3b82f6', icon: TrendingUp },
  crypto: { label: 'عملات رقمية', color: '#f59e0b', icon: Bitcoin },
  real_estate: { label: 'عقارات', color: '#10b981', icon: Building },
  fund: { label: 'صناديق استثمارية', color: '#8b5cf6', icon: Landmark },
  gold: { label: 'ذهب ومعادن', color: '#f59e0b', icon: Coins },
};

export default function InvestmentsPage() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newInv, setNewInv] = useState({ name: '', type: 'stock', amountInvested: '', currentValue: '' });

  useEffect(() => {
    fetchInvestments();
  }, []);

  const fetchInvestments = async () => {
    try {
      const res = await fetch('/api/investments');
      const data = await res.json();
      if (Array.isArray(data)) setInvestments(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInv.name || !newInv.amountInvested) return;
    try {
      const res = await fetch('/api/investments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInv),
      });
      if (res.ok) {
        setShowAdd(false);
        setNewInv({ name: '', type: 'stock', amountInvested: '', currentValue: '' });
        fetchInvestments();
      }
    } catch (e) {
      alert('حدث خطأ');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الأصل؟')) return;
    await fetch('/api/investments', { method: 'DELETE', body: JSON.stringify({ id }) });
    fetchInvestments();
  };

  const totalValue = investments.reduce((acc, curr) => acc + curr.currentValue, 0);
  const totalInvested = investments.reduce((acc, curr) => acc + curr.amountInvested, 0);
  const netProfit = totalValue - totalInvested;
  const netProfitPct = totalInvested > 0 ? (netProfit / totalInvested) * 100 : 0;

  return (
    <div className="page-wrap fade-in">
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>محفظة الاستثمارات 📈</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>تتبع نمو ثروتك وتوزيع أصولك الاستثمارية بذكاء.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary">
            <ShieldCheck size={16} /> استيراد المحفظة
          </button>
          <button onClick={() => setShowAdd(true)} className="btn btn-primary">
            <Plus size={16} /> إضافة أصل
          </button>
        </div>
      </header>

      {/* Overview Bento */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>إجمالي قيمة المحفظة</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0.5rem 0', color: '#fff' }}>{SAR(totalValue)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: netProfit >= 0 ? '#34d399' : '#f43f5e' }}>
            <ArrowUpRight size={14} /> {netProfit > 0 ? '+' : ''}{SAR(netProfit)} ({netProfitPct.toFixed(1)}%) العائد الكلي
          </div>
        </div>

        {/* Assets Breakdown Card */}
        <div className="stat-card" style={{ gridColumn: 'span 2', padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>توزيع الأصول</h3>
            <div className="space-y-3">
              {Object.keys(ASSET_TYPES).map(type => {
                const amount = investments.filter(i => i.type === type).reduce((sum, i) => sum + i.currentValue, 0);
                if (amount === 0) return null;
                const pct = totalValue > 0 ? (amount / totalValue) * 100 : 0;
                return (
                  <div key={type} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: ASSET_TYPES[type].color }} />
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{ASSET_TYPES[type].label}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{pct.toFixed(1)}%</div>
                  </div>
                );
              })}
              {investments.length === 0 && <div className="text-muted text-sm">لا توجد أصول مضافة بعد.</div>}
            </div>
          </div>
          <div style={{ width: 150, height: 150 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={investments.reduce((acc: any[], inv) => {
                  const existing = acc.find(a => a.type === inv.type);
                  if (existing) existing.value += inv.currentValue;
                  else acc.push({ type: inv.type, value: inv.currentValue, color: ASSET_TYPES[inv.type].color });
                  return acc;
                }, [])} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={70} stroke="none">
                  {investments.map((entry, index) => <Cell key={`cell-${index}`} fill={ASSET_TYPES[entry.type]?.color || '#999'} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Assets Grid */}
      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>قائمة الأصول والتفاصيل</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {investments.map(asset => {
          const info = ASSET_TYPES[asset.type];
          const Icon = info?.icon || TrendingUp;
          const pft = asset.currentValue - asset.amountInvested;
          const pftPct = asset.amountInvested > 0 ? (pft / asset.amountInvested) * 100 : 0;
          return (
            <div key={asset.id} className="card relative" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `${info.color}15`, color: info.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={22} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {asset.name}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{SAR(asset.currentValue)}</div>
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: pft >= 0 ? 'var(--positive)' : 'var(--negative)', display: 'flex', alignItems: 'center', gap: 2 }}>
                  <ArrowUpRight size={12} /> {pft > 0 ? '+' : ''}{pftPct.toFixed(1)}%
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>عائد الاستثمار</div>
              </div>
              <button 
                onClick={() => handleDelete(asset.id)}
                className="absolute top-2 left-2 p-1 text-muted hover:text-red-500 rounded bg-transparent border-none cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
                style={{ opacity: 0.5 }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          );
        })}
        {investments.length === 0 && !loading && (
          <div className="col-span-full text-center py-10 text-muted">لا توجد أصول استثمارية. أضف استثمارك الأول!</div>
        )}
      </div>

      {showAdd && (
        <div className="overlay">
          <div className="modal">
            <h2 className="text-xl font-bold mb-4">إضافة أصل استثماري جديد</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="form-group">
                <label className="form-label">اسم الأصل (مثال: أسهم أرامكو)</label>
                <input type="text" required value={newInv.name} onChange={e => setNewInv({...newInv, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">نوع الأصل</label>
                <select value={newInv.type} onChange={e => setNewInv({...newInv, type: e.target.value})}>
                  {Object.entries(ASSET_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">رأس المال المستثمر (ر.س)</label>
                  <input type="number" required value={newInv.amountInvested} onChange={e => setNewInv({...newInv, amountInvested: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">القيمة الحالية (ر.س)</label>
                  <input type="number" required value={newInv.currentValue} onChange={e => setNewInv({...newInv, currentValue: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-solid" style={{ borderColor: 'var(--border)' }}>
                <button type="button" onClick={() => setShowAdd(false)} className="btn btn-ghost">إلغاء</button>
                <button type="submit" className="btn btn-primary">حفظ الأصل</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

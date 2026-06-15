'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2, Calendar, CreditCard, Tv, Smartphone, Dumbbell, Box, ArrowUpRight } from 'lucide-react';
import { Subscription } from '@/db/schema';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';

const CAT_META: Record<string, { label: string, icon: any, color: string, bg: string }> = {
  entertainment: { label: 'ترفيه', icon: Tv, color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
  software:      { label: 'برمجيات وخدمات', icon: Box, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  gym:           { label: 'أندية وصحة', icon: Dumbbell, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  telecom:       { label: 'اتصالات', icon: Smartphone, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
  other:         { label: 'أخرى', icon: CreditCard, color: 'var(--text-muted)', bg: 'rgba(113,113,122,0.1)' },
};

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '', amount: '', billingCycle: 'monthly', category: 'entertainment', nextDueDate: ''
  });

  const fetchSubs = async () => {
    try {
      const res = await fetch('/api/subscriptions');
      if (res.ok) setSubs(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSubs(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.amount) return;
    const res = await fetch('/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount) })
    });
    if (res.ok) {
      setShowModal(false);
      setForm({ name: '', amount: '', billingCycle: 'monthly', category: 'entertainment', nextDueDate: '' });
      fetchSubs();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    await fetch(`/api/subscriptions?id=${id}`, { method: 'DELETE' });
    fetchSubs();
  };

  // Calculations
  const monthlyTotal = subs.reduce((sum, s) => sum + (s.billingCycle === 'monthly' ? s.amount : s.amount / 12), 0);
  const yearlyTotal = monthlyTotal * 12;

  if (loading) return <div className="page-wrap flex justify-center py-20 text-muted">جارٍ التحميل...</div>;

  return (
    <div className="page-wrap space-y-6 slide-up">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary flex items-center gap-2">
            <Calendar size={24} className="text-indigo-500" /> إدارة الاشتراكات
          </h1>
          <p className="text-muted text-sm mt-1">تتبع الفواتير المتكررة واشتراكاتك الشهرية والسنوية لتجنب المفاجآت.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={16} /> إضافة اشتراك
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass p-5 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="text-muted text-xs font-bold uppercase tracking-wider mb-2">إجمالي الالتزامات شهرياً</div>
          <div className="text-3xl font-extrabold text-primary">{SAR(monthlyTotal)}</div>
        </div>
        <div className="glass p-5 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="text-muted text-xs font-bold uppercase tracking-wider mb-2">إجمالي التكلفة سنوياً</div>
          <div className="text-3xl font-extrabold text-emerald-400">{SAR(yearlyTotal)}</div>
        </div>
        <div className="glass p-5 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="text-muted text-xs font-bold uppercase tracking-wider mb-2">عدد الاشتراكات النشطة</div>
          <div className="text-3xl font-extrabold text-rose-400">{subs.length}</div>
        </div>
      </div>

      {/* Subscriptions List */}
      <div className="glass overflow-hidden mt-6">
        {subs.length === 0 ? (
          <div className="p-10 text-center text-muted flex flex-col items-center">
            <div className="w-16 h-16 bg-zinc-800/50 rounded-full flex items-center justify-center mb-4">
              <Calendar size={32} className="text-zinc-600" />
            </div>
            <p className="font-bold">لا توجد اشتراكات مسجلة</p>
            <p className="text-sm mt-1">ابدأ بإضافة اشتراكاتك مثل نتفليكس أو فاتورة الجوال.</p>
          </div>
        ) : (
          <table className="fw-table">
            <thead>
              <tr>
                <th>الخدمة</th>
                <th>التصنيف</th>
                <th>دورة الدفع</th>
                <th>تاريخ التجديد</th>
                <th className="text-left">المبلغ</th>
                <th className="w-16"></th>
              </tr>
            </thead>
            <tbody>
              {subs.map(s => {
                const meta = CAT_META[s.category || 'other'];
                const Icon = meta.icon;
                return (
                  <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: meta.bg, color: meta.color }}>
                          <Icon size={18} />
                        </div>
                        <span className="font-bold text-primary">{s.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: meta.bg, color: meta.color }}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="text-muted text-sm">{s.billingCycle === 'monthly' ? 'شهري' : 'سنوي'}</td>
                    <td className="text-muted text-sm">{s.nextDueDate || '—'}</td>
                    <td className="text-left font-bold" style={{ color: meta.color }}>{SAR(s.amount)}</td>
                    <td className="text-left">
                      <button onClick={() => handleDelete(s.id)} className="btn btn-ghost btn-sm btn-icon text-rose-500 hover:bg-rose-500/10">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
              <h3 className="font-bold text-lg">إضافة اشتراك جديد</h3>
              <button onClick={() => setShowModal(false)} className="text-muted hover:text-primary">&times;</button>
            </div>
            <div className="p-5">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">اسم الخدمة (مثال: Netflix)</label>
                  <input required type="text" className="fw-input w-full" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-muted mb-1.5">المبلغ</label>
                    <input required type="number" step="0.01" className="fw-input w-full" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted mb-1.5">التكرار</label>
                    <select className="fw-input w-full" value={form.billingCycle} onChange={e => setForm({...form, billingCycle: e.target.value})}>
                      <option value="monthly">شهري</option>
                      <option value="yearly">سنوي</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-muted mb-1.5">التصنيف</label>
                    <select className="fw-input w-full" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                      {Object.entries(CAT_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted mb-1.5">تاريخ التجديد القادم</label>
                    <input type="date" className="fw-input w-full" value={form.nextDueDate} onChange={e => setForm({...form, nextDueDate: e.target.value})} />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="submit" className="btn btn-primary flex-1">حفظ الاشتراك</button>
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">إلغاء</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

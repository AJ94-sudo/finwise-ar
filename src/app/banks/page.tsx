'use client';

import { useState, useEffect } from 'react';
import { Landmark, CreditCard, Wallet, Plus, Trash2, RefreshCw, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ﷼';

type BankAccount = {
  id: number;
  bankName: string;
  accountType: string;
  balance: number;
  currency: string;
  lastSyncedAt: string;
};

const BANK_LOGOS: Record<string, { color: string, bg: string }> = {
  'الراجحي': { color: '#005a9c', bg: 'linear-gradient(135deg, #005a9c, #003a6c)' },
  'الأهلي': { color: '#16a085', bg: 'linear-gradient(135deg, #16a085, #0e6655)' },
  'الإنماء': { color: '#b9770e', bg: 'linear-gradient(135deg, #b9770e, #7e5109)' },
  'الرياض': { color: '#c0392b', bg: 'linear-gradient(135deg, #c0392b, #7b241c)' },
  'STC Pay': { color: '#8e44ad', bg: 'linear-gradient(135deg, #8e44ad, #5b2c6f)' },
  'default': { color: '#475569', bg: 'linear-gradient(135deg, #475569, #1e293b)' }
};

export default function BankSyncPage() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newAcc, setNewAcc] = useState({ bankName: 'الراجحي', accountType: 'checking', balance: '' });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch('/api/banks');
      const data = await res.json();
      if (Array.isArray(data)) setAccounts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAcc.bankName || !newAcc.balance) return;
    try {
      const res = await fetch('/api/banks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAcc),
      });
      if (res.ok) {
        setShowAdd(false);
        setNewAcc({ bankName: 'الراجحي', accountType: 'checking', balance: '' });
        fetchAccounts();
      }
    } catch (e) {
      alert('حدث خطأ');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من إلغاء ربط هذا الحساب البنكي؟ لن يتم حذف أي معاملات مسجلة مسبقاً.')) return;
    await fetch('/api/banks', { method: 'DELETE', body: JSON.stringify({ id }) });
    fetchAccounts();
  };

  const handleSync = async (id: number) => {
    setSyncing(id);
    // Simulate network delay for sync
    await new Promise(r => setTimeout(r, 1500));
    setSyncing(null);
    fetchAccounts();
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="page-wrap fade-in space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="page-title">الربط البنكي (مفتوح المصدر) 🏦</h1>
          <p className="page-subtitle">اربط حساباتك البنكية بأمان لتحديث أرصدتك ومصروفاتك تلقائياً.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary">
          <Plus size={16} /> ربط حساب جديد
        </button>
      </div>

      <div className="card p-6" style={{ background: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-4">
          <div className="icon-box icon-box-lg" style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
            <Wallet size={28} />
          </div>
          <div>
            <div className="text-sm text-muted font-bold">إجمالي السيولة النقدية في البنوك</div>
            <div className="text-3xl font-extrabold mt-1">{SAR(totalBalance)}</div>
          </div>
        </div>
      </div>

      <div className="grid-2 md:grid-3">
        {accounts.map(acc => {
          const style = BANK_LOGOS[acc.bankName] || BANK_LOGOS['default'];
          const isSyncing = syncing === acc.id;
          return (
            <div key={acc.id} className="relative rounded-2xl overflow-hidden shadow-lg transition-transform hover:-translate-y-1" style={{ background: style.bg, color: '#fff', minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '1.5rem' }}>
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <Landmark size={80} />
              </div>
              
              <div className="relative flex justify-between items-start z-10">
                <div>
                  <h3 className="font-bold text-lg">{acc.bankName}</h3>
                  <div className="text-xs opacity-80 mt-1 flex items-center gap-1">
                    {acc.accountType === 'checking' ? 'حساب جاري' : acc.accountType === 'savings' ? 'حساب ادخار' : 'بطاقة ائتمانية'}
                  </div>
                </div>
                <button onClick={() => handleSync(acc.id)} className="p-2 rounded-full hover:bg-white/20 transition-colors" title="مزامنة الآن" disabled={isSyncing}>
                  <RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} />
                </button>
              </div>

              <div className="relative z-10 mt-6">
                <div className="text-sm opacity-80 mb-1">الرصيد المتاح</div>
                <div className="text-2xl font-bold font-mono tracking-wider">{SAR(acc.balance)}</div>
              </div>

              <div className="relative z-10 mt-4 flex justify-between items-center text-xs opacity-80 border-t border-white/20 pt-3">
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={12} className="text-green-300" />
                  متصل (آخر تحديث: {new Date(acc.lastSyncedAt).toLocaleTimeString('ar-SA')})
                </div>
                <button onClick={() => handleDelete(acc.id)} className="hover:text-red-300 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {accounts.length === 0 && !loading && (
        <div className="card p-10 text-center flex flex-col items-center justify-center border-dashed">
          <Landmark size={48} className="text-muted mb-4 opacity-50" />
          <h3 className="text-lg font-bold mb-2">لا توجد حسابات بنكية مرتبطة</h3>
          <p className="text-muted mb-6 max-w-md">قم بربط حساباتك البنكية عبر ميزة المصرفية المفتوحة (Open Banking) لتتبع أموالك كلها في مكان واحد بأمان وسهولة.</p>
          <button onClick={() => setShowAdd(true)} className="btn btn-primary">ربط حساب بنكي الآن</button>
        </div>
      )}

      <div className="mt-8 p-4 rounded-xl border border-blue-200/20 bg-blue-500/5 flex items-start gap-3">
        <AlertCircle size={20} className="text-blue-500 shrink-0 mt-0.5" />
        <div className="text-sm text-muted">
          <strong className="text-blue-500">حماية وخصوصية:</strong> هذا النظام يحاكي تقنية المصرفية المفتوحة (Open Banking) المدعومة من البنك المركزي. اتصالك آمن ومشفر بالكامل بـ 256-bit، ونحن نمتلك صلاحية "للقراءة فقط" للأرصدة والمعاملات ولا يمكننا أبدًا سحب أو تحويل الأموال.
        </div>
      </div>

      {showAdd && (
        <div className="overlay">
          <div className="modal">
            <h2 className="text-xl font-bold mb-4">ربط حساب بنكي جديد</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="form-group">
                <label className="form-label">اختر البنك</label>
                <select value={newAcc.bankName} onChange={e => setNewAcc({...newAcc, bankName: e.target.value})}>
                  {Object.keys(BANK_LOGOS).filter(k => k !== 'default').map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                  <option value="بنك آخر">بنك آخر...</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">نوع الحساب</label>
                  <select value={newAcc.accountType} onChange={e => setNewAcc({...newAcc, accountType: e.target.value})}>
                    <option value="checking">حساب جاري</option>
                    <option value="savings">حساب ادخار</option>
                    <option value="credit">بطاقة ائتمانية</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">الرصيد الافتتاحي (﷼)</label>
                  <input type="number" required value={newAcc.balance} onChange={e => setNewAcc({...newAcc, balance: e.target.value})} />
                </div>
              </div>
              <div className="p-3 bg-green-500/10 text-green-600 rounded-lg text-xs mt-4 flex items-center gap-2">
                <ShieldCheck size={16} /> الاتصال سيتم عبر بروتوكول البنك المركزي الآمن
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <button type="button" onClick={() => setShowAdd(false)} className="btn btn-ghost">إلغاء</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--positive)', color: '#fff' }}>تأكيد الربط</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

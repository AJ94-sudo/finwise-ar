'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  GraduationCap, Briefcase, Plus, Trash2, Pencil,
  TrendingUp, ChevronLeft, CheckCircle, Landmark,
  BarChart3, Wallet, PiggyBank, ShoppingBag, Home,
  DollarSign, Globe, Store, Layers,
} from 'lucide-react';
import {
  SALARY_SCALE, RANK_LIST, RANK_TO_DB,
  getSalary, calcPrecise, getLevelCount, getMaxDegree,
  getAnnualRaise, simulate5Years, packPos, unpackPos, getRankRange,
  RANK_FROM_DB,
  type RankName,
} from '@/lib/teacher-scale';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

// ─── Format ──────────────────────────────────────────────────────────────────
const SAR = (n: number, decimals = 0) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + ' ر.س';
const SAR2 = (n: number) => SAR(n, 2);

// ─── Icons لمصادر الدخل الإضافية ─────────────────────────────────────────────
const TYPE_META: Record<string, { label: string; icon: string; color: string; bg: string }> = {
  gov_support: { label: 'دعم حكومي',   icon: '🏛️', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
  dividends:   { label: 'عوائد أسهم',  icon: '📈', color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  trade:       { label: 'تجارة',        icon: '🏪', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  freelance:   { label: 'عمل حر',      icon: '💻', color: '#a855f7', bg: 'rgba(168,85,247,0.12)' },
  rental:      { label: 'إيجار',       icon: '🏠', color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
  other:       { label: 'أخرى',        icon: '💰', color: '#9ca3af', bg: 'rgba(156,163,175,0.12)' },
};

// ─── Types ────────────────────────────────────────────────────────────────────
type Mode = 'teacher' | 'regular';
type Tab  = 'salary' | 'additional' | 'summary';

interface IncomeSource {
  id: number; name: string; baseSalary: number;
  isTeacher: boolean; teacherGrade: string | null; teacherStep: number | null;
  allowances: number; isActive: boolean;
  calc: { base: number; deduction: number; netBase: number; transport: number; netTotal: number; rate: number };
  netTotal: number;
  teacherSummary: {
    rankName: RankName; level: number; degree: number;
    base: number; deduction: number; netBase: number; transport: number; netTotal: number;
    raise: {
      currentSalary: number; nextSalary: number; raiseAmount: number;
      nextLevel: number; nextDegree: number; isMaxed: boolean;
      raiseYear: number; monthsToRaise: number;
    };
    projection: Array<{ year: number; level: number; degree: number; baseSalary: number; netTotal: number; raise: number }>;
  } | null;
}

interface AddIncome {
  id: number; name: string; type: string; amount: number;
  frequency: string; isActive: boolean; notes: string | null;
  typeLabel: string; monthlyAmount: number;
}

// ─── مكوّن: مؤشر الراتب ──────────────────────────────────────────────────────
function SalaryIndicator({ label, value, color, sub }: { label: string; value: string; color: string; sub?: string }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="num-md" style={{ color }}>{value}</div>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  );
}

// ─── مكوّن: اختيار الرتبة/المستوى/الدرجة ──────────────────────────────────────
function ScaleSelector({
  rankId, level, degree, onChange,
}: {
  rankId: string; level: number; degree: number;
  onChange: (rankId: string, level: number, degree: number) => void;
}) {
  const rankName = RANK_FROM_DB[rankId] as RankName | undefined;
  const totalLevels = rankName ? getLevelCount(rankName) : 0;
  const maxDeg      = rankName ? getMaxDegree(rankName, level) : 6;
  const currentSal  = rankName ? getSalary(rankName, level, degree) : 0;

  return (
    <div className="space-y-5">
      {/* الرتبة */}
      <div>
        <label className="label">الرتبة الوظيفية</label>
        <div className="grid-2">
          {RANK_LIST.map(r => {
            const range = getRankRange(r.name);
            const isActive = rankId === r.id;
            return (
              <button key={r.id}
                className={`rank-btn ${isActive ? 'active' : ''}`}
                onClick={() => onChange(r.id, 1, 1)}>
                <span className="text-sm font-bold"
                  style={{ color: isActive ? 'var(--emerald)' : 'var(--text-primary)' }}>
                  {r.name}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {range.min.toLocaleString('en-US')} — {range.max.toLocaleString('en-US')} ر.س
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* المستوى */}
      <div>
        <label className="label">المستوى داخل الرتبة</label>
        <div className="flex gap-2 flex-wrap">
          {Array.from({ length: totalLevels }, (_, i) => i + 1).map(l => (
            <button key={l}
              onClick={() => onChange(rankId, l, 1)}
              className="btn btn-sm"
              style={{
                background: level === l ? 'var(--indigo-dim)' : 'var(--bg-elevated)',
                color:      level === l ? 'var(--indigo)'     : 'var(--text-muted)',
                border:     `1px solid ${level === l ? 'var(--indigo)' : 'var(--border)'}`,
                minWidth: 52,
              }}>
              م{l}
            </button>
          ))}
        </div>
      </div>

      {/* الدرجة */}
      <div>
        <label className="label">الدرجة الحالية — العلاوة في يناير</label>
        <div className="grid-6">
          {Array.from({ length: maxDeg }, (_, i) => i + 1).map(d => {
            const sal = rankName ? getSalary(rankName, level, d) : 0;
            return (
              <button key={d}
                className={`degree-cell ${degree === d ? 'active' : ''}`}
                title={`درجة ${d}: ${sal.toLocaleString('en-US')} ر.س`}
                onClick={() => onChange(rankId, level, d)}
                style={{ padding: '0.65rem 0' }}>
                {d}
              </button>
            );
          })}
        </div>
        {rankName && (
          <div className="text-xs text-muted text-center mt-2">
            الدرجة {degree} — راتب {SAR(currentSal)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── مكوّن: معاينة الاستقطاعات ───────────────────────────────────────────────
function DeductionPreview({ rankId, level, degree }: { rankId: string; level: number; degree: number }) {
  const rankName = RANK_FROM_DB[rankId] as RankName | undefined;
  if (!rankName) return null;

  const base  = getSalary(rankName, level, degree);
  const calc  = calcPrecise(base);
  const raise = getAnnualRaise(rankName, level, degree);

  return (
    <div className="glass-sm p-5 space-y-4">
      {/* الأرقام الكبيرة */}
      <div className="flex items-end justify-between">
        <div>
          <div className="label">الراتب الأساسي</div>
          <div className="num-lg g-text-emerald">{SAR2(calc.base)}</div>
        </div>
        <div className="text-left">
          <div className="label">الصافي الشهري</div>
          <div className="num-md" style={{ color: 'var(--text-primary)' }}>{SAR2(calc.netTotal)}</div>
        </div>
      </div>

      {/* شريط بصري 90.25% */}
      <div>
        <div className="flex justify-between text-xs mb-2">
          <span className="text-secondary font-semibold">توزيع الراتب</span>
          <span style={{ color: 'var(--negative)' }}>استقطاع {(calc.rate * 100).toFixed(2)}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill"
            style={{ width: `${(1 - calc.rate) * 100}%`, background: 'var(--emerald)' }} />
        </div>
      </div>

      {/* تفاصيل الاستقطاع */}
      <div className="space-y-2 pt-1">
        <div className="deduction-row">
          <span className="text-sm text-muted">الراتب الأساسي</span>
          <span className="text-sm font-semibold text-primary">{SAR2(calc.base)}</span>
        </div>
        <div className="deduction-row">
          <div>
            <div className="text-sm text-muted">استقطاع التأمينات والساند</div>
            <div className="text-xs" style={{ color: 'var(--text-disabled)', marginTop: 2 }}>
              9% تأمينات + 0.75% ساند = 9.75%
            </div>
          </div>
          <span className="text-sm font-semibold" style={{ color: 'var(--negative)' }}>- {SAR2(calc.deduction)}</span>
        </div>
        <div className="deduction-row">
          <span className="text-sm text-muted">صافي بعد الاستقطاع</span>
          <span className="text-sm font-semibold text-secondary">{SAR2(calc.netBase)}</span>
        </div>
        <div className="deduction-row">
          <span className="text-sm text-muted">+ بدل النقل (معفى)</span>
          <span className="text-sm font-semibold" style={{ color: 'var(--info)' }}>+ {SAR(calc.transport)}</span>
        </div>
        <div className="deduction-row" style={{ borderBottom: 'none', paddingTop: '0.75rem', marginTop: '0.25rem', borderTop: '1px solid var(--border)' }}>
          <span className="font-bold text-primary">الصافي الإجمالي</span>
          <span className="num-sm g-text-emerald">{SAR2(calc.netTotal)}</span>
        </div>
      </div>

      {/* علاوة يناير */}
      {!raise.isMaxed ? (
        <div className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.18)' }}>
          <TrendingUp size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
          <div>
            <div className="text-sm font-bold" style={{ color: 'var(--warning)' }}>
              علاوة يناير {raise.raiseYear}: + {SAR(raise.raiseAmount)}
            </div>
            <div className="text-xs text-muted mt-1">
              الراتب بعد العلاوة: {SAR2(raise.nextSalary)} ← صافي: {SAR2(calcPrecise(raise.nextSalary).netTotal)}
              &nbsp;({raise.monthsToRaise} أشهر)
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl p-3 text-sm"
          style={{ background: 'var(--emerald-dim)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <CheckCircle size={16} style={{ color: 'var(--emerald)' }} />
          <span style={{ color: 'var(--emerald)' }}>وصلت للحد الأقصى في هذه الرتبة</span>
        </div>
      )}
    </div>
  );
}

// ─── مكوّن: بطاقة دخل إضافي ──────────────────────────────────────────────────
function AddIncomeCard({ item, onDelete }: { item: AddIncome; onDelete: (id: number) => void }) {
  const meta = TYPE_META[item.type] ?? TYPE_META.other;
  return (
    <div className="income-card">
      <div className="income-icon" style={{ background: meta.bg, fontSize: '1.3rem' }}>
        {meta.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-primary truncate">{item.name}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="badge badge-blue text-xs">{meta.label}</span>
          <span className="text-xs text-muted">
            {item.frequency === 'annual' ? 'سنوي' : 'شهري'}
          </span>
        </div>
      </div>
      <div className="text-left flex-shrink-0">
        <div className="text-sm font-bold" style={{ color: meta.color }}>{SAR(item.amount)}</div>
        {item.frequency === 'annual' && (
          <div className="text-xs text-muted mt-0.5">= {SAR(item.monthlyAmount)} / شهر</div>
        )}
      </div>
      <button className="btn btn-icon btn-danger btn-sm"
        onClick={() => onDelete(item.id)}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}

// ─── مكوّن: توقعات 5 سنوات ────────────────────────────────────────────────────
function ProjectionChart({ rankName, level, degree }: { rankName: RankName; level: number; degree: number }) {
  const data = simulate5Years(rankName, level, degree).map(y => ({
    name: String(y.year),
    راتب_أساسي: y.baseSalary,
    صافي_شهري: y.netTotal,
    raise: y.raise,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{
        background: '#0d0e1a',
        border: '1px solid var(--border-strong)',
        borderRadius: 12,
        padding: '0.75rem 1rem',
      }}>
        <div className="text-sm font-bold text-primary mb-2">{label}</div>
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex items-center gap-3 text-xs mb-1">
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
            <span className="text-muted">{p.name}:</span>
            <span className="font-semibold text-primary">{SAR(p.value)}</span>
          </div>
        ))}
        {payload[0]?.payload.raise > 0 && (
          <div className="text-xs mt-2" style={{ color: 'var(--warning)' }}>
            ↑ علاوة يناير: +{SAR(payload[0].payload.raise)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="label mb-4">مسار الراتب — 5 سنوات</div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 10, right: 0, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="gBase"  x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false}
            tickFormatter={v => (v / 1000).toFixed(0) + 'k'} width={38} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="راتب_أساسي" name="الأساسي"
            stroke="#6366f1" strokeWidth={2} fill="url(#gBase)" dot={false} />
          <Area type="monotone" dataKey="صافي_شهري" name="الصافي"
            stroke="#10b981" strokeWidth={3} fill="url(#gNet)"
            dot={{ fill: '#10b981', r: 4, strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── الصفحة الرئيسية ──────────────────────────────────────────────────────────
export default function IncomePage() {
  const [tab, setTab] = useState<Tab>('salary');
  const [sources, setSources]     = useState<IncomeSource[]>([]);
  const [addIncomes, setAddIncomes] = useState<AddIncome[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showSalaryForm, setShowSalaryForm] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId]       = useState<number | null>(null);

  // ─── Teacher form state ─────────────────────────────────────────────────────
  const [mode, setMode]       = useState<Mode>('teacher');
  const [rankId, setRankId]   = useState('practitioner');
  const [level, setLevel]     = useState(1);
  const [degree, setDegree]   = useState(1);
  const [srcName, setSrcName] = useState('راتبي الأساسي');
  const [allowances, setAllowances] = useState(0);
  // Regular employee
  const [regularSalary, setRegularSalary] = useState(0);
  const [bonusMonth, setBonusMonth]       = useState<number | null>(null);
  const [bonusPct, setBonusPct]           = useState(0);

  // ─── Additional income form ─────────────────────────────────────────────────
  const [addName, setAddName]     = useState('');
  const [addType, setAddType]     = useState('gov_support');
  const [addAmount, setAddAmount] = useState(0);
  const [addFreq, setAddFreq]     = useState('monthly');
  const [addNotes, setAddNotes]   = useState('');

  const load = async () => {
    setLoading(true);
    const [s, a] = await Promise.all([
      fetch('/api/income').then(r => r.json()),
      fetch('/api/additional-income').then(r => r.json()),
    ]);
    setSources(Array.isArray(s) ? s : []);
    setAddIncomes(Array.isArray(a) ? a : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // ─── Derived totals ─────────────────────────────────────────────────────────
  const teacherSource = sources.find(s => s.isTeacher && s.teacherSummary);
  const netSalary     = sources.filter(s => s.isActive).reduce((sum, s) => sum + s.netTotal, 0);
  const monthlyAdd    = addIncomes.filter(a => a.isActive).reduce((sum, a) => sum + a.monthlyAmount, 0);
  const totalLiquidity = netSalary + monthlyAdd;

  // 50/30/20
  const needs   = totalLiquidity * 0.50;
  const wants   = totalLiquidity * 0.30;
  const savings = totalLiquidity * 0.20;

  // ─── Save salary ─────────────────────────────────────────────────────────────
  const handleSalaryChange = (rid: string, lv: number, dg: number) => {
    setRankId(rid);
    setLevel(lv);
    setDegree(dg);
  };

  const saveSalary = async () => {
    const packedStep = packPos(level, degree);
    const payload = {
      id: editId,
      name: srcName,
      isTeacher: mode === 'teacher',
      teacherGrade: mode === 'teacher' ? rankId : null,
      teacherStep:  mode === 'teacher' ? packedStep : null,
      allowances,
      baseSalary:  mode === 'regular' ? regularSalary : 0,
      bonusMonth:  mode === 'regular' ? bonusMonth : null,
      bonusPct:    mode === 'regular' ? bonusPct : 0,
    };
    await fetch('/api/income', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setShowSalaryForm(false);
    setEditId(null);
    load();
  };

  const deleteSalary = async (id: number) => {
    if (!confirm('حذف هذا المصدر؟')) return;
    await fetch(`/api/income?id=${id}`, { method: 'DELETE' });
    load();
  };

  const openEdit = (s: IncomeSource) => {
    setSrcName(s.name);
    setMode(s.isTeacher ? 'teacher' : 'regular');
    setAllowances(s.allowances || 0);
    if (s.isTeacher && s.teacherGrade && s.teacherStep && s.teacherStep > 100) {
      const dbKey = String(s.teacherGrade);
      setRankId(dbKey in RANK_FROM_DB ? dbKey : 'practitioner');
      const { level: lv, degree: dg } = unpackPos(s.teacherStep);
      setLevel(lv);
      setDegree(dg);
    } else {
      setRegularSalary(s.baseSalary);
      setBonusMonth(s.baseSalary ?? null);
      setBonusPct(0);
    }
    setEditId(s.id);
    setShowSalaryForm(true);
  };

  // ─── Save additional income ───────────────────────────────────────────────
  const saveAdditional = async () => {
    await fetch('/api/additional-income', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: addName, type: addType, amount: addAmount, frequency: addFreq, notes: addNotes }),
    });
    setShowAddForm(false);
    setAddName(''); setAddAmount(0); setAddNotes('');
    load();
  };

  const deleteAdditional = async (id: number) => {
    if (!confirm('حذف هذا المصدر؟')) return;
    await fetch(`/api/additional-income?id=${id}`, { method: 'DELETE' });
    load();
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="page-wrap space-y-8">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.75rem', marginBottom:'0.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>الدخل والرواتب</h1>
          <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:3 }}>محرك رواتب المعلمين — معادلة 9.75% الدقيقة + مصادر دخل متعددة</p>
        </div>
        <div style={{ display:'flex', gap:'0.5rem' }}>
          <button className="btn btn-secondary btn-sm"
            onClick={() => { setShowAddForm(true); setTab('additional'); }}>
            <Plus size={15} /> دخل إضافي
          </button>
          <button className="btn btn-primary btn-sm"
            onClick={() => { setShowSalaryForm(true); setEditId(null); }}>
            <Plus size={15} /> إضافة راتب
          </button>
        </div>
      </div>

      {/* إجمالي السيولة — Hero Card */}
      {!loading && totalLiquidity > 0 && (
        <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.375rem', position:'relative', overflow:'hidden' }} className="fade-in">
          <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg,#6366f1,transparent)' }} />
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
            <div>
              <div className="label mb-2">إجمالي السيولة الشهرية</div>
              <div className="num-xl g-text-emerald">{SAR2(totalLiquidity)}</div>
              <div className="text-sm text-muted mt-2">
                {SAR2(netSalary)} راتب صافي
                {monthlyAdd > 0 && <> + {SAR2(monthlyAdd)} دخل إضافي</>}
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap:'0.75rem' }}>
              <div style={{ textAlign:'center', padding:'0.875rem 1rem', borderRadius:10, background:'rgba(52,211,153,0.08)', border:'1px solid rgba(52,211,153,0.15)' }}>
                <div className="label">ضروريات (50%)</div>
                <div className="num-sm text-emerald">{SAR(needs)}</div>
              </div>
              <div style={{ textAlign:'center', padding:'0.875rem 1rem', borderRadius:10, background:'rgba(99,102,241,0.08)', border:'1px solid rgba(99,102,241,0.15)' }}>
                <div className="label">كماليات (30%)</div>
                <div className="num-sm" style={{ color:'var(--accent)' }}>{SAR(wants)}</div>
              </div>
              <div style={{ textAlign:'center', padding:'0.875rem 1rem', borderRadius:10, background:'rgba(251,191,36,0.08)', border:'1px solid rgba(251,191,36,0.15)' }}>
                <div className="label">ادخار (20%)</div>
                <div className="num-sm" style={{ color:'var(--warning)' }}>{SAR(savings)}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tab-list mb-6">
        {([['salary','إعداد الراتب'], ['additional','دخل إضافي'], ['summary','ملخص وتوقعات']] as const).map(([t, label]) => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {label}
            {t === 'additional' && addIncomes.length > 0 && (
              <span className="badge badge-green" style={{ marginRight: 6, padding: '0.1rem 0.4rem', fontSize: '0.65rem' }}>
                {addIncomes.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tab: إعداد الراتب ─────────────────────────────────────────────────── */}
      {tab === 'salary' && (
        <div className="slide-up">
          {loading ? (
            <div className="empty-state">
              <div className="skeleton" style={{ width: 200, height: 24 }} />
            </div>
          ) : sources.length === 0 ? (
            <div className="glass empty-state">
              <div className="icon-box icon-box-lg icon-box-emerald rounded-2xl" style={{ fontSize: '1.5rem' }}>🎓</div>
              <h3>لا توجد بيانات راتب بعد</h3>
              <p>أضف راتبك من سلم المعلمين الحكوميين أو أدخل راتبك يدوياً</p>
              <button className="btn btn-primary"
                onClick={() => setShowSalaryForm(true)}>
                <Plus size={16} /> إضافة الراتب الآن
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {sources.map(s => (
                <div key={s.id} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.375rem' }} className="fade-in">
                  <div className="flex items-start justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className={`icon-box icon-box-md rounded-xl ${s.isTeacher ? 'icon-box-emerald' : 'icon-box-indigo'}`}>
                        {s.isTeacher ? <GraduationCap size={20} /> : <Briefcase size={20} />}
                      </div>
                      <div>
                        <div className="font-bold text-primary">{s.name}</div>
                        <div className="text-xs text-muted mt-0.5">
                          {s.isTeacher && s.teacherSummary
                            ? `${s.teacherSummary.rankName} — م${s.teacherSummary.level} د${s.teacherSummary.degree}`
                            : 'موظف قطاع خاص'
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(s)}>
                        <Pencil size={14} />
                      </button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteSalary(s.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* الأرقام المالية */}
                  <div className="grid-3 gap-4 mb-5">
                    <SalaryIndicator label="الراتب الأساسي" value={SAR2(s.baseSalary)} color="var(--text-primary)" />
                    <SalaryIndicator label="الاستقطاع (9.75%)" value={`- ${SAR2(s.calc.deduction)}`} color="var(--negative)" />
                    <SalaryIndicator label="الصافي الشهري" value={SAR2(s.netTotal)} color="var(--emerald)" />
                  </div>

                  {/* شريط الاستقطاع */}
                  <div className="progress-track mb-4">
                    <div className="progress-fill"
                      style={{ width: `${(1 - s.calc.rate) * 100}%`, background: 'linear-gradient(90deg, var(--emerald), #34d399)' }} />
                  </div>

                  {/* علاوة يناير */}
                  {s.teacherSummary && !s.teacherSummary.raise.isMaxed && (
                    <div className="flex items-center gap-3 rounded-xl p-3"
                      style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.15)' }}>
                      <TrendingUp size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                      <div className="text-sm">
                        <span style={{ color: 'var(--warning)', fontWeight: 700 }}>
                          علاوة يناير {s.teacherSummary.raise.raiseYear}: +{SAR(s.teacherSummary.raise.raiseAmount)}
                        </span>
                        <span className="text-muted" style={{ marginRight: 8 }}>
                          ({s.teacherSummary.raise.monthsToRaise} أشهر)
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: دخل إضافي ────────────────────────────────────────────────────── */}
      {tab === 'additional' && (
        <div className="slide-up">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="section-title mb-0">مصادر الدخل الإضافية</div>
              {monthlyAdd > 0 && (
                <div className="text-xs text-muted mt-1">
                  إجمالي شهري: <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>{SAR2(monthlyAdd)}</span>
                </div>
              )}
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddForm(true)}>
              <Plus size={15} /> إضافة مصدر
            </button>
          </div>

          {addIncomes.length === 0 ? (
            <div className="glass empty-state">
              <span style={{ fontSize: '2rem' }}>💸</span>
              <h3>لا يوجد دخل إضافي مسجَّل</h3>
              <p>أضف مصادر دخلك الأخرى: دعم حكومي، أسهم، تجارة، إيجار…</p>
              <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                <Plus size={16} /> إضافة مصدر دخل
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {addIncomes.map(a => (
                <AddIncomeCard key={a.id} item={a} onDelete={deleteAdditional} />
              ))}

              {/* ملخص */}
              <div className="glass-sm p-4 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted font-semibold">إجمالي الدخل الإضافي الشهري</span>
                  <span className="num-sm g-text-emerald">{SAR2(monthlyAdd)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: ملخص وتوقعات ─────────────────────────────────────────────────── */}
      {tab === 'summary' && (
        <div className="slide-up space-y-5">
          {/* توزيع 50/30/20 */}
          {totalLiquidity > 0 && (
            <div className="glass p-6">
              <div className="section-title">توزيع الميزانية — قاعدة 50/30/20</div>
              <div className="space-y-4">
                {[
                  { label: 'الضروريات (50%)', val: needs,   color: 'var(--emerald)',  w: '50%', icon: '🏠' },
                  { label: 'الكماليات (30%)', val: wants,   color: 'var(--indigo)',   w: '30%', icon: '🎭' },
                  { label: 'الادخار (20%)',   val: savings, color: 'var(--warning)',  w: '20%', icon: '💎' },
                ].map(({ label, val, color, w, icon }) => (
                  <div key={label}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span>{icon}</span>
                        <span className="text-sm font-semibold text-secondary">{label}</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color }}>{SAR(val)}</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: w, background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5-Year Projection */}
          {teacherSource?.teacherSummary ? (
            <div className="glass p-6">
              <ProjectionChart
                rankName={teacherSource.teacherSummary.rankName}
                level={teacherSource.teacherSummary.level}
                degree={teacherSource.teacherSummary.degree}
              />

              {/* جدول السنوات */}
              <div className="mt-5 space-y-2">
                {teacherSource.teacherSummary.projection.map((y, i) => (
                  <div key={y.year} className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: i === 0 ? 'var(--emerald-dim)' : 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-3">
                      <div className="text-xs font-bold rounded-lg px-2 py-1"
                        style={{ background: 'var(--bg-card)', color: i === 0 ? 'var(--emerald)' : 'var(--text-muted)' }}>
                        {y.year}
                      </div>
                      <div className="text-xs text-muted">م{y.level} د{y.degree}</div>
                      {y.raise > 0 && (
                        <span className="badge badge-yellow text-xs">+{SAR(y.raise)}</span>
                      )}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold" style={{ color: i === 0 ? 'var(--emerald)' : 'var(--text-primary)' }}>
                        {SAR(y.netTotal)}
                      </div>
                      <div className="text-xs text-muted">أساسي: {SAR(y.baseSalary)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass empty-state">
              <BarChart3 size={32} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
              <h3>أضف بيانات الراتب أولاً</h3>
              <p>سيظهر هنا توقع الراتب لـ 5 سنوات بناءً على سلم الترقيات</p>
            </div>
          )}
        </div>
      )}

      {/* ═══ Modal: إضافة/تعديل الراتب ════════════════════════════════════════ */}
      {showSalaryForm && (
        <div className="overlay" onClick={e => { if (e.target === e.currentTarget) setShowSalaryForm(false); }}>
          <div className="modal" style={{ maxWidth: 680 }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-primary">
                {editId ? 'تعديل الراتب' : 'إضافة راتب'}
              </h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowSalaryForm(false)}>✕</button>
            </div>

            {/* اسم المصدر */}
            <div className="mb-5">
              <label className="label">اسم المصدر</label>
              <input type="text" value={srcName} onChange={e => setSrcName(e.target.value)} />
            </div>

            {/* نوع الدخل */}
            <div className="tab-list mb-5">
              <button className={`tab-btn ${mode === 'teacher' ? 'active' : ''}`}
                onClick={() => setMode('teacher')}>
                <GraduationCap size={15} style={{ display: 'inline', marginLeft: 6 }} />
                معلم عقود
              </button>
              <button className={`tab-btn ${mode === 'regular' ? 'active' : ''}`}
                onClick={() => setMode('regular')}>
                <Briefcase size={15} style={{ display: 'inline', marginLeft: 6 }} />
                موظف آخر
              </button>
            </div>

            {mode === 'teacher' ? (
              <div className="space-y-5">
                <ScaleSelector rankId={rankId} level={level} degree={degree} onChange={handleSalaryChange} />
                <DeductionPreview rankId={rankId} level={level} degree={degree} />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="label">الراتب الأساسي (ر.س)</label>
                  <input type="number" value={regularSalary}
                    onChange={e => setRegularSalary(Number(e.target.value))} />
                </div>
                <div className="grid-2">
                  <div>
                    <label className="label">شهر العلاوة</label>
                    <select value={bonusMonth ?? ''} onChange={e => setBonusMonth(e.target.value ? Number(e.target.value) : null)}>
                      <option value="">بدون علاوة</option>
                      {['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
                        .map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">نسبة العلاوة %</label>
                    <input type="number" value={bonusPct} onChange={e => setBonusPct(Number(e.target.value))} />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6 pt-5 border-t">
              <button className="btn btn-ghost" onClick={() => setShowSalaryForm(false)}>إلغاء</button>
              <button className="btn btn-primary" onClick={saveSalary}>
                <CheckCircle size={16} /> حفظ الراتب
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Modal: إضافة دخل إضافي ════════════════════════════════════════════ */}
      {showAddForm && (
        <div className="overlay" onClick={e => { if (e.target === e.currentTarget) setShowAddForm(false); }}>
          <div className="modal" style={{ maxWidth: 480 }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-primary">إضافة مصدر دخل إضافي</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddForm(false)}>✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">اسم المصدر</label>
                <input type="text" placeholder="مثال: دعم سكن، أرباح أسهم…"
                  value={addName} onChange={e => setAddName(e.target.value)} />
              </div>
              <div>
                <label className="label">النوع</label>
                <div className="grid-3">
                  {Object.entries(TYPE_META).map(([key, meta]) => (
                    <button key={key}
                      onClick={() => setAddType(key)}
                      className="flex flex-col items-center gap-1 p-3 rounded-xl transition"
                      style={{
                        background: addType === key ? meta.bg : 'var(--bg-elevated)',
                        border: `1px solid ${addType === key ? meta.color : 'var(--border)'}`,
                        cursor: 'pointer',
                      }}>
                      <span style={{ fontSize: '1.2rem' }}>{meta.icon}</span>
                      <span className="text-xs font-semibold" style={{ color: addType === key ? meta.color : 'var(--text-muted)' }}>
                        {meta.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <label className="label">المبلغ (ر.س)</label>
                  <input type="number" value={addAmount} onChange={e => setAddAmount(Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">التكرار</label>
                  <select value={addFreq} onChange={e => setAddFreq(e.target.value)}>
                    <option value="monthly">شهري</option>
                    <option value="annual">سنوي</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">ملاحظات (اختياري)</label>
                <input type="text" value={addNotes} onChange={e => setAddNotes(e.target.value)} />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-5 border-t">
              <button className="btn btn-ghost" onClick={() => setShowAddForm(false)}>إلغاء</button>
              <button className="btn btn-primary" onClick={saveAdditional} disabled={!addName || !addAmount}>
                <Plus size={16} /> إضافة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


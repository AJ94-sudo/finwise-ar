'use client';

import { useState, useEffect, useMemo } from 'react';
import { Flame, TrendingUp, Target, Save, Info, AlertCircle, Briefcase, Coffee, Crown, ShieldAlert } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function FirePage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ currentNetWorth: 0, monthlyIncome: 0, monthlyExpenses: 0 });
  const [fireType, setFireType] = useState<'standard' | 'lean' | 'fat' | 'barista'>('standard');

  // User configurable assumptions
  const [assumptions, setAssumptions] = useState({
    annualReturn: 8, // 8%
    inflationRate: 3, // 3%
    safeWithdrawalRate: 4, // 4% Rule
    currentAge: 30,
    targetRetirementAge: 60, // سن التقاعد التقليدي
    baristaIncome: 0, // Income from part-time job during FIRE
  });

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(res => {
        if (res.data) {
          const totalIncome = res.data.overview.monthlyIncome || 0;
          const totalExpenses = res.data.overview.totalBudget || 0;
          const savings = (res.data.overview.projectsTotal || 0) + (res.data.overview.emergencyFund || 0);
          const debts = res.data.overview.totalDebt || 0;
          
          setData({
            currentNetWorth: Math.max(0, savings - debts),
            monthlyIncome: totalIncome || 15000,
            monthlyExpenses: totalExpenses || 8000,
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setData({ currentNetWorth: 50000, monthlyIncome: 15000, monthlyExpenses: 8000 });
        setLoading(false);
      });
  }, []);

  const handleDataChange = (key: keyof typeof data, val: number) => setData({ ...data, [key]: val });
  const handleAssumptionChange = (key: keyof typeof assumptions, val: number) => setAssumptions({ ...assumptions, [key]: val });

  // Calculation Logic with Monthly Compounding
  const results = useMemo(() => {
    const monthlySavings = data.monthlyIncome - data.monthlyExpenses;
    
    // Adjust target expenses based on FIRE type
    let targetMonthlyExpenses = data.monthlyExpenses;
    if (fireType === 'lean') targetMonthlyExpenses *= 0.7; // 70% of current expenses
    if (fireType === 'fat') targetMonthlyExpenses *= 1.5;  // 150% of current expenses
    
    // For Barista FIRE, reduce the amount we need from our portfolio by our part-time income
    if (fireType === 'barista') {
      targetMonthlyExpenses = Math.max(0, targetMonthlyExpenses - assumptions.baristaIncome);
    }

    const annualTargetExpenses = targetMonthlyExpenses * 12;
    
    // Real Return Calculation: (1+R)/(1+I) - 1
    const nominalReturn = assumptions.annualReturn / 100;
    const inflation = assumptions.inflationRate / 100;
    const realAnnualReturn = (1 + nominalReturn) / (1 + inflation) - 1;
    const realMonthlyReturn = Math.pow(1 + realAnnualReturn, 1 / 12) - 1;
    
    // FIRE Number: Annual Target Expenses / Safe Withdrawal Rate
    const fireNumber = annualTargetExpenses / (assumptions.safeWithdrawalRate / 100);
    
    let netWorth = data.currentNetWorth;
    let months = 0;
    const maxMonths = 60 * 12; // 60 years max
    
    const chartData = [];
    
    chartData.push({
      age: assumptions.currentAge,
      netWorth: Math.round(netWorth),
      fireNumber: Math.round(fireNumber)
    });

    // Record every year for the chart
    while (netWorth < fireNumber && months < maxMonths) {
      months++;
      // Compound monthly
      netWorth = (netWorth + monthlySavings) * (1 + realMonthlyReturn);
      
      if (months % 12 === 0) {
        chartData.push({
          age: assumptions.currentAge + (months / 12),
          netWorth: Math.round(netWorth),
          fireNumber: Math.round(fireNumber)
        });
      }
    }

    // Ensure final point is recorded if it wasn't a perfect year
    if (months % 12 !== 0 && months < maxMonths) {
      chartData.push({
        age: assumptions.currentAge + (months / 12),
        netWorth: Math.round(netWorth),
        fireNumber: Math.round(fireNumber)
      });
    }

    const yearsToFire = months / 12;
    const fireAge = assumptions.currentAge + yearsToFire;
    const achievable = months < maxMonths && monthlySavings > 0;
    const savedYears = assumptions.targetRetirementAge - fireAge;

    return { fireNumber, yearsToFire, fireAge, chartData, achievable, monthlySavings, targetMonthlyExpenses, savedYears };
  }, [data, assumptions, fireType]);

  if (loading) return <div className="page-wrap"><div className="text-center py-20 text-muted">جارٍ تحميل وتدقيق البيانات...</div></div>;

  return (
    <div className="page-wrap fade-in space-y-6">
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>حاسبة الاستقلال المالي (FIRE) 🔥</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>احسب متى يمكنك التقاعد مبكراً بناءً على أرقام دقيقة وحسابات مركبة.</p>
        </div>
      </header>

      {/* FIRE Types Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: 'standard', label: 'التقاعد العادي', icon: Target, desc: '100% من نفقاتك' },
          { id: 'lean', label: 'التقاعد الاقتصادي (Lean)', icon: Coffee, desc: '70% من نفقاتك' },
          { id: 'fat', label: 'التقاعد الفاخر (Fat)', icon: Crown, desc: '150% من نفقاتك' },
          { id: 'barista', label: 'التقاعد الجزئي (Barista)', icon: Briefcase, desc: 'مع عمل جزئي' },
        ].map(type => {
          const isActive = fireType === type.id;
          return (
            <button
              key={type.id}
              onClick={() => setFireType(type.id as any)}
              className="relative p-4 rounded-xl border transition-all text-right flex-shrink-0 min-w-[200px]"
              style={{
                background: isActive ? 'var(--bg-elevated)' : 'transparent',
                borderColor: isActive ? 'var(--accent)' : 'var(--border)',
                boxShadow: isActive ? '0 4px 12px rgba(139, 92, 246, 0.1)' : 'none'
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <type.icon size={18} style={{ color: isActive ? 'var(--accent)' : 'var(--text-muted)' }} />
                <span className="font-bold text-sm" style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-muted)' }}>{type.label}</span>
              </div>
              <div className="text-xs text-muted">{type.desc}</div>
            </button>
          )
        })}
      </div>

      <div className="grid-1-3" style={{ gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Left Column: Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Section 1: Financials */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <TrendingUp size={18} className="text-indigo" /> وضعك المالي الحالي
            </h3>
            
            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label text-xs">صافي الثروة الحالي (ر.س)</label>
                <input type="number" value={data.currentNetWorth || ''} onChange={e => handleDataChange('currentNetWorth', +e.target.value)} className="w-full" />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label text-xs">الدخل الشهري</label>
                  <input type="number" value={data.monthlyIncome || ''} onChange={e => handleDataChange('monthlyIncome', +e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">النفقات الشهرية</label>
                  <input type="number" value={data.monthlyExpenses || ''} onChange={e => handleDataChange('monthlyExpenses', +e.target.value)} />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '12px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted">معدل الادخار:</span>
                <span className="font-bold text-success">
                  {data.monthlyIncome > 0 ? Math.round(((data.monthlyIncome - data.monthlyExpenses) / data.monthlyIncome) * 100) : 0}%
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">الاستثمار الشهري:</span>
                <span className="font-bold text-primary">
                  {(data.monthlyIncome - data.monthlyExpenses).toLocaleString()} ر.س
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Assumptions */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <Target size={18} className="text-warning" /> المتغيرات (الافتراضات)
            </h3>
            
            <div className="space-y-4">
              <div className="form-group">
                <label className="form-label text-xs flex items-center justify-between">
                  <span>عمرك الحالي</span>
                </label>
                <input type="number" value={assumptions.currentAge} onChange={e => handleAssumptionChange('currentAge', +e.target.value)} />
              </div>

              {fireType === 'barista' && (
                <div className="form-group relative">
                  <label className="form-label text-xs flex items-center justify-between text-accent">
                    <span>دخل العمل الجزئي وقت التقاعد (ر.س)</span>
                  </label>
                  <input type="number" value={assumptions.baristaIncome || ''} onChange={e => handleAssumptionChange('baristaIncome', +e.target.value)} style={{ borderColor: 'var(--accent)' }} />
                  <div className="text-[10px] text-muted mt-1 flex items-start gap-1">
                    <Info size={12} className="shrink-0 mt-0.5" /> هذا الدخل سيقلل من المبلغ المطلوب سحبه من محفظتك.
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label text-xs flex items-center justify-between">
                  <span>سن التقاعد المستهدف (التقليدي)</span>
                </label>
                <input type="number" value={assumptions.targetRetirementAge} onChange={e => handleAssumptionChange('targetRetirementAge', +e.target.value)} />
              </div>

              <div className="p-3 rounded-lg border border-border/50 bg-black/5 space-y-3">
                <div className="form-group">
                  <label className="form-label text-xs flex items-center justify-between">
                    <span>معدل العائد السنوي المتوقع (%)</span>
                  </label>
                  <input type="number" step="0.1" value={assumptions.annualReturn} onChange={e => handleAssumptionChange('annualReturn', +e.target.value)} />
                  <div className="text-[10px] text-muted mt-1 flex items-start gap-1">
                    <Info size={12} className="shrink-0 mt-0.5" /> متوسط عائد الأسهم التاريخي 7-10%. المحفظة المحافظة (5-6%).
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label text-xs flex items-center justify-between">
                    <span>معدل التضخم السنوي (%)</span>
                  </label>
                  <input type="number" step="0.1" value={assumptions.inflationRate} onChange={e => handleAssumptionChange('inflationRate', +e.target.value)} />
                  <div className="text-[10px] text-muted mt-1 flex items-start gap-1">
                    <ShieldAlert size={12} className="shrink-0 mt-0.5" /> التضخم يأكل من قوتك الشرائية. نستخدم المعادلة الدقيقة للخصم.
                  </div>
                </div>
              </div>

              <div className="form-group border-t border-border pt-4">
                <label className="form-label text-xs flex items-center justify-between">
                  <span>نسبة السحب الآمن (SWR) (%)</span>
                </label>
                <input type="number" step="0.1" value={assumptions.safeWithdrawalRate} onChange={e => handleAssumptionChange('safeWithdrawalRate', +e.target.value)} />
                <div className="text-[10px] text-muted mt-1 leading-relaxed">
                  قاعدة 4% تعني أنك تسحب 4% من ثروتك سنوياً دون أن تنفد (في الغالب). لتقاعد أكثر أماناً استخدم 3.5% أو 3%.
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Results & Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="card text-center" style={{ borderTop: '3px solid var(--accent)', padding: '1.5rem' }}>
              <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>الرقم المطلوب للتقاعد (الهدف)</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>{results.fireNumber.toLocaleString(undefined, {maximumFractionDigits: 0})} <span style={{ fontSize: '1rem', fontWeight: 400 }}>ر.س</span></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{results.targetMonthlyExpenses.toLocaleString()} ر.س نفقات شهرية</div>
            </div>

            <div className="card text-center" style={{ borderTop: '3px solid var(--warning)', padding: '1.5rem' }}>
              <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>السن المتوقع للتقاعد</div>
              {results.achievable ? (
                <>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--warning)' }}>{results.fireAge.toFixed(1)} <span style={{ fontSize: '1rem', fontWeight: 400 }}>سنة</span></div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>بعد {results.yearsToFire.toFixed(1)} سنوات من الآن</div>
                  {results.savedYears > 0 && (
                    <div className="mt-3 inline-block badge-green">
                      ستتقاعد مبكراً بـ {results.savedYears.toFixed(1)} سنوات! 🎉
                    </div>
                  )}
                </>
              ) : (
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--danger)', padding: '0.5rem 0' }}>مستحيل حالياً</div>
              )}
            </div>
          </div>

          {/* Chart */}
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>مسار نمو الثروة (شهري مركب)</h3>
            {results.monthlySavings <= 0 ? (
              <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', color: 'var(--text-muted)' }}>
                <AlertCircle size={48} style={{ color: 'var(--danger)', opacity: 0.5 }} />
                <p>نفقاتك تتجاوز أو تساوي دخلك. لا يمكن حساب التقاعد بدون وجود ادخار.</p>
              </div>
            ) : (
              <div style={{ height: 400, width: '100%' }} dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={results.chartData} margin={{ top: 20, right: 10, left: 30, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
                    <XAxis 
                      dataKey="age" 
                      stroke="var(--text-muted)" 
                      fontSize={11} 
                      tickFormatter={(val) => `Age ${Math.round(val)}`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="var(--text-muted)" 
                      fontSize={11}
                      tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <RechartsTooltip 
                      formatter={(value: any) => [`${value.toLocaleString(undefined, {maximumFractionDigits:0})} ر.س`, 'الثروة المتوقعة']}
                      labelFormatter={(label) => `العمر: ${Number(label).toFixed(1)}`}
                      contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text-primary)', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)' }}
                      itemStyle={{ color: 'var(--accent)', fontWeight: 'bold' }}
                    />
                    
                    <ReferenceLine y={results.fireNumber} label={{ position: 'top', value: '🔥 رقم الاستقلال المالي', fill: 'var(--warning)', fontSize: 11, fontWeight: 700 }} stroke="var(--warning)" strokeDasharray="4 4" strokeWidth={2} />
                    
                    <Area 
                      type="monotone" 
                      dataKey="netWorth" 
                      stroke="var(--accent)" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorNetWorth)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="card" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)', padding: '1.25rem' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent)', fontWeight: 700, fontSize: '0.9rem' }}>
                <Target size={16} /> المبدأ العلمي للرقم
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                الرقم المطلوب يتم حسابه كالتالي: (المصروفات المستهدفة السنوية ÷ نسبة السحب الآمن). بناءً على دراسة Trinity، سحب 4% سنوياً من محفظة متنوعة يضمن عدم نفاذ المال لمدة 30+ سنة.
              </p>
            </div>
            
            <div className="card" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)', padding: '1.25rem' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent)', fontWeight: 700, fontSize: '0.9rem' }}>
                <TrendingUp size={16} /> كيف يتم حساب النمو؟
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                نستخدم الفائدة المركبة الشهرية الدقيقة بدلاً من السنوية البسيطة. ونخصم التضخم من العائد للحصول على "القوة الشرائية الحقيقية" في المستقبل، بحيث يكون الرقم المطلوب حقيقياً بمعايير اليوم.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

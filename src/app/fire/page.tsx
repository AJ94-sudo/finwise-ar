'use client';

import { useState, useEffect, useMemo } from 'react';
import { Flame, TrendingUp, Target, Save, Info, AlertCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function FirePage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ currentNetWorth: 0, monthlyIncome: 0, monthlyExpenses: 0 });

  // User configurable assumptions
  const [assumptions, setAssumptions] = useState({
    annualReturn: 7, // 7%
    inflationRate: 2.5, // 2.5%
    safeWithdrawalRate: 4, // 4% Rule
    currentAge: 30,
  });

  useEffect(() => {
    // Fetch user's financial overview to pre-fill the calculator
    fetch('/api/analytics')
      .then(r => r.json())
      .then(res => {
        if (res.data) {
          const totalIncome = res.data.overview.monthlyIncome || 0;
          const totalExpenses = res.data.overview.totalBudget || 0;
          // Approximate net worth from projects + emergency minus debt
          const savings = (res.data.overview.projectsTotal || 0) + (res.data.overview.emergencyFund || 0);
          const debts = res.data.overview.totalDebt || 0;
          
          setData({
            currentNetWorth: Math.max(0, savings - debts),
            monthlyIncome: totalIncome,
            monthlyExpenses: totalExpenses,
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleDataChange = (key: keyof typeof data, val: number) => setData({ ...data, [key]: val });
  const handleAssumptionChange = (key: keyof typeof assumptions, val: number) => setAssumptions({ ...assumptions, [key]: val });

  // Calculation Logic
  const results = useMemo(() => {
    const annualExpenses = data.monthlyExpenses * 12;
    const annualSavings = (data.monthlyIncome - data.monthlyExpenses) * 12;
    
    // FIRE Number: Annual Expenses / Safe Withdrawal Rate
    const fireNumber = annualExpenses / (assumptions.safeWithdrawalRate / 100);
    
    let netWorth = data.currentNetWorth;
    let years = 0;
    const maxYears = 60;
    const realReturnRate = (assumptions.annualReturn - assumptions.inflationRate) / 100;
    const chartData = [];
    
    chartData.push({
      age: assumptions.currentAge,
      netWorth: Math.round(netWorth),
      fireNumber: Math.round(fireNumber)
    });

    while (netWorth < fireNumber && years < maxYears) {
      years++;
      // Compound interest on existing net worth + new savings
      netWorth = (netWorth + annualSavings) * (1 + realReturnRate);
      
      chartData.push({
        age: assumptions.currentAge + years,
        netWorth: Math.round(netWorth),
        fireNumber: Math.round(fireNumber)
      });
    }

    const fireAge = assumptions.currentAge + years;
    const achievable = years < maxYears && annualSavings > 0;

    return { fireNumber, years, fireAge, chartData, achievable, annualSavings };
  }, [data, assumptions]);

  if (loading) return <div className="page-wrap"><div className="card">جاري التحميل...</div></div>;

  return (
    <div className="page-wrap">
      <header className="page-header">
        <div>
          <h1>حاسبة الاستقلال المالي (FIRE) 🔥</h1>
          <p>احسب متى يمكنك التقاعد مبكراً بناءً على معدل ادخارك واستثماراتك.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Left Column: Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} className="text-indigo" /> وضعك الحالي
            </h3>
            
            <div className="form-group">
              <label>صافي الثروة الحالي (ر.س)</label>
              <input type="number" value={data.currentNetWorth || ''} onChange={e => handleDataChange('currentNetWorth', +e.target.value)} />
            </div>
            <div className="form-group">
              <label>الدخل الشهري (ر.س)</label>
              <input type="number" value={data.monthlyIncome || ''} onChange={e => handleDataChange('monthlyIncome', +e.target.value)} />
            </div>
            <div className="form-group">
              <label>النفقات الشهرية (ر.س)</label>
              <input type="number" value={data.monthlyExpenses || ''} onChange={e => handleDataChange('monthlyExpenses', +e.target.value)} />
            </div>
            
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: '8px', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span className="text-muted">معدل الادخار الشهري:</span>
                <span className="text-success font-bold">
                  {data.monthlyIncome > 0 ? Math.round(((data.monthlyIncome - data.monthlyExpenses) / data.monthlyIncome) * 100) : 0}%
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">المبلغ المدخر:</span>
                <span className="text-primary font-bold">
                  {(data.monthlyIncome - data.monthlyExpenses).toLocaleString()} ر.س
                </span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target size={16} className="text-warning" /> الافتراضات
            </h3>
            
            <div className="form-group">
              <label>عمرك الحالي</label>
              <input type="number" value={assumptions.currentAge} onChange={e => handleAssumptionChange('currentAge', +e.target.value)} />
            </div>
            <div className="form-group">
              <label>معدل العائد السنوي (%)</label>
              <input type="number" step="0.1" value={assumptions.annualReturn} onChange={e => handleAssumptionChange('annualReturn', +e.target.value)} />
              <small className="text-muted">متوسط عائد الأسهم التاريخي 7-10%</small>
            </div>
            <div className="form-group">
              <label>معدل التضخم (%)</label>
              <input type="number" step="0.1" value={assumptions.inflationRate} onChange={e => handleAssumptionChange('inflationRate', +e.target.value)} />
            </div>
            <div className="form-group">
              <label>نسبة السحب الآمن (%)</label>
              <input type="number" step="0.1" value={assumptions.safeWithdrawalRate} onChange={e => handleAssumptionChange('safeWithdrawalRate', +e.target.value)} />
              <small className="text-muted">قاعدة 4% هي المعيار لعدم نفاد المال</small>
            </div>
          </div>

        </div>

        {/* Right Column: Results & Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div className="card" style={{ borderTop: '3px solid var(--accent)' }}>
              <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>رقم الاستقلال المالي (FIRE Number)</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{results.fireNumber.toLocaleString(undefined, {maximumFractionDigits: 0})} <span style={{ fontSize: '1rem' }}>ر.س</span></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>المبلغ المطلوب للاستمرار بدون راتب</div>
            </div>

            <div className="card" style={{ borderTop: '3px solid var(--warning)' }}>
              <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>السن المتوقع للتقاعد المبكر</div>
              {results.achievable ? (
                <>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--warning)' }}>{results.fireAge} <span style={{ fontSize: '1rem' }}>سنة</span></div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>بعد {results.years} سنوات من الآن</div>
                </>
              ) : (
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--danger)', padding: '0.5rem 0' }}>الادخار غير كافٍ</div>
              )}
            </div>

            <div className="card" style={{ borderTop: '3px solid var(--success)' }}>
              <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>الادخار السنوي المتوقع</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--success)' }}>{results.annualSavings.toLocaleString()} <span style={{ fontSize: '1rem' }}>ر.س</span></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>ما يتم استثماره سنوياً للوصول للهدف</div>
            </div>
          </div>

          {/* Chart */}
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>مسار نمو الثروة</h3>
            {results.annualSavings <= 0 ? (
              <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', color: 'var(--text-muted)' }}>
                <AlertCircle size={48} style={{ color: 'var(--danger)', opacity: 0.5 }} />
                <p>نفقاتك تتجاوز أو تساوي دخلك. لا يمكن حساب التقاعد المبكر بدون وجود فائض استثماري (ادخار).</p>
              </div>
            ) : (
              <div style={{ height: 400, width: '100%' }} dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={results.chartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="age" 
                      stroke="var(--text-muted)" 
                      fontSize={12} 
                      tickFormatter={(val) => `Age ${val}`}
                    />
                    <YAxis 
                      stroke="var(--text-muted)" 
                      fontSize={12}
                      tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${value.toLocaleString()} SAR`, 'الثروة']}
                      labelFormatter={(label) => `العمر: ${label}`}
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                      itemStyle={{ color: 'var(--accent)', fontWeight: 'bold' }}
                    />
                    
                    <ReferenceLine y={results.fireNumber} label={{ position: 'top', value: 'خط الاستقلال المالي', fill: 'var(--warning)', fontSize: 12 }} stroke="var(--warning)" strokeDasharray="3 3" />
                    
                    <Area 
                      type="monotone" 
                      dataKey="netWorth" 
                      stroke="#8b5cf6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorNetWorth)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.05), rgba(139,92,246,0.05))', border: '1px solid rgba(99,102,241,0.1)' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent)' }}>
              <Info size={16} /> ما هي قاعدة الـ 4%؟
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              هي دراسة شهيرة (Trinity Study) تفترض أنك إذا استثمرت ثروتك في محفظة متنوعة (مثل الأسهم والسندات)، يمكنك سحب 4% منها سنوياً لتغطية نفقاتك دون أن ينفد مالك أبداً، بل سيستمر في النمو لمواجهة التضخم. للوصول لهذه النقطة، يجب أن تكون ثروتك تساوي <strong>25 ضعف نفقاتك السنوية</strong>.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

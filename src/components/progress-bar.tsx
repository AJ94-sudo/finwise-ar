import React from 'react';

interface ProgressBarProps {
  label: string;
  current: number;
  target: number;
  color?: string;
  owner?: string | null;
  monthlyContrib?: number | null;
  monthsLeft?: number | null;
  requiredMonthly?: number | null;
  actions?: React.ReactNode;
}

const SAR = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ر.س';

export function ProgressBar({
  label, current, target, color = '#6366f1',
  owner, monthlyContrib, monthsLeft, requiredMonthly, actions,
}: ProgressBarProps) {
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const isOnTrack = !requiredMonthly || !monthlyContrib || monthlyContrib >= requiredMonthly;

  return (
    <div style={{
      background: '#1c1c1c',
      border: '1px solid #2a2a2a',
      borderRadius: 12,
      padding: '1rem 1.125rem',
      width: '100%',
      transition: 'border-color 0.12s',
    }}>
      {/* Top row: label + pct + actions */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'0.75rem', marginBottom:'0.625rem' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexWrap:'wrap' }}>
            <span style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {label}
            </span>
            {owner && (
              <span style={{ fontSize:'0.7rem', fontWeight:700, padding:'0.1rem 0.45rem', borderRadius:5, background:`${color}22`, color }}>
                {owner}
              </span>
            )}
          </div>
          <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>
            {SAR(current)} من {SAR(target)}
          </div>
        </div>

        {/* Right: pct + action buttons (inline, no absolute) */}
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexShrink:0 }}>
          <div style={{ fontSize:'1.375rem', fontWeight:800, color, letterSpacing:'-0.02em', lineHeight:1 }}>
            {pct}%
          </div>
          {actions && (
            <div style={{ display:'flex', gap:'0.25rem' }}>
              {actions}
            </div>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div style={{ height:5, background:'var(--bg-elevated)', borderRadius:99, overflow:'hidden', marginBottom:'0.625rem' }}>
        <div style={{
          height:'100%', borderRadius:99,
          width:`${pct}%`,
          background:`linear-gradient(90deg,${color}99,${color})`,
          transition:'width 0.4s ease',
        }} />
      </div>

      {/* Stats Row */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.375rem', fontSize:'0.72rem', color:'var(--text-muted)' }}>
        <div>
          متبقٍ: <span style={{ fontWeight:600, color:'var(--text-secondary)' }}>{SAR(Math.max(0, target - current))}</span>
        </div>
        {monthsLeft != null && <div>{monthsLeft} شهر متبقٍ</div>}
        {requiredMonthly && (
          <div style={{ display:'flex', alignItems:'center', gap:'0.25rem' }}>
            <span>مطلوب شهرياً:</span>
            <span style={{ fontWeight:600, color: isOnTrack ? '#34d399' : '#f43f5e' }}>{SAR(requiredMonthly)}</span>
            {!isOnTrack && (
              <span style={{ fontSize:'0.65rem', fontWeight:700, padding:'0.1rem 0.35rem', borderRadius:4, background:'rgba(251,191,36,0.12)', color:'#fbbf24' }}>
                ⚠ تحت الهدف
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

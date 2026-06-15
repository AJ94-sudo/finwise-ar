'use client';
import { useEffect, useState } from 'react';

interface ScoreBreakdown {
  score: number; max: number; label: string; value: string;
}
interface HealthData {
  total: number; grade: string; color: string;
  breakdown: Record<string, ScoreBreakdown>;
}

function RingChart({ pct, color, size = 120 }: { pct: number; color: string; size?: number }) {
  const r = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#27272a" strokeWidth={10} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={10}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
    </svg>
  );
}

export function HealthScoreCard() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(d => { setData(d.healthScore); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem', height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>جارٍ الحساب...</div>
    </div>
  );

  if (!data) return null;

  const breakdown = Object.values(data.breakdown);

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
      {/* Top accent line */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${data.color}, transparent)` }} />

      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.875rem' }}>
        درجة الصحة المالية
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        {/* Ring */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <RingChart pct={data.total} color={data.color} size={100} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '1.375rem', fontWeight: 900, color: data.color, letterSpacing: '-0.03em' }}>{data.total}</span>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>/ 100</span>
          </div>
        </div>

        {/* Breakdown */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: data.color, marginBottom: '0.5rem' }}>{data.grade}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            {breakdown.map(b => (
              <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', width: 80, flexShrink: 0 }}>{b.label}</div>
                <div style={{ flex: 1, height: 4, background: 'var(--bg-elevated)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(b.score / b.max) * 100}%`, background: data.color, borderRadius: 99, transition: 'width 0.8s ease' }} />
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', width: 50, textAlign: 'start', flexShrink: 0 }}>{b.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

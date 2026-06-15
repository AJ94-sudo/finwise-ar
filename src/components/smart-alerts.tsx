'use client';
import { useEffect, useState } from 'react';

interface Alert { type: string; icon: string; title: string; body: string; }

const COLORS: Record<string, { bg: string; border: string; text: string }> = {
  danger:  { bg: 'rgba(244,63,94,0.08)',   border: 'rgba(244,63,94,0.25)',   text: '#f43f5e' },
  warning: { bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.25)',  text: '#fbbf24' },
  success: { bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.25)',  text: '#34d399' },
  info:    { bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.25)',  text: '#60a5fa' },
};

export function SmartAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState<number[]>([]);

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(d => setAlerts(d.alerts || []));
  }, []);

  const visible = alerts.filter((_, i) => !dismissed.includes(i));
  if (!visible.length) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
      {visible.map((a, idx) => {
        const c = COLORS[a.type] || COLORS.info;
        const realIdx = alerts.indexOf(a);
        return (
          <div key={idx} style={{
            display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
            background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10,
            padding: '0.7rem 1rem',
            animation: 'slideUp 0.2s ease',
          }}>
            <span style={{ fontSize: '1rem', flexShrink: 0, marginTop: 1 }}>{a.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.825rem', fontWeight: 700, color: c.text }}>{a.title}</div>
              <div style={{ fontSize: '0.77rem', color: '#a1a1aa', marginTop: 2 }}>{a.body}</div>
            </div>
            <button
              onClick={() => setDismissed(d => [...d, realIdx])}
              style={{ background: 'transparent', border: 'none', color: '#52525b', cursor: 'pointer', fontSize: '1rem', lineHeight: 1, padding: '0 0.25rem', flexShrink: 0 }}
              aria-label="إغلاق">✕</button>
          </div>
        );
      })}
    </div>
  );
}

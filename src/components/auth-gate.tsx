'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, Star } from 'lucide-react';

interface AuthGateProps {
  feature: string;
  requiredPlan?: 'pro' | 'premium';
  children: React.ReactNode;
}

interface User {
  plan: string;
  name: string;
  planLabel: string;
}

const FEATURE_NAMES: Record<string, string> = {
  analytics:    'التحليلات والتقارير',
  snowball:     'محرك كرة الثلج',
  fire:         'حاسبة الاستقلال المالي',
  alerts:       'التنبيهات الذكية',
  debts:        'الديون والائتمان',
  projects:     'المشاريع والصناديق',
  export:       'تصدير التقارير',
  'income-full':'مصادر دخل متعددة',
};

export function AuthGate({ feature, requiredPlan = 'pro', children }: AuthGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => { setUser(d.user); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <>{children}</>;

  const plan = user?.plan || 'free';
  const planRank = { free: 0, pro: 1, premium: 2 };
  const hasAccess = planRank[plan as keyof typeof planRank] >= planRank[requiredPlan];

  if (hasAccess) return <>{children}</>;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '3rem 2rem', textAlign: 'center', minHeight: 320,
      background: '#1c1c1c', border: '1px solid #2a2a2a', borderRadius: 14,
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Blur overlay effect */}
      <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(1px)', zIndex: 0 }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
          border: '1.5px solid rgba(99,102,241,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.25rem',
        }}>
          <Lock size={26} style={{ color: '#6366f1' }} />
        </div>

        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>
          {FEATURE_NAMES[feature] || feature}
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#71717a', marginBottom: '1.5rem', maxWidth: 320 }}>
          هذه الميزة متاحة في الخطة{' '}
          <strong style={{ color: requiredPlan === 'premium' ? '#fbbf24' : '#6366f1' }}>
            {requiredPlan === 'premium' ? 'المميزة' : 'الاحترافية'}
          </strong>
          {' '}— قم بترقية حسابك للوصول
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/pricing" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.7rem 1.5rem', borderRadius: 10,
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '0.875rem',
            boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
          }}>
            <Star size={15} />
            ترقية الآن
          </Link>
          <Link href="/pricing" style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '0.7rem 1.25rem', borderRadius: 10,
            border: '1.5px solid #3f3f46', color: '#a1a1aa',
            textDecoration: 'none', fontSize: '0.875rem',
          }}>
            عرض الخطط
          </Link>
        </div>

        <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#52525b' }}>
          ✨ تجربة مجانية 14 يوماً — لا يلزم بطاقة بنكية
        </p>
      </div>
    </div>
  );
}

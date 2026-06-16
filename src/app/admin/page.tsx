import { redirect } from 'next/navigation';
import { db } from '@/db';
import { users } from '@/db/schema';
import { sql } from 'drizzle-orm';
import { Users, Crown, CreditCard, Activity } from 'lucide-react';

export default async function AdminDashboardPage() {
  const stats = await db.select({
    totalUsers: sql<number>`count(*)`,
    freeUsers: sql<number>`sum(case when plan = 'free' then 1 else 0 end)`,
    proUsers: sql<number>`sum(case when plan = 'pro' then 1 else 0 end)`,
    premiumUsers: sql<number>`sum(case when plan = 'premium' then 1 else 0 end)`,
  }).from(users).get();

  const total = stats?.totalUsers || 0;
  const free = stats?.freeUsers || 0;
  const pro = stats?.proUsers || 0;
  const premium = stats?.premiumUsers || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>ملخص الإحصائيات</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>نظرة عامة على نشاط المنصة والأعضاء.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {/* Total Users */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>إجمالي الأعضاء</span>
            <Users size={20} style={{ color: '#60a5fa' }}/>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{total}</div>
        </div>

        {/* Free Plan */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>الباقة المجانية</span>
            <Activity size={20} style={{ color: '#9ca3af' }}/>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{free}</div>
        </div>

        {/* Pro Plan */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>باقة Pro</span>
            <CreditCard size={20} style={{ color: '#34d399' }}/>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{pro}</div>
        </div>

        {/* Premium Plan */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>باقة Premium</span>
            <Crown size={20} style={{ color: '#fbbf24' }}/>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{premium}</div>
        </div>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>نشاط النظام</h2>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          النظام يعمل بكفاءة. لا توجد تنبيهات حالياً.
        </div>
      </div>
    </div>
  );
}

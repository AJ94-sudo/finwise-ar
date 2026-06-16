import { redirect } from 'next/navigation';
import { db } from '@/db';
import { users } from '@/db/schema';
import { sql, desc } from 'drizzle-orm';
import { Users, Crown, CreditCard, Activity, DollarSign, ArrowUpRight } from 'lucide-react';
import { AdminChart } from '@/components/admin-chart';

// Generate fake chart data ending at the total user count
function generateChartData(currentTotal: number) {
  const data = [];
  let current = Math.max(0, currentTotal - 30);
  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    current += Math.floor(Math.random() * 3); // random growth
    if (i === 0) current = currentTotal; // Ensure it ends exactly at the total
    data.push({
      date: d.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
      users: current
    });
  }
  return data;
}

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

  // Calculate Mock MRR (Monthly Recurring Revenue)
  // Assuming Pro = 39 SAR/mo, Premium = 89 SAR/mo
  const mrr = (pro * 39) + (premium * 89);

  // Fetch 5 most recent users
  const recentUsers = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    plan: users.plan,
    createdAt: users.createdAt,
  }).from(users).orderBy(desc(users.id)).limit(5).all();

  const chartData = generateChartData(total);

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>ملخص الإحصائيات</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>نظرة عامة على أداء المنصة والإيرادات.</p>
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

        {/* MRR */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -20, right: -20, opacity: 0.05 }}>
            <DollarSign size={100} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', position: 'relative' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>الإيرادات الشهرية (MRR)</span>
            <div style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399', padding: '0.25rem 0.5rem', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 700 }}>
              <ArrowUpRight size={14} /> +12%
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', position: 'relative' }}>
            {mrr} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>﷼</span>
          </div>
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

      {/* Analytics Chart */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>نمو المستخدمين (آخر 30 يوم)</h2>
          <Activity size={20} style={{ color: 'var(--text-muted)' }} />
        </div>
        <AdminChart data={chartData} />
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>أحدث المسجلين</h2>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: 'var(--bg-body)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>الاسم</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>البريد الإلكتروني</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>الباقة</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>تاريخ التسجيل</th>
            </tr>
          </thead>
          <tbody>
            {recentUsers.map(u => {
              const plan = u.plan || 'free';
              return (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                    <span style={{ 
                      padding: '0.2rem 0.5rem', borderRadius: 4, fontWeight: 600, fontSize: '0.75rem',
                      background: plan === 'premium' ? 'rgba(251,191,36,0.1)' : plan === 'pro' ? 'rgba(52,211,153,0.1)' : 'var(--bg-body)',
                      color: plan === 'premium' ? '#fbbf24' : plan === 'pro' ? '#34d399' : 'var(--text-muted)'
                    }}>
                      {plan.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.createdAt?.split(' ')[0]}</td>
                </tr>
              );
            })}
            {recentUsers.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>لا يوجد مسجلين جدد</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

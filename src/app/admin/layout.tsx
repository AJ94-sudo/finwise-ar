import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Shield, Users, LayoutDashboard, Settings, LogOut } from 'lucide-react';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  
  if (!token) redirect('/login');
  
  let userId = 1;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    userId = payload.userId;
  } catch {
    redirect('/login');
  }

  // Check if user is admin
  const user = await db.select().from(users).where(eq(users.id, userId)).get();
  if (!user || user.role !== 'admin') {
    redirect('/dashboard'); // Kick normal users out
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-body)' }}>
      {/* Admin Sidebar */}
      <aside style={{
        width: 260, background: 'var(--bg-card)', borderLeft: '1px solid var(--border)',
        padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '2rem'
      }}>
        <div style={{ padding: '0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#6366f122', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} style={{ color: '#6366f1' }}/>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>لوحة الإدارة</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Finwise Admin</div>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <Link href="/admin" className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem', fontSize: '0.9rem' }}>
            <LayoutDashboard size={18} style={{ marginLeft: '0.5rem', color: '#a5b4fc' }}/> الرئيسية
          </Link>
          <Link href="/admin/users" className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem', fontSize: '0.9rem' }}>
            <Users size={18} style={{ marginLeft: '0.5rem', color: '#a5b4fc' }}/> الأعضاء
          </Link>
          <Link href="/admin/settings" className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem', fontSize: '0.9rem' }}>
            <Settings size={18} style={{ marginLeft: '0.5rem', color: '#a5b4fc' }}/> الإعدادات
          </Link>
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <Link href="/dashboard" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', color: '#d4d4d8' }}>
            <LogOut size={18} style={{ marginLeft: '0.5rem' }}/> خروج للموقع
          </Link>
        </div>
      </aside>

      {/* Admin Content */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        {children}
      </main>
    </div>
  );
}

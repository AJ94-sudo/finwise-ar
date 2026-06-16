'use client';

import { useEffect, useState } from 'react';
import { Shield, ShieldAlert, Trash2, Edit2, CheckCircle2 } from 'lucide-react';

type User = {
  id: number;
  name: string;
  email: string;
  plan: string;
  role: string;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [broadcasting, setBroadcasting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const updatePlan = async (id: number, plan: string) => {
    if (!confirm('هل أنت متأكد من تغيير الباقة؟')) return;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, plan }),
      });
      if (res.ok) fetchUsers();
      else alert('فشل تغيير الباقة');
    } catch (e) {
      alert('حدث خطأ');
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم نهائياً؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) fetchUsers();
      else alert('فشل الحذف');
    } catch (e) {
      alert('حدث خطأ');
    }
  };

  const impersonate = async (id: number) => {
    if (!confirm('سيتم تسجيل خروجك المؤقت والدخول بحساب هذا المستخدم. هل أنت متأكد؟')) return;
    try {
      const res = await fetch('/api/admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: id }),
      });
      if (res.ok) {
        window.location.href = '/dashboard';
      } else {
        alert('فشل تسجيل الدخول كالمستخدم');
      }
    } catch (e) {
      alert('حدث خطأ');
    }
  };

  const exportCSV = () => {
    const csv = [
      ['ID', 'Name', 'Email', 'Plan', 'Role', 'Joined Date'].join(','),
      ...users.map(u => [u.id, `"${u.name}"`, `"${u.email}"`, u.plan, u.role, u.createdAt].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `finwise_users_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const sendBroadcast = async () => {
    const title = prompt('عنوان الرسالة (ستصل لجميع المستخدمين):');
    if (!title) return;
    const message = prompt('نص الرسالة:');
    if (!message) return;
    
    setBroadcasting(true);
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message, type: 'system' }),
      });
      if (res.ok) alert('تم إرسال الإشعار لجميع الأعضاء بنجاح!');
      else alert('فشل الإرسال');
    } catch (e) {
      alert('حدث خطأ أثناء الإرسال');
    } finally {
      setBroadcasting(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>إدارة الأعضاء</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>إدارة الحسابات، وتعديل الباقات والصلاحيات.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={exportCSV} className="btn btn-ghost" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            تصدير CSV
          </button>
          <button onClick={sendBroadcast} disabled={broadcasting} className="btn btn-primary" style={{ background: '#f43f5e', color: '#fff' }}>
            {broadcasting ? 'جاري الإرسال...' : 'إرسال إشعار عام 🔔'}
          </button>
        </div>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: 'var(--bg-body)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>المستخدم</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>البريد الإلكتروني</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>الباقة</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>الصلاحية</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>تاريخ التسجيل</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>{u.name}</td>
                <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.email}</td>
                <td style={{ padding: '1rem' }}>
                  <select 
                    value={u.plan} 
                    onChange={e => updatePlan(u.id, e.target.value)}
                    style={{ 
                      background: 'var(--bg-body)', color: 'var(--text-primary)', border: '1px solid var(--border)', 
                      padding: '0.25rem 0.5rem', borderRadius: 6, fontSize: '0.8rem' 
                    }}
                  >
                    <option value="free">Free</option>
                    <option value="pro">Pro</option>
                    <option value="premium">Premium</option>
                  </select>
                </td>
                <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                  {u.role === 'admin' ? (
                    <span style={{ color: '#34d399', display: 'flex', alignItems: 'center', gap: 4 }}><Shield size={14}/> مدير</span>
                  ) : (
                    <span style={{ color: '#9ca3af' }}>مستخدم عادي</span>
                  )}
                </td>
                <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.createdAt?.split(' ')[0]}</td>
                <td style={{ padding: '1rem', textAlign: 'center', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                  <button onClick={() => impersonate(u.id)} className="btn btn-ghost btn-sm" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', background: 'rgba(99,102,241,0.1)', color: '#6366f1' }} title="تسجيل الدخول كـ">
                    دخول كـ
                  </button>
                  <button onClick={() => deleteUser(u.id)} style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: '0.25rem' }} title="حذف المستخدم">
                    <Trash2 size={16}/>
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>لا يوجد مستخدمين</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

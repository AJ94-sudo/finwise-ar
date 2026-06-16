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

  if (loading) {
    return <div style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>إدارة الأعضاء</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>إدارة الحسابات، وتعديل الباقات والصلاحيات.</p>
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
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <button onClick={() => deleteUser(u.id)} style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: '0.5rem' }} title="حذف المستخدم">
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

'use client';

import { useState, useEffect } from 'react';
import { Settings, User, Lock, Bell, Globe, Save, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [prefs, setPrefs] = useState({
    currency: 'SAR',
    notifications: true,
    emailAlerts: true
  });

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(res => {
        if (res.user) {
          setFormData(prev => ({ ...prev, name: res.user.name, email: res.user.email }));
        }
        setLoading(false);
      });
      
    try {
      const stored = localStorage.getItem('fw-prefs');
      if (stored) setPrefs(JSON.parse(stored));
    } catch {}
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePrefChange = (k: string, v: any) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    localStorage.setItem('fw-prefs', JSON.stringify(next));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg({ text: '', type: '' });

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      return setMsg({ text: 'كلمة المرور الجديدة غير متطابقة', type: 'error' });
    }

    setSaving(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'حدث خطأ أثناء الحفظ');
      
      setMsg({ text: 'تم حفظ الإعدادات بنجاح', type: 'success' });
      setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      // Wait a moment then reload to apply new name if changed
      setTimeout(() => window.location.reload(), 1500);
    } catch (err: any) {
      setMsg({ text: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-wrap"><div className="card">جاري التحميل...</div></div>;

  return (
    <div className="page-wrap">
      <header className="page-header">
        <div>
          <h1>إعدادات الحساب ⚙️</h1>
          <p>إدارة ملفك الشخصي وتفضيلات النظام.</p>
        </div>
      </header>

      <div className="grid-1-2" style={{ gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Column: Preferences */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Globe size={18} className="text-primary" /> تفضيلات النظام
            </h3>
            
            <div className="form-group">
              <label>العملة المفضلة</label>
              <select value={prefs.currency} onChange={e => handlePrefChange('currency', e.target.value)}>
                <option value="SAR">ريال سعودي (SAR)</option>
                <option value="USD">دولار أمريكي (USD)</option>
                <option value="AED">درهم إماراتي (AED)</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>إشعارات التطبيق</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>تلقي تنبيهات عند تجاوز الميزانية</div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" checked={prefs.notifications} onChange={e => handlePrefChange('notifications', e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>رسائل البريد الإلكتروني</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>استلام تقرير مالي شهري</div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" checked={prefs.emailAlerts} onChange={e => handlePrefChange('emailAlerts', e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
              </label>
            </div>
          </div>
          
          <div className="card" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(16,185,129,0.05), rgba(52,211,153,0.05))', border: '1px solid rgba(16,185,129,0.1)' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
              <ShieldCheck size={18} /> حسابك محمي
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              جميع بياناتك المالية مشفرة بالكامل. لا نقوم بمشاركة أو بيع بياناتك لأي طرف ثالث. خصوصيتك هي أولويتنا القصوى.
            </p>
          </div>

        </div>

        {/* Right Column: Profile Form */}
        <div className="card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={20} className="text-accent" /> البيانات الشخصية
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label>الاسم الكامل</label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>البريد الإلكتروني</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} />
              </div>
            </div>

            <h3 style={{ fontSize: '1.1rem', marginTop: '1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <Lock size={20} className="text-danger" /> تغيير كلمة المرور
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>اترك الحقول فارغة إذا كنت لا تريد تغيير كلمة المرور.</p>

            <div className="form-group">
              <label>كلمة المرور الحالية</label>
              <input type="password" name="currentPassword" value={formData.currentPassword} onChange={handleChange} placeholder="••••••••" />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label>كلمة المرور الجديدة</label>
                <input type="password" name="newPassword" value={formData.newPassword} onChange={handleChange} placeholder="••••••••" />
              </div>
              <div className="form-group">
                <label>تأكيد كلمة المرور الجديدة</label>
                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" />
              </div>
            </div>

            {msg.text && (
              <div style={{
                padding: '0.875rem', borderRadius: 8, fontSize: '0.9rem',
                background: msg.type === 'error' ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.1)',
                color: msg.type === 'error' ? 'var(--danger)' : 'var(--success)',
                border: `1px solid ${msg.type === 'error' ? 'rgba(244,63,94,0.3)' : 'rgba(16,185,129,0.3)'}`,
              }}>
                {msg.text}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="submit" className="btn-primary" disabled={saving} style={{ padding: '0.75rem 2rem' }}>
                {saving ? 'جاري الحفظ...' : <><Save size={16} /> حفظ التغييرات</>}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

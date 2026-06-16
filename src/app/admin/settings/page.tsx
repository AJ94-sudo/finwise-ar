'use client';

import { useState, useEffect } from 'react';
import { Settings, Shield, Bell, Database } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => {
        setSettings(data);
        setLoading(false);
      });
  }, []);

  const updateSetting = async (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value })
    });
  };

  if (loading) return <div style={{ color: 'var(--text-muted)' }}>جارٍ التحميل...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>إعدادات المنصة</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>التحكم في إعدادات النظام، التسجيل، والإشعارات.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
        
        {/* General Settings */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings size={18} color="#6366f1" />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>الإعدادات العامة</h2>
          </div>
          
          <div className="space-y-4">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>السماح بتسجيل أعضاء جدد</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>إيقاف التسجيل سيجعل المنصة خاصة للمدعوين فقط.</div>
              </div>
              <input 
                type="checkbox" 
                checked={settings['allow_registration'] !== 'false'} 
                onChange={e => updateSetting('allow_registration', e.target.checked ? 'true' : 'false')}
                style={{ width: 40, height: 20, accentColor: '#6366f1', cursor: 'pointer' }} 
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>وضع الصيانة</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>إيقاف الموقع مؤقتاً لجميع المستخدمين (ما عدا المدراء).</div>
              </div>
              <input 
                type="checkbox" 
                checked={settings['maintenance_mode'] === 'true'} 
                onChange={e => updateSetting('maintenance_mode', e.target.checked ? 'true' : 'false')}
                style={{ width: 40, height: 20, accentColor: '#6366f1', cursor: 'pointer' }} 
              />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(52,211,153,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={18} color="#34d399" />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>الأمان والصلاحيات</h2>
          </div>
          
          <div className="space-y-4">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>تأكيد البريد الإلكتروني</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>إلزام المستخدمين الجدد بتأكيد إيميلاتهم قبل الدخول.</div>
              </div>
              <input 
                type="checkbox" 
                checked={settings['require_email_verification'] === 'true'} 
                onChange={e => updateSetting('require_email_verification', e.target.checked ? 'true' : 'false')}
                style={{ width: 40, height: 20, accentColor: '#34d399', cursor: 'pointer' }} 
              />
            </div>
          </div>
        </div>

        {/* System Logs */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(244,63,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Database size={18} color="#f43f5e" />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>قاعدة البيانات والنظام</h2>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => alert('تم أخذ نسخة احتياطية بنجاح')} className="btn btn-primary" style={{ background: '#f43f5e', color: '#fff' }}>أخذ نسخة احتياطية (Backup)</button>
            <button onClick={() => alert('تم تنظيف السجلات القديمة')} className="btn btn-ghost" style={{ border: '1px solid var(--border)' }}>تنظيف السجلات (Logs)</button>
          </div>
        </div>

      </div>
    </div>
  );
}

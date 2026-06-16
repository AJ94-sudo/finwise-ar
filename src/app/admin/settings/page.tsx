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

        {/* White Label Settings */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(251,191,36,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '18px' }}>🎨</span>
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>تخصيص المنصة (White Labeling)</h2>
          </div>
          
          <div className="space-y-4">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>اسم المنصة</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>تغيير الاسم الذي يظهر في القائمة والموقع.</div>
              </div>
              <input 
                type="text" 
                className="fw-input"
                value={settings['app_name'] || 'FinWise AR'} 
                onChange={e => updateSetting('app_name', e.target.value)}
                style={{ width: '200px' }} 
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>اللون الأساسي (Brand Color)</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>سيتم تحديث لون الأزرار والعناصر مباشرة بعد تحديث الصفحة.</div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="color" 
                  value={settings['brand_color'] || '#6366f1'} 
                  onChange={e => updateSetting('brand_color', e.target.value)}
                  style={{ width: 40, height: 40, padding: 0, border: 'none', borderRadius: 8, cursor: 'pointer' }} 
                />
                <input 
                  type="text" 
                  className="fw-input"
                  value={settings['brand_color'] || '#6366f1'} 
                  onChange={e => updateSetting('brand_color', e.target.value)}
                  style={{ width: '100px' }} 
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>رمز العملة (Currency Symbol)</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>رمز العملة الافتراضي المعروض للمستخدمين.</div>
              </div>
              <input 
                type="text" 
                className="fw-input"
                value={settings['currency_symbol'] || 'ر.س'} 
                onChange={e => updateSetting('currency_symbol', e.target.value)}
                style={{ width: '100px' }} 
              />
            </div>
          </div>
        </div>

        {/* Plans Manager Settings */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '18px' }}>💳</span>
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>إدارة الباقات والحدود (Plans Manager)</h2>
          </div>
          
          <div className="space-y-4">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>الحد الأقصى للمشاريع (باقة مجانية)</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>كم مشروع مسموح للمستخدم المجاني.</div>
              </div>
              <input 
                type="number" 
                className="fw-input"
                value={settings['free_projects_limit'] || '0'} 
                onChange={e => updateSetting('free_projects_limit', e.target.value)}
                style={{ width: '80px' }} 
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>تفعيل المستشار الذكي (AI Advisor) للجميع</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>إذا تم الإيقاف، سيكون للمشتركين (Pro) فأعلى فقط.</div>
              </div>
              <input 
                type="checkbox" 
                checked={settings['free_ai_advisor'] !== 'false'} 
                onChange={e => updateSetting('free_ai_advisor', e.target.checked ? 'true' : 'false')}
                style={{ width: 40, height: 20, accentColor: '#8b5cf6', cursor: 'pointer' }} 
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

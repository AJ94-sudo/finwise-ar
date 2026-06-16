'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Zap, Lock, Mail, User, CheckCircle, Gift } from 'lucide-react';

const Field = ({ label, icon: Icon, children }: { label: string; icon: React.ElementType; children: React.ReactNode }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>
    <div style={{ position: 'relative' }}>
      <Icon size={16} style={{ position: 'absolute', top: '50%', right: '0.875rem', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
      {children}
    </div>
  </div>
);

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError('كلمتا المرور غير متطابقتين'); return; }
    if (password.length < 8) { setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, referralCode }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'خطأ في إنشاء الحساب'); setLoading(false); return; }
      setSuccess(data.message || 'تم إنشاء الحساب!');
      setTimeout(() => { router.push('/dashboard'); router.refresh(); }, 1500);
    } catch { setError('تعذّر الاتصال بالخادم'); setLoading(false); }
  };

  const inputStyle = {
    width: '100%', padding: '0.7rem 2.5rem 0.7rem 0.9rem',
    background: 'var(--bg-input)', border: '1.5px solid var(--border-strong)',
    borderRadius: 10, color: 'var(--text-primary)', fontSize: '0.9rem',
    outline: 'none', boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', padding: '1.5rem', direction: 'rtl' }}>
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-10%', right: '-5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 8px 32px rgba(99,102,241,0.3)' }}>
            <Zap size={24} color="#fff" strokeWidth={2.5} />
          </div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', marginBottom: 6 }}>إنشاء حساب مجاني</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>تجربة مجانية 14 يوماً — لا يلزم بطاقة بنكية</p>
        </div>

        {/* Trial badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, marginBottom: '1.25rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#a78bfa' }}>⭐ تجربة الخطة الاحترافية مجاناً لـ 14 يوماً</span>
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 18, padding: '2rem', boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }}>
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            <Field label="الاسم الكامل" icon={User}>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="محمد العبدالله" style={inputStyle}
                onFocus={e => (e.target.style.borderColor = '#6366f1')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')} />
            </Field>

            <Field label="البريد الإلكتروني" icon={Mail}>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="example@email.com" style={inputStyle}
                onFocus={e => (e.target.style.borderColor = '#6366f1')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')} />
            </Field>

            <Field label="كلمة المرور (8 أحرف على الأقل)" icon={Lock}>
              <input type={showPass ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ ...inputStyle, paddingLeft: '2.5rem' }}
                onFocus={e => (e.target.style.borderColor = '#6366f1')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')} />
              <button type="button" onClick={() => setShowPass(s => !s)} style={{ position: 'absolute', top: '50%', left: '0.875rem', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0 }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </Field>

            <Field label="تأكيد كلمة المرور" icon={Lock}>
              <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••" style={inputStyle}
                onFocus={e => (e.target.style.borderColor = '#6366f1')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')} />
            </Field>

            <Field label="كود الدعوة (اختياري)" icon={Gift}>
              <input type="text" value={referralCode} onChange={e => setReferralCode(e.target.value)} placeholder="مثال: FW1234AB" style={inputStyle}
                onFocus={e => (e.target.style.borderColor = '#6366f1')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')} />
            </Field>

            {error && <div style={{ padding: '0.625rem 0.875rem', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 8, color: '#f43f5e', fontSize: '0.82rem' }}>{error}</div>}
            {success && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 0.875rem', background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 8, color: '#34d399', fontSize: '0.82rem' }}>
                <CheckCircle size={16} /> {success}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              padding: '0.825rem', borderRadius: 10, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontWeight: 700, fontSize: '0.95rem',
              opacity: loading ? 0.7 : 1, boxShadow: '0 4px 16px rgba(99,102,241,0.35)', marginTop: '0.25rem',
            }}>
              {loading ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب مجاناً →'}
            </button>

            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 0 }}>
              بالتسجيل توافق على شروط الاستخدام وسياسة الخصوصية
            </p>
          </form>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          لديك حساب بالفعل؟{' '}
          <Link href="/auth/login" style={{ color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>تسجيل الدخول</Link>
        </div>
      </div>
    </div>
  );
}

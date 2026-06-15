'use client';
import Link from 'next/link';
import { Check, Zap, Star, Crown } from 'lucide-react';

const PLANS = [
  {
    name: 'مجاني', nameEn: 'Free', price: 0, period: '',
    icon: Zap, iconColor: 'var(--text-muted)', gradient: 'linear-gradient(135deg, #3f3f46, #27272a)',
    border: '#3f3f46', badge: null,
    features: [
      { text: 'لوحة التحكم الرئيسية', ok: true },
      { text: 'مصدر دخل واحد فقط', ok: true },
      { text: 'الميزانية الصفرية (أساسي)', ok: true },
      { text: 'المشاريع والصناديق', ok: false },
      { text: 'الديون والائتمان', ok: false },
      { text: 'التحليلات والتقارير', ok: false },
      { text: 'محرك كرة الثلج', ok: false },
      { text: 'حاسبة FIRE', ok: false },
      { text: 'التنبيهات الذكية', ok: false },
    ],
    cta: 'ابدأ مجاناً', ctaHref: '/auth/register', ctaStyle: 'outline',
    trial: null,
  },
  {
    name: 'احترافي', nameEn: 'Pro', price: 49, period: '/شهر',
    icon: Star, iconColor: '#6366f1', gradient: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    border: '#6366f1', badge: 'الأكثر شعبية',
    features: [
      { text: 'لوحة التحكم الرئيسية', ok: true },
      { text: 'مصادر دخل غير محدودة', ok: true },
      { text: 'الميزانية الصفرية (متقدم)', ok: true },
      { text: 'المشاريع والصناديق (5 أهداف)', ok: true },
      { text: 'الديون والائتمان', ok: true },
      { text: 'التحليلات والتقارير', ok: true },
      { text: 'محرك كرة الثلج ❄️', ok: true },
      { text: 'حاسبة FIRE 🔥', ok: true },
      { text: 'التنبيهات الذكية', ok: true },
    ],
    cta: 'ابدأ التجربة المجانية', ctaHref: '/auth/register', ctaStyle: 'primary',
    trial: '14 يوم مجاناً',
  },
  {
    name: 'مميز', nameEn: 'Premium', price: 99, period: '/شهر',
    icon: Crown, iconColor: '#fbbf24', gradient: 'linear-gradient(135deg, #b45309, #d97706)',
    border: '#fbbf24', badge: 'الأفضل للعائلة',
    features: [
      { text: 'كل ميزات الخطة الاحترافية', ok: true },
      { text: 'مشاريع وصناديق غير محدودة', ok: true },
      { text: 'تصدير التقارير (PDF/Excel)', ok: true },
      { text: 'حسابات عائلية (5 مستخدمين)', ok: true },
      { text: 'دعم أولوية', ok: true },
      { text: 'تحليلات مقارنة العائلة', ok: true },
      { text: 'نسخ احتياطي تلقائي', ok: true },
      { text: 'API خاص للتكاملات', ok: true },
      { text: 'مدير حساب مخصص', ok: true },
    ],
    cta: 'ابدأ التجربة المجانية', ctaHref: '/auth/register', ctaStyle: 'gold',
    trial: '7 أيام مجاناً',
  },
];

export default function PricingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', direction: 'rtl', padding: '3rem 1.5rem' }}>
      {/* BG */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 700, height: 300, background: 'radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)' }} />
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', textDecoration: 'none', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            ← العودة للتطبيق
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(99,102,241,0.3)' }}>
              <Zap size={20} color="#fff" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-primary)' }}>FinWise AR</span>
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.04em', marginBottom: '0.75rem' }}>
            خطة لكل احتياج
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>
            ابدأ مجاناً واترقّ عند الحاجة — لا عقود، لا رسوم خفية
          </p>
        </div>

        {/* Plans Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
          {PLANS.map((plan, i) => {
            const Icon = plan.icon;
            const isPro = i === 1;
            return (
              <div key={plan.nameEn} style={{
                background: 'var(--bg-card)', borderRadius: 18,
                border: `1.5px solid ${isPro ? plan.border : 'var(--border)'}`,
                padding: '1.75rem', position: 'relative', overflow: 'hidden',
                boxShadow: isPro ? `0 8px 40px ${plan.border}22` : '0 2px 12px rgba(0,0,0,0.08)',
                transform: isPro ? 'scale(1.03)' : 'scale(1)',
                transition: 'transform 0.2s',
              }}>
                {/* Top accent */}
                {isPro && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: plan.gradient }} />}

                {/* Badge */}
                {plan.badge && (
                  <div style={{ position: 'absolute', top: 16, left: 16, padding: '0.2rem 0.6rem', background: plan.gradient, borderRadius: 6, fontSize: '0.68rem', fontWeight: 800, color: '#fff' }}>
                    {plan.badge}
                  </div>
                )}

                {/* Icon + Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: plan.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={20} color="#fff" strokeWidth={2} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>{plan.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{plan.nameEn}</div>
                  </div>
                </div>

                {/* Price */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                    <span style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.04em' }}>
                      {plan.price === 0 ? 'مجاني' : plan.price}
                    </span>
                    {plan.price > 0 && (
                      <>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>ر.س</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{plan.period}</span>
                      </>
                    )}
                  </div>
                  {plan.trial && (
                    <div style={{ fontSize: '0.78rem', color: plan.iconColor, fontWeight: 600, marginTop: 4 }}>
                      ✨ {plan.trial}
                    </div>
                  )}
                </div>

                {/* Features */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.75rem' }}>
                  {plan.features.map(f => (
                    <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.82rem', color: f.ok ? 'var(--text-secondary)' : 'var(--text-muted)', opacity: f.ok ? 1 : 0.5 }}>
                      <div style={{ width: 18, height: 18, borderRadius: '50%', background: f.ok ? `${plan.iconColor}15` : '#27272a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {f.ok
                          ? <Check size={11} color={plan.iconColor} strokeWidth={3} />
                          : <span style={{ fontSize: '0.6rem', color: '#52525b' }}>✕</span>}
                      </div>
                      {f.text}
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <Link href={plan.ctaHref} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: '0.8rem', borderRadius: 10, textDecoration: 'none',
                  fontWeight: 700, fontSize: '0.9rem',
                  ...(plan.ctaStyle === 'primary' ? {
                    background: plan.gradient, color: '#fff',
                    boxShadow: `0 4px 16px ${plan.iconColor}35`,
                  } : plan.ctaStyle === 'gold' ? {
                    background: plan.gradient, color: '#fff',
                    boxShadow: `0 4px 16px ${plan.iconColor}35`,
                  } : {
                    background: 'transparent', color: 'var(--text-secondary)',
                    border: '1.5px solid var(--border-strong)',
                  }),
                }}>
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>

        {/* FAQ strip */}
        <div style={{ marginTop: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            لديك أسئلة؟ <a href="mailto:support@finwise.sa" style={{ color: '#6366f1', textDecoration: 'none' }}>support@finwise.sa</a>
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
            جميع الخطط تشمل SSL مشفّر • بيانات في السحابة السعودية • إلغاء في أي وقت
          </p>
        </div>
      </div>
    </div>
  );
}

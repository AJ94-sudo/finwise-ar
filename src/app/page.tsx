'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Zap, BarChart3, CreditCard, Target, TrendingUp, PieChart,
  Shield, Snowflake, Flame, Bell, Check, ArrowLeft, Star, Crown,
  ChevronDown, Users, Award, Lock,
} from 'lucide-react';

/* ─── Animated number counter ───────────────────────────────────────────────── */
function Counter({ end, suffix = '', duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setVal(end); clearInterval(timer); }
      else setVal(start);
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <>{val.toLocaleString('en-US')}{suffix}</>;
}

/* ─── Feature card ───────────────────────────────────────────────────────────── */
function FeatureCard({ icon: Icon, title, desc, color, glow }: { icon: React.ElementType; title: string; desc: string; color: string; glow: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#1e1e2e' : '#161622',
        border: `1px solid ${hovered ? color + '40' : '#2a2a3a'}`,
        borderRadius: 16, padding: '1.5rem',
        transition: 'all 0.25s ease',
        boxShadow: hovered ? `0 8px 32px ${glow}` : 'none',
        cursor: 'default',
      }}
    >
      <div style={{
        width: 46, height: 46, borderRadius: 12,
        background: `linear-gradient(135deg, ${color}20, ${color}10)`,
        border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '1rem',
        transition: 'transform 0.25s',
        transform: hovered ? 'scale(1.1)' : 'scale(1)',
      }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f4f4f5', marginBottom: '0.4rem' }}>{title}</div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</div>
    </div>
  );
}

/* ─── Plan card ──────────────────────────────────────────────────────────────── */
function PlanCard({ name, price, period, features, cta, ctaHref, highlight, icon: Icon, color, grad, trial }: {
  name: string; price: number | string; period: string; features: string[]; cta: string; ctaHref: string;
  highlight?: boolean; icon: React.ElementType; color: string; grad: string; trial?: string;
}) {
  return (
    <div style={{
      background: highlight ? 'linear-gradient(160deg, #1a1a2e, #16213e)' : '#161622',
      border: `1.5px solid ${highlight ? color : '#2a2a3a'}`,
      borderRadius: 20, padding: '2rem', position: 'relative',
      boxShadow: highlight ? `0 12px 48px ${color}25` : 'none',
      transform: highlight ? 'scale(1.04)' : 'scale(1)',
    }}>
      {highlight && (
        <div style={{
          position: 'absolute', top: -1, left: 0, right: 0, height: 3,
          background: grad, borderRadius: '20px 20px 0 0',
        }} />
      )}
      {highlight && (
        <div style={{
          position: 'absolute', top: 16, left: 16,
          background: grad, color: '#fff', fontSize: '0.65rem', fontWeight: 800,
          padding: '0.2rem 0.6rem', borderRadius: 6,
        }}>الأكثر شعبية</div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: grad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={19} color="#fff" />
        </div>
        <div style={{ fontWeight: 800, fontSize: '1rem', color: '#f4f4f5' }}>{name}</div>
      </div>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
          <span style={{ fontSize: price === 0 ? '1.75rem' : '2.25rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.04em' }}>
            {price === 0 ? 'مجاني' : price}
          </span>
          {price !== 0 && <><span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.8rem' }}>ر.س</span><span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{period}</span></>}
        </div>
        {trial && <div style={{ fontSize: '0.75rem', color, fontWeight: 600, marginTop: 4 }}>✨ {trial}</div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.75rem' }}>
        {features.map(f => (
          <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <div style={{ width: 18, height: 18, borderRadius: '50%', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Check size={11} color={color} strokeWidth={3} />
            </div>
            {f}
          </div>
        ))}
      </div>
      <Link href={ctaHref} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0.8rem', borderRadius: 10, textDecoration: 'none',
        fontWeight: 700, fontSize: '0.875rem',
        background: highlight ? grad : 'transparent',
        color: highlight ? '#fff' : color,
        border: highlight ? 'none' : `1.5px solid ${color}40`,
        boxShadow: highlight ? `0 4px 16px ${color}35` : 'none',
      }}>{cta}</Link>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handler = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navOpacity = Math.min(scrollY / 80, 1);

  return (
    <div style={{ background: '#0d0d12', color: '#f4f4f5', direction: 'rtl', minHeight: '100vh', fontFamily: "'Inter', 'Segoe UI', sans-serif", overflowX: 'hidden' }}>

      {/* ── Sticky Nav ────────────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, right: 0, left: 0, zIndex: 100,
        padding: '1rem 2rem',
        background: `rgba(13,13,18,${navOpacity * 0.95})`,
        backdropFilter: navOpacity > 0.1 ? 'blur(20px)' : 'none',
        borderBottom: navOpacity > 0.5 ? '1px solid rgba(255,255,255,0.05)' : 'none',
        transition: 'all 0.3s',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
            <Zap size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1rem', background: 'linear-gradient(135deg, #c7d2fe, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>FinWise AR</span>
        </div>
        {/* Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link href="/pricing" style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textDecoration: 'none', padding: '0.4rem 0.75rem', borderRadius: 8 }}>الأسعار</Link>
          <Link href="/auth/login" style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textDecoration: 'none', padding: '0.4rem 0.875rem', borderRadius: 8 }}>تسجيل الدخول</Link>
          <Link href="/auth/register" style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff',
            fontSize: '0.875rem', fontWeight: 700, textDecoration: 'none',
            padding: '0.5rem 1.125rem', borderRadius: 8,
            boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
          }}>ابدأ مجاناً</Link>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8rem 1.5rem 4rem', position: 'relative', overflow: 'hidden' }}>
        {/* Animated Orbs */}
        <div style={{ position: 'absolute', top: '5%', right: '-10%', width: 700, height: 700, background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 60%)', borderRadius: '50%', pointerEvents: 'none', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: 600, height: 600, background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 60%)', borderRadius: '50%', pointerEvents: 'none', filter: 'blur(50px)' }} />
        <div style={{ position: 'absolute', top: '30%', left: '20%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(52,211,153,0.08) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', filter: 'blur(30px)' }} />

        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.625rem',
          padding: '0.5rem 1.25rem', borderRadius: 999,
          background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)',
          marginBottom: '2rem', fontSize: '0.85rem', color: '#a5b4fc',
          boxShadow: '0 4px 20px rgba(99,102,241,0.15)',
          backdropFilter: 'blur(10px)',
        }}>
          <Zap size={14} className="text-indigo-400" />
          <span style={{ fontWeight: 600, letterSpacing: '0.02em' }}>المستشار المالي الذكي للسعودية 🇸🇦</span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: 'clamp(2.5rem, 7vw, 4.5rem)', fontWeight: 900,
          textAlign: 'center', lineHeight: 1.1, letterSpacing: '-0.04em',
          marginBottom: '1.5rem', maxWidth: 900,
          textShadow: '0 10px 40px rgba(0,0,0,0.5)'
        }}>
          <span style={{ color: 'var(--text-primary)' }}>تحكّم في مستقبلك المالي </span>
          <br />
          <span style={{ background: 'linear-gradient(135deg, #818cf8, #c084fc, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>بذكاء حقيقي</span>
        </h1>
        <p style={{ fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 650, lineHeight: 1.8, marginBottom: '3rem' }}>
          منصة SaaS متكاملة وفخمة لإدارة الميزانية الصفرية، تتبّع الديون الذكي، حاسبة الاستقلال المالي المبكر، والمستشار المدعوم بالذكاء الاصطناعي — مُصمَّمة خصيصاً لاحتياجات السوق السعودي.
        </p>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '5rem', position: 'relative', zIndex: 10 }}>
          <Link href="/auth/register" style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '1rem 2.5rem', borderRadius: 14, textDecoration: 'none',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff',
            fontWeight: 800, fontSize: '1.05rem',
            boxShadow: '0 10px 40px rgba(99,102,241,0.5)',
            transition: 'transform 0.2s',
          }}>
            ابدأ رحلتك مجاناً <ArrowLeft size={18} />
          </Link>
          <Link href="/auth/login" style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '1rem 2rem', borderRadius: 14, textDecoration: 'none',
            background: 'rgba(255,255,255,0.03)', color: '#e4e4e7',
            fontWeight: 600, fontSize: '1rem',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
            transition: 'background 0.2s',
          }}>
            <Lock size={16} /> تسجيل الدخول
          </Link>
        </div>

        {/* Dashboard Mockup */}
        <div style={{
          position: 'relative', width: '100%', maxWidth: 1000,
          borderRadius: 24, overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.8), 0 0 0 1px rgba(99,102,241,0.15)',
          transform: 'perspective(1000px) rotateX(2deg)',
          transformOrigin: 'top',
        }}>
          {/* Window bar */}
          <div style={{ direction: 'ltr', background: 'rgba(20,20,30,0.8)', backdropFilter: 'blur(20px)', padding: '0.875rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['#ff5f57','#febc2e','#28c840'].map((c,i) => <div key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />)}
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: '0.3rem 2rem', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lock size={10} /> finwise.sa
              </div>
            </div>
          </div>
          {/* HTML/CSS Dashboard Mockup */}
          <div style={{ width: '100%', aspectRatio: '16/9', background: '#0d0d12', display: 'flex', direction: 'rtl' }}>
            {/* Sidebar Mock */}
            <div style={{ width: '22%', background: '#111116', borderLeft: '1px solid rgba(255,255,255,0.05)', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}></div>
                <div style={{ height: 14, width: '60%', background: 'rgba(255,255,255,0.1)', borderRadius: 4 }}></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                <div style={{ height: 32, width: '100%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8 }}></div>
                <div style={{ height: 32, width: '90%', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}></div>
                <div style={{ height: 32, width: '85%', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}></div>
                <div style={{ height: 32, width: '95%', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}></div>
              </div>
            </div>
            {/* Main Area Mock */}
            <div style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', marginBottom: '0.25rem' }}>أهلاً بك، عبدالله 👋</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>إليك نظرة عامة على وضعك المالي اليوم.</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(99,102,241,0.2)' }}></div>
                </div>
              </div>
              {/* Stat Cards */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1, background: '#16161d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>إجمالي الراتب (مع البدلات)</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>14,500 <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ر.س</span></div>
                  <div style={{ fontSize: '0.65rem', color: '#34d399', marginTop: '0.5rem' }}>↑ +12% عن الشهر الماضي</div>
                </div>
                <div style={{ flex: 1, background: '#16161d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>الديون المتبقية</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f43f5e' }}>45,200 <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ر.س</span></div>
                  <div style={{ fontSize: '0.65rem', color: '#f43f5e', marginTop: '0.5rem' }}>↓ الدفع القادم: 1,200 ر.س</div>
                </div>
                <div style={{ flex: 1, background: '#16161d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, background: 'rgba(139,92,246,0.1)', borderRadius: '50%', filter: 'blur(20px)' }}></div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>توقعات صندوق الطوارئ</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#a78bfa' }}>32,000 <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ر.س</span></div>
                  <div style={{ width: '100%', height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, marginTop: '0.75rem' }}>
                    <div style={{ width: '75%', height: '100%', background: '#8b5cf6', borderRadius: 2 }}></div>
                  </div>
                </div>
              </div>
              {/* Bottom Area */}
              <div style={{ display: 'flex', gap: '1rem', flex: 1 }}>
                <div style={{ flex: 2, background: '#16161d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>تحليل النفقات والميزانية</div>
                  {/* Fake Chart Lines */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', height: '120px', gap: '1rem', paddingTop: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                      <div key={i} style={{ flex: 1, height: `${h}%`, background: 'linear-gradient(to top, rgba(99,102,241,0.8), rgba(139,92,246,0.4))', borderRadius: '4px 4px 0 0' }}></div>
                    ))}
                  </div>
                </div>
                <div style={{ flex: 1, background: '#16161d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>أحدث العمليات</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                    {[
                      { n: 'راتب المدرسة', v: '+12,400', c: '#34d399' },
                      { n: 'قسط السيارة', v: '-1,500', c: '#f43f5e' },
                      { n: 'اشتراك نتفليكس', v: '-65', c: '#f43f5e' }
                    ].map((tx, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(255,255,255,0.05)' }}></div>
                          <div style={{ fontSize: '0.75rem', color: '#e4e4e7' }}>{tx.n}</div>
                        </div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: tx.c }}>{tx.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Gradient overlay bottom */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(to top, #0d0d12 10%, transparent)' }} />
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <section style={{ padding: '3rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          {[
            { num: 2400, suffix: '+', label: 'مستخدم نشط' },
            { num: 98, suffix: '%', label: 'نسبة الرضا' },
            { num: 150, suffix: 'م+', label: 'ريال مُدار' },
            { num: 45, suffix: 'ثانية', label: 'وقت التسجيل' },
          ].map(s => (
            <div key={s.label}>
              <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', fontWeight: 900, color: '#6366f1', letterSpacing: '-0.03em' }}>
                <Counter end={s.num} suffix={s.suffix} />
              </div>
              <div style={{ fontSize: '0.8rem', color: '#52525b', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 1.5rem' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div style={{ display: 'inline-block', padding: '0.3rem 0.875rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 999, fontSize: '0.75rem', color: '#818cf8', marginBottom: '1rem' }}>الميزات</div>
            <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 900, letterSpacing: '-0.03em', color: '#f4f4f5', marginBottom: '0.75rem' }}>كل أدوات مالك في مكان واحد</h2>
            <p style={{ color: '#52525b', fontSize: '0.95rem', maxWidth: 480, margin: '0 auto' }}>من الراتب الحكومي حتى حساب FIRE — بُني لاحتياجات السوق السعودي</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            <FeatureCard icon={PieChart}   title="الميزانية الصفرية"       desc="وزّع كل ريال بذكاء. خصص، تتبّع، وحسّن إنفاقك شهرياً وفق قاعدة 50/30/20." color="#6366f1" glow="rgba(99,102,241,0.15)" />
            <FeatureCard icon={TrendingUp} title="الدخل والرواتب"          desc="يدعم سلّم رواتب الحكومة السعودية ويحتسب GOSI تلقائياً لمعلمي العقد." color="#60a5fa" glow="rgba(96,165,250,0.15)" />
            <FeatureCard icon={CreditCard} title="الديون والائتمان"        desc="تتبّع كل قرض وبطاقة. يحسب الفائدة المتبقية وموعد السداد الكامل." color="#f43f5e" glow="rgba(244,63,94,0.15)" />
            <FeatureCard icon={Target}     title="المشاريع والصناديق"     desc="أهداف مالية بمتابعة بصرية — منزل، تعليم الأبناء، سيارة، أو أي حلم تسعى إليه." color="#fbbf24" glow="rgba(251,191,36,0.15)" />
            <FeatureCard icon={Snowflake}  title="محرك كرة الثلج ❄️"      desc="احتسب ترتيب الديون الأمثل ووفّر آلاف الريالات بتسديد أسرع." color="#22d3ee" glow="rgba(34,211,238,0.15)" />
            <FeatureCard icon={Flame}      title="حاسبة FIRE 🔥"           desc="اعرف متى تستطيع التقاعد المبكر وكيف تصل لاستقلالك المالي بخطوات مدروسة." color="#f97316" glow="rgba(249,115,22,0.15)" />
            <FeatureCard icon={BarChart3}  title="التحليلات والتوقعات"    desc="مخطط توقعات ثروتك لـ10 سنوات مع عائد استثمار 7%. رؤية مالية حقيقية." color="#8b5cf6" glow="rgba(139,92,246,0.15)" />
            <FeatureCard icon={Bell}       title="التنبيهات الذكية"        desc="يُنبّهك عند تجاوز نسبة الدين 35% أو انخفاض صندوق الطوارئ عن الحد الآمن." color="#34d399" glow="rgba(52,211,153,0.15)" />
            <FeatureCard icon={Shield}     title="أمان وخصوصية تامة"      desc="بيانات مشفّرة، جلسات محمية بـ JWT، وكلمات مرور بـ bcrypt — معاييرك معاييرنا." color="#a78bfa" glow="rgba(167,139,250,0.15)" />
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div style={{ display: 'inline-block', padding: '0.3rem 0.875rem', background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 999, fontSize: '0.75rem', color: '#34d399', marginBottom: '1rem' }}>كيف يعمل</div>
            <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', fontWeight: 900, color: '#f4f4f5', letterSpacing: '-0.03em' }}>ثلاث خطوات للتحكم الكامل</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', position: 'relative' }}>
            {/* connector line */}
            <div style={{ position: 'absolute', top: 36, right: '16.6%', left: '16.6%', height: 1, background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #34d399)', opacity: 0.3 }} />
            {[
              { step: '01', icon: Users,    title: 'أنشئ حسابك',       desc: 'التسجيل في ثوانٍ — بريد إلكتروني وكلمة مرور فقط. تجربة 14 يوماً مجانية فوراً.',          color: '#6366f1' },
              { step: '02', icon: TrendingUp, title: 'أدخل بياناتك',  desc: 'أضف دخلك وديونك وأهدافك. المنصة تحسب كل شيء — الفائدة، GOSI، الصافي المتاح.',    color: '#8b5cf6' },
              { step: '03', icon: BarChart3, title: 'راقب وتحسّن',    desc: 'لوحة تحكم حية تُظهر صحتك المالية، توقعاتك، وتنبّهك عند الانحراف عن الخطة.',    color: '#34d399' },
            ].map(s => (
              <div key={s.step} style={{ textAlign: 'center' }}>
                <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: `linear-gradient(135deg, ${s.color}20, ${s.color}08)`, border: `2px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <s.icon size={28} style={{ color: s.color }} />
                  </div>
                  <div style={{ position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%', background: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 900, color: '#fff' }}>{s.step}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f4f4f5', marginBottom: '0.5rem' }}>{s.title}</div>
                <div style={{ fontSize: '0.82rem', color: '#52525b', lineHeight: 1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────────────── */}
      <section id="pricing" style={{ padding: '6rem 1.5rem' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div style={{ display: 'inline-block', padding: '0.3rem 0.875rem', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 999, fontSize: '0.75rem', color: '#fbbf24', marginBottom: '1rem' }}>الأسعار</div>
            <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', fontWeight: 900, color: '#f4f4f5', letterSpacing: '-0.03em', marginBottom: '0.625rem' }}>خطة لكل احتياج</h2>
            <p style={{ color: '#52525b', fontSize: '0.9rem' }}>لا عقود — لا رسوم خفية — ألغِ في أي وقت</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', alignItems: 'center' }}>
            <PlanCard name="مجاني" price={0} period="" icon={Zap} color="var(--text-muted)" grad="linear-gradient(135deg,#3f3f46,#27272a)"
              features={['لوحة التحكم','مصدر دخل واحد','ميزانية أساسية']} cta="ابدأ مجاناً" ctaHref="/auth/register" />
            <PlanCard name="احترافي" price={49} period="/شهر" icon={Star} color="#6366f1" grad="linear-gradient(135deg,#4f46e5,#7c3aed)"
              highlight trial="14 يوم مجاناً"
              features={['كل ميزات المجاني','دخل غير محدود','الديون والمشاريع','التحليلات وTFIRE','محرك كرة الثلج','تنبيهات ذكية']}
              cta="ابدأ التجربة المجانية" ctaHref="/auth/register" />
            <PlanCard name="مميز" price={99} period="/شهر" icon={Crown} color="#fbbf24" grad="linear-gradient(135deg,#b45309,#d97706)"
              trial="7 أيام مجاناً"
              features={['كل ميزات الاحترافي','مشاريع غير محدودة','تصدير PDF/Excel','5 حسابات عائلية','دعم أولوية']}
              cta="اشترك الآن" ctaHref="/auth/register" />
          </div>
        </div>
      </section>

      {/* ── Auth Gate highlight ────────────────────────────────────────────── */}
      <section style={{ padding: '4rem 1.5rem', background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.04))', borderTop: '1px solid rgba(99,102,241,0.1)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(99,102,241,0.12)', border: '1.5px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <Lock size={28} style={{ color: '#6366f1' }} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#f4f4f5', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>بياناتك — ملكك وحدك</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2rem', maxWidth: 520, margin: '0 auto 2rem' }}>
            كل مستخدم يرى بياناته الخاصة فقط. تسجيل الدخول مطلوب للوصول لجميع الصفحات والأدوات. جلساتك محمية بـ JWT مشفّر، وكلمات مرورك مؤمّنة بـ bcrypt.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[{ icon: Shield, text: 'تشفير SSL كامل' }, { icon: Lock, text: 'httpOnly Cookies' }, { icon: Award, text: 'bcrypt للمرور' }].map(b => (
              <div key={b.text} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 8, fontSize: '0.82rem', color: '#a78bfa' }}>
                <b.icon size={14} /> {b.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 900, color: '#f4f4f5', letterSpacing: '-0.02em' }}>ماذا يقول المستخدمون</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {[
              { name: 'فهد العتيبي', role: 'معلم حكومي', text: 'أخيراً تطبيق يفهم راتب المعلم ويحتسب GOSI تلقائياً! وفّرت 18,000 ريال في 6 أشهر بمحرك كرة الثلج.', stars: 5, color: '#6366f1' },
              { name: 'نورة الزهراني', role: 'موظفة بنك', text: 'لوحة التحكم تُظهر كل شيء دفعة واحدة. حاسبة FIRE أرت لي متى سأتقاعد بدقة لم أتوقعها. رائعة!', stars: 5, color: '#8b5cf6' },
              { name: 'خالد الدوسري', role: 'رجل أعمال', text: 'أستخدمه لإدارة مشاريع العائلة وصناديق تعليم أبنائي. الخطة المميزة تستحق كل ريال.', stars: 5, color: '#fbbf24' },
            ].map(t => (
              <div key={t.name} style={{ background: '#161622', border: '1px solid #2a2a3a', borderRadius: 16, padding: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                  {Array(t.stars).fill(0).map((_, i) => <Star key={i} size={14} style={{ color: '#fbbf24', fill: '#fbbf24' }} />)}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: '1.25rem' }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${t.color}, ${t.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', color: '#fff' }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#f4f4f5' }}>{t.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#52525b' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────────── */}
      <section style={{ padding: '6rem 1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 300, background: 'radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', maxWidth: 600, margin: '0 auto' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 8px 32px rgba(99,102,241,0.4)' }}>
            <Zap size={26} color="#fff" strokeWidth={2.5} />
          </div>
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 900, letterSpacing: '-0.04em', color: '#f4f4f5', marginBottom: '0.875rem' }}>
            ابدأ رحلتك المالية اليوم
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2.5rem', lineHeight: 1.6 }}>
            انضم لأكثر من 2,400 مستخدم يُديرون ثرواتهم بذكاء — تسجيل مجاني، لا بطاقة بنكية مطلوبة.
          </p>
          <Link href="/auth/register" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.625rem',
            padding: '1rem 2.5rem', borderRadius: 12, textDecoration: 'none',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff',
            fontWeight: 800, fontSize: '1.05rem',
            boxShadow: '0 8px 32px rgba(99,102,241,0.45)',
          }}>
            إنشاء حساب مجاني <ArrowLeft size={17} />
          </Link>
          <div style={{ marginTop: '1rem', fontSize: '0.78rem', color: '#3f3f46' }}>14 يوم تجريبي مجاني · لا بطاقة بنكية · إلغاء في أي وقت</div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer style={{ padding: '2.5rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={14} color="#fff" strokeWidth={2.5} />
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#52525b' }}>FinWise AR © 2026</span>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {[
              { href: '/pricing', label: 'الأسعار' },
              { href: '/auth/login', label: 'تسجيل الدخول' },
              { href: '/auth/register', label: 'إنشاء حساب' },
            ].map(l => (
              <Link key={l.href} href={l.href} style={{ fontSize: '0.82rem', color: '#3f3f46', textDecoration: 'none' }}>{l.label}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

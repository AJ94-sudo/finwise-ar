'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NotificationsPopover } from '@/components/notifications-popover';
import {
  LayoutDashboard, TrendingUp, CreditCard,
  Target, PieChart, ArrowDownToLine,
  Sun, Moon, Zap, BarChart3, LogOut, User, Calendar, Flame, Settings, ScanLine, X, Shield, Sparkles, Landmark, Trophy
} from 'lucide-react';

const NAV = [
  { href: '/dashboard',           icon: LayoutDashboard,  label: 'لوحة التحكم',       section: 'main' },
  { href: '/income',              icon: TrendingUp,       label: 'الدخل والرواتب',     section: 'main' },
  { href: '/debts',               icon: CreditCard,       label: 'الديون والائتمان',   section: 'main' },
  { href: '/projects',            icon: Target,           label: 'المشاريع والصناديق', section: 'main' },
  { href: '/budget',              icon: PieChart,         label: 'الميزانية الصفرية',  section: 'main' },
  { href: '/goals',               icon: Target,           label: 'أهداف الادخار',      section: 'main' },
  { href: '/investments',         icon: TrendingUp,       label: 'محفظة الاستثمارات', section: 'main' },
  { href: '/banks',               icon: Landmark,         label: 'الحسابات البنكية',  section: 'main' },
  { href: '/fire',                icon: Flame,            label: 'حاسبة FIRE 🔥',      section: 'main' },
  { href: '/advisor',             icon: Sparkles,         label: 'المستشار الذكي 🤖',   section: 'tools' },
  { href: '/challenges',          icon: Trophy,           label: 'التحديات والجوائز 🏆', section: 'tools' },
  { href: '/analytics',           icon: BarChart3,        label: 'التحليلات والتقارير', section: 'tools' },
  { href: '/subscriptions',       icon: Calendar,         label: 'إدارة الاشتراكات',   section: 'tools' },
  { href: '/transactions/import', icon: ArrowDownToLine,  label: 'استيراد العمليات',   section: 'tools' },
  { href: '/settings',            icon: Settings,         label: 'الإعدادات',         section: 'tools' },
];

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

interface AuthUser { name: string; email: string; plan: string; planLabel: string; planColor: string; role: string; }

export function NavSidebar({ isOpen, onClose, appName = 'FinWise AR' }: { isOpen?: boolean, onClose?: () => void, appName?: string }) {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(true);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const now = new Date();

  useEffect(() => {
    const t = document.documentElement.getAttribute('data-theme');
    setIsDark(t !== 'light');
    // Fetch current user
    fetch('/api/auth/me').then(r => r.json()).then(d => { if (d.user) setAuthUser(d.user); }).catch(() => {});
  }, []);

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('fw-theme', next); } catch {}
    setIsDark(!isDark);
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>

      {/* ── Brand ── */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          {/* Logo mark */}
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Zap size={17} color="#fff" strokeWidth={2.5} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>
              {appName}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
              المستشار المالي
            </div>
          </div>
          {/* Notifications */}
          {authUser && <NotificationsPopover />}
          
          {/* Theme toggle */}
          <button className="btn-theme" onClick={toggleTheme}
            title={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}>
            {isDark
              ? <Sun size={14} style={{ color: 'var(--warning)' }} />
              : <Moon size={14} style={{ color: 'var(--accent)' }} />
            }
          </button>
          
          {/* Close button for mobile */}
          <button className="btn-theme lg:hidden" onClick={onClose} title="إغلاق">
            <X size={16} />
          </button>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">القائمة الرئيسية</div>
        {NAV.filter(n => n.section === 'main').map(({ href, icon: Icon, label }) => {
          const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href} className={`nav-link ${active ? 'active' : ''}`}>
              <Icon size={16} className="nav-icon" />
              <span style={{ flex: 1, fontSize: '0.855rem' }}>{label}</span>
              {active && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(255,255,255,0.7)', flexShrink: 0 }} />}
            </Link>
          );
        })}
        <div className="nav-section-label" style={{ marginTop: '1rem' }}>الأدوات</div>
        {NAV.filter(n => n.section === 'tools').map(({ href, icon: Icon, label }) => {
          const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href} className={`nav-link ${active ? 'active' : ''}`}>
              <Icon size={16} className="nav-icon" />
              <span style={{ flex: 1, fontSize: '0.855rem' }}>{label}</span>
              {active && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(255,255,255,0.7)', flexShrink: 0 }} />}
            </Link>
          );
        })}
        {authUser?.role === 'admin' && (() => {
          const active = pathname.startsWith('/admin');
          return (
            <Link href="/admin" className={`nav-link ${active ? 'active' : ''}`} style={active ? {} : { marginTop: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
              <Shield size={16} className="nav-icon" style={{ color: active ? '#fff' : '#a5b4fc' }} />
              <span style={{ flex: 1, fontSize: '0.855rem', fontWeight: 600, color: active ? '#fff' : '#a5b4fc' }}>لوحة الإدارة</span>
              {active && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(255,255,255,0.7)', flexShrink: 0 }} />}
            </Link>
          );
        })()}
      </nav>

      {/* ── Footer: User Card ── */}
      <div className="sidebar-footer" style={{ padding: '0.875rem', borderTop: '1px solid var(--sidebar-border)' }}>
        {authUser ? (
          <div>
            {/* User row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.625rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={15} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{authUser.name}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{authUser.email}</div>
              </div>
            </div>
            {/* Plan badge + logout */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: 5, background: authUser.planColor + '18', color: authUser.planColor }}>● {authUser.planLabel}</span>
              <button
                onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/auth/login'; }}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', padding: '0.25rem 0.375rem', borderRadius: 5 }}
                title="تسجيل الخروج">
                <LogOut size={13} /> خروج
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.78rem', marginBottom: 3 }}>﷼ الريال السعودي</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{MONTHS[now.getMonth()]} {now.getFullYear()}</div>
          </div>
        )}
      </div>
    </aside>
  );
}

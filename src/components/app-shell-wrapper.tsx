'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { NavSidebar } from '@/components/nav-sidebar';
import { FloatingAdvisor } from '@/components/floating-advisor';
import { Menu, Zap } from 'lucide-react';

export function AppShellWrapper({ children, appName = 'FinWise AR' }: { children: React.ReactNode; appName?: string }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Public paths where the sidebar should NOT be shown
  const isPublic = pathname === '/' || pathname.startsWith('/auth') || pathname.startsWith('/pricing') || pathname.startsWith('/admin');

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <div className="app-shell">
      {/* Mobile Header */}
      <div className="mobile-header flex items-center justify-between lg:hidden w-full p-4 bg-[var(--bg-surface)] rounded-xl border border-[var(--border)]">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Zap size={14} color="#fff" strokeWidth={2.5} />
          </div>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>{appName}</div>
        </div>
        <button className="mobile-header-btn" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
      </div>

      <div 
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''} lg:hidden`}
        onClick={() => setSidebarOpen(false)}
      />

      <NavSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} appName={appName} />
      
      <main className="main-scroll relative">
        {children}
        <FloatingAdvisor />
      </main>
    </div>
  );
}

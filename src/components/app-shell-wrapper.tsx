'use client';

import { usePathname } from 'next/navigation';
import { NavSidebar } from '@/components/nav-sidebar';
import { FloatingAdvisor } from '@/components/floating-advisor';

export function AppShellWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Public paths where the sidebar should NOT be shown
  const isPublic = pathname === '/' || pathname.startsWith('/auth') || pathname.startsWith('/pricing');

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <div className="app-shell">
      <NavSidebar />
      <main className="main-scroll relative">
        {children}
        <FloatingAdvisor />
      </main>
    </div>
  );
}

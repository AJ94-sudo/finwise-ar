import type { Metadata } from 'next';
import { Noto_Sans_Arabic } from 'next/font/google';
import './globals.css';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { AppShellWrapper } from '@/components/app-shell-wrapper';

const noto = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'المستشار المالي الذكي',
  description: 'نظام مالي شخصي: الدخل، الديون، المشاريع، الميزانية',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let brandColor = '#6366f1';
  let appName = 'FinWise AR';
  let currency = 'ر.س';

  try {
    const allSettings = await db.select().from(settings).all();
    for (const s of allSettings) {
      if (s.key === 'brand_color') brandColor = s.value;
      if (s.key === 'app_name') appName = s.value;
      if (s.key === 'currency_symbol') currency = s.value;
    }
  } catch (e) {
    console.error('Failed to load settings', e);
  }

  return (
    <html lang="ar" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <style>{`
          :root {
            --accent: ${brandColor} !important;
          }
          .btn-primary { background: var(--accent) !important; color: #fff !important; }
        `}</style>
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            try {
              var t = localStorage.getItem('fw-theme') || 'dark';
              document.documentElement.setAttribute('data-theme', t);
            } catch(e) {}
          })();
        `}} />
      </head>
      <body className={noto.variable}>
        <div className="bg-glow"></div>
        <div className="bg-glow-2"></div>
        <AppShellWrapper appName={appName}>
          {children}
        </AppShellWrapper>
      </body>
    </html>
  );
}

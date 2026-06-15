import type { Metadata } from 'next';
import { Noto_Sans_Arabic } from 'next/font/google';
import './globals.css';
import { AppShellWrapper } from '@/components/app-shell-wrapper';

const noto = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FinWise AR — المستشار المالي الذكي',
  description: 'نظام مالي شخصي: الدخل، الديون، المشاريع، الميزانية — بالريال السعودي',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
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
        <AppShellWrapper>
          {children}
        </AppShellWrapper>
      </body>
    </html>
  );
}

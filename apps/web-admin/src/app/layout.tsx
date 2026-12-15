import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { AdminStoreProvider } from '@/services/AdminStoreContext';
import { AdminShell } from '@/components/layout/AdminShell';

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-playfair',
  weight: ['600', '700'],
});

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Apex Admin CMS — Trải nghiệm văn hóa Việt',
  description:
    'Hệ thống quản trị nội dung hỗ trợ nghệ nhân (Assisted CMS) và kiểm duyệt đồng thuận di sản làng nghề Việt Nam.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${playfair.variable} ${inter.variable}`}>
      <body className="antialiased">
        <AdminStoreProvider>
          <AdminShell>{children}</AdminShell>
        </AdminStoreProvider>
      </body>
    </html>
  );
}

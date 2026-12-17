import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AttendanceProvider } from '@/context/AttendanceContext';
import { AppShell } from '@/components/AppShell';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://lopdiemdanh.vercel.app'),
  title: 'Lopdiemdanh.vercel.app | Điểm danh QR & Quản lý Điện thoại - STEM',
  description:
    'Hệ thống Điểm danh tự động bằng mã QR & Quản lý tủ điện thoại 50 ô trong giờ học — Dự án STEM-STEAM của Thầy Trương Minh Điệp, TT GDNN-GDTX THỦ ĐỨC.',
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    url: 'https://lopdiemdanh.vercel.app/',
    siteName: 'Lopdiemdanh.vercel.app',
    title: 'Lopdiemdanh.vercel.app | Điểm danh QR & Quản lý Điện thoại - STEM',
    description:
      'Điểm danh QR tự động & quản lý tủ điện thoại 50 ô — Hệ sinh thái thaydieppro.vercel.app (Thầy Trương Minh Điệp).',
    locale: 'vi_VN',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Lớp Điểm Danh',
  },
  icons: {
    icon: '/icons/icon-192.svg',
    apple: '/icons/icon-192.svg',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0f172a' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1120' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8fafc] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">
        <AttendanceProvider>
          <AppShell>{children}</AppShell>
        </AttendanceProvider>
      </body>
    </html>
  );
}

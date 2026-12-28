import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-forma-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-forma-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-forma-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Forma UI — 前端组件库交互演示台',
  description: '克制、高密度的 React 前端组件库与实时主题令牌交互演示台。',
  openGraph: {
    title: 'Forma UI — 前端组件库交互演示台',
    description: '克制、高密度的 React 前端组件库与实时主题令牌交互演示台。',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Forma UI — 前端组件库交互演示台',
    description: '克制、高密度的 React 前端组件库与实时主题令牌交互演示台。',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-CN"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-zinc-50 text-zinc-900 antialiased transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

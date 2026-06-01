import type { Metadata } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['600', '700', '800'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'MACRS AI — Multi-Agent Cognitive Reasoning',
  description: 'Five AI agents working together to answer your questions',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${syne.variable} ${dmSans.variable} antialiased min-h-screen flex flex-col`}
        style={{ fontFamily: 'var(--font-dm), system-ui, sans-serif' }}
      >
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

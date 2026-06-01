'use client';

import MacrsLogo from '@/components/ui/MacrsLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="macrs-bg flex items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <MacrsLogo size="lg" />
        </div>
        <div
          className="rounded-2xl p-8"
          style={{
            background: 'rgba(8, 12, 28, 0.85)',
            border: '1px solid rgba(120,140,200,0.15)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div className="text-center mb-8">
            <h2
              className="text-2xl font-bold text-white"
              style={{ fontFamily: 'var(--font-syne)' }}
            >
              {title}
            </h2>
            <p className="text-slate-400 mt-2 text-sm">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

interface MacrsLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function MacrsLogo({ size = 'md', showText = true }: MacrsLogoProps) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="flex items-center gap-3">
      <div
        className={`${iconSize} relative rounded-xl flex items-center justify-center shrink-0`}
        style={{
          background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(167,139,250,0.2))',
          border: '1px solid rgba(34,211,238,0.3)',
          boxShadow: '0 0 24px rgba(34,211,238,0.15)',
        }}
      >
        <svg viewBox="0 0 32 32" className="w-[55%] h-[55%]" fill="none">
          <circle cx="16" cy="16" r="4" fill="#22d3ee" opacity="0.9" />
          <circle cx="8" cy="10" r="2.5" fill="#a78bfa" />
          <circle cx="24" cy="10" r="2.5" fill="#fbbf24" />
          <circle cx="8" cy="22" r="2.5" fill="#34d399" />
          <circle cx="24" cy="22" r="2.5" fill="#fb7185" />
          <line x1="16" y1="16" x2="8" y2="10" stroke="#22d3ee" strokeWidth="0.8" opacity="0.5" />
          <line x1="16" y1="16" x2="24" y2="10" stroke="#22d3ee" strokeWidth="0.8" opacity="0.5" />
          <line x1="16" y1="16" x2="8" y2="22" stroke="#22d3ee" strokeWidth="0.8" opacity="0.5" />
          <line x1="16" y1="16" x2="24" y2="22" stroke="#22d3ee" strokeWidth="0.8" opacity="0.5" />
        </svg>
      </div>
      {showText && (
        <div>
          <p
            className={`${textSize} font-bold tracking-tight text-gradient`}
            style={{ fontFamily: 'var(--font-syne), sans-serif' }}
          >
            MACRS
          </p>
          {size !== 'sm' && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 leading-none mt-0.5">
              Cognitive AI
            </p>
          )}
        </div>
      )}
    </div>
  );
}

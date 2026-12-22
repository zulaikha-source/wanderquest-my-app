import React from 'react';

interface RibbonHeaderProps {
  title: string;
  subtitle?: string;
  tone?: 'teal' | 'orange' | 'jungle' | 'gold';
  className?: string;
}

const TONE_MAP = {
  teal: {
    main: '#0f7c8c',
    fold: '#0a5864',
    text: '#fbf4e4',
  },
  orange: {
    main: '#e2552d',
    fold: '#a93b1c',
    text: '#fbf4e4',
  },
  jungle: {
    main: '#2f8f4e',
    fold: '#1f6234',
    text: '#fbf4e4',
  },
  gold: {
    main: '#e8a317',
    fold: '#b87d0b',
    text: '#1d2433',
  },
};

export const RibbonHeader: React.FC<RibbonHeaderProps> = ({
  title,
  subtitle,
  tone = 'teal',
  className = '',
}) => {
  const palette = TONE_MAP[tone];

  return (
    <div className={`inline-flex flex-col items-center max-w-full ${className}`}>
      <div className="relative inline-flex items-center justify-center max-w-full">
        <svg
          width="36"
          height="46"
          viewBox="0 0 36 46"
          aria-hidden="true"
          className="-mr-3 mt-3 shrink-0 drop-shadow-[0_3px_0_rgba(29,36,51,0.2)]"
        >
          <path
            d="M35 8 L4 8 L14 23 L4 38 L35 38 Z"
            fill={palette.fold}
            stroke="#1d2433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>

        <div
          style={{ backgroundColor: palette.main, color: palette.text }}
          className="relative z-10 min-w-0 rounded-2xl border-[2.5px] border-[#1d2433] px-5 sm:px-7 py-2.5 shadow-[0_4px_0_#1d2433]"
        >
          <div className="pointer-events-none absolute inset-x-3 top-1.5 h-1 rounded-full bg-white/25" />
          <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight leading-tight text-center text-balance">
            {title}
          </h2>
        </div>

        <svg
          width="36"
          height="46"
          viewBox="0 0 36 46"
          aria-hidden="true"
          className="-ml-3 mt-3 shrink-0 drop-shadow-[0_3px_0_rgba(29,36,51,0.2)]"
        >
          <path
            d="M1 8 L32 8 L22 23 L32 38 L1 38 Z"
            fill={palette.fold}
            stroke="#1d2433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {subtitle && (
        <p className="mt-2 text-sm font-semibold text-[#1d2433]/80 text-center max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
};

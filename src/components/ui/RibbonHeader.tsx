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

  // Clean section heading with a coloured accent (was a cartoon ribbon banner)
  return (
    <div className={`inline-flex flex-col items-center max-w-full ${className}`}>
      <div className="inline-flex items-center gap-3 max-w-full">
        <span aria-hidden="true" className="h-[3px] w-6 sm:w-10 rounded-full shrink-0" style={{ backgroundColor: palette.main }} />
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-center text-balance text-[#1d2433]">
          {title}
        </h2>
        <span aria-hidden="true" className="h-[3px] w-6 sm:w-10 rounded-full shrink-0" style={{ backgroundColor: palette.main }} />
      </div>

      {subtitle && (
        <p className="mt-2 text-sm font-medium text-[#1d2433]/70 text-center max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
};

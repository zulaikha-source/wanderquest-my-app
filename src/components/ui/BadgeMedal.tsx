import React from 'react';

interface BadgeMedalProps {
  title: string;
  subtitle?: string;
  unlocked: boolean;
  icon: React.ReactNode;
  accentColor?: string;
  compact?: boolean;
  onClick?: () => void;
}

export const BadgeMedal: React.FC<BadgeMedalProps> = ({
  title,
  subtitle,
  unlocked,
  icon,
  accentColor = '#e8a317',
  compact = false,
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      title={title}
      className={`group flex flex-col items-center text-center transition-transform duration-200 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-2xl' : ''
      }`}
    >
      <div className="relative flex flex-col items-center">
        {!compact && (
          <div
            aria-hidden="true"
            className={`w-7 h-3 -mb-1 rounded-t-md border border-[#1d2433]/15 ${
              unlocked ? 'bg-[#e2552d]' : 'bg-[#d4cbb8]'
            }`}
          />
        )}

        <div
          style={{ backgroundColor: unlocked ? accentColor : '#e6decb' }}
          className={`relative flex items-center justify-center rounded-full border border-[#1d2433]/15 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-transform duration-200 group-hover:rotate-3 ${
            compact ? 'w-11 h-11' : 'w-16 h-16'
          } ${unlocked ? '' : 'opacity-65 grayscale'}`}
        >
          <div
            className={`flex items-center justify-center rounded-full border-2 border-[#1d2433]/25 bg-[#fbf4e4] ${
              compact ? 'w-8 h-8' : 'w-12 h-12'
            }`}
          >
            {icon}
          </div>

          {!unlocked && (
            <span
              aria-label="Locked"
              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#1d2433] text-[#fbf4e4] text-[10px] font-bold flex items-center justify-center border border-[#fbf4e4]"
            >
              ?
            </span>
          )}
        </div>
      </div>

      {!compact && (
        <div className="mt-2 max-w-[120px]">
          <p className="font-display font-bold text-xs sm:text-sm text-[#1d2433] leading-tight">
            {title}
          </p>
          {subtitle && (
            <p className="text-[11px] font-semibold text-[#1d2433]/65 mt-0.5">
              {unlocked ? subtitle : 'Visit to unlock'}
            </p>
          )}
        </div>
      )}
    </Wrapper>
  );
};

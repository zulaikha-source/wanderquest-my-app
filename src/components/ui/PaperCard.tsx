import React from 'react';

interface PaperCardProps {
  children: React.ReactNode;
  className?: string;
  awningVariant?: 'teal' | 'orange' | 'jungle';
  awningLabel?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  children,
  className = '',
  awningVariant,
  awningLabel,
  interactive = false,
  onClick,
}) => {
  const awningClass =
    awningVariant === 'orange'
      ? 'awning-stripes-orange'
      : awningVariant === 'jungle'
      ? 'awning-stripes-jungle'
      : 'awning-stripes-teal';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`paper-grain text-left rounded-3xl border border-[#1d2433]/10 bg-white/70 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden transition-transform duration-200 ease-out ${
        interactive || onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-18px_rgba(29,36,51,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]'
          : ''
      } ${className}`}
    >
      {awningVariant && (
        <div className="relative">
          <div className={`h-1.5 w-full ${awningClass}`} />
          {awningLabel && (
            <div className="px-4 pt-3 -mb-2 flex items-center justify-between">
              <span className="font-display font-bold text-[11px] uppercase tracking-[0.12em] text-[#0f7c8c]">
                {awningLabel}
              </span>
            </div>
          )}
        </div>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </Tag>
  );
};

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
      className={`paper-grain text-left rounded-3xl border-[2.5px] border-[#1d2433] shadow-[0_5px_0_#1d2433] overflow-hidden transition-transform duration-200 ease-out ${
        interactive || onClick
          ? 'cursor-pointer hover:-translate-y-1 hover:-rotate-[0.6deg] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]'
          : ''
      } ${className}`}
    >
      {awningVariant && (
        <div className="relative border-b-[2.5px] border-[#1d2433]">
          <div className={`h-5 w-full ${awningClass}`} />
          <div
            aria-hidden="true"
            className="h-2.5 w-full bg-[#fbf4e4] border-t-2 border-[#1d2433]/20 flex items-center justify-between px-3"
          />
          {awningLabel && (
            <div className="bg-[#fbf4e4] px-4 pb-2 pt-0.5 flex items-center justify-between">
              <span className="font-display font-bold text-xs tracking-wide text-[#0f7c8c]">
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

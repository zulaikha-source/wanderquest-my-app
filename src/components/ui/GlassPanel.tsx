import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  titleIcon?: React.ReactNode;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  className = '',
  title,
  titleIcon,
}) => {
  return (
    <section
      className={`rounded-3xl border-[2.5px] border-[#1d2433] bg-[#fbf4e4]/85 backdrop-blur-md shadow-[0_6px_20px_rgba(29,36,51,0.14),0_4px_0_#1d2433] p-4 ${className}`}
    >
      {title && (
        <header className="flex items-center gap-2 mb-2.5 pb-2 border-b-2 border-[#1d2433]/10">
          {titleIcon && <span className="shrink-0">{titleIcon}</span>}
          <h3 className="font-display text-base font-extrabold text-[#1d2433] leading-none">
            {title}
          </h3>
        </header>
      )}
      {children}
    </section>
  );
};

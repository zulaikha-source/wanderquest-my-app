import React from 'react';
import { audioEngine } from '../../utils/audio';

interface ChunkyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'jungle' | 'orange' | 'gold' | 'teal' | 'cream';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  silent?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ChunkyButtonProps['variant']>, string> = {
  jungle: 'bg-[#2f8f4e] text-[#fbf4e4] hover:bg-[#36a158]',
  orange: 'bg-[#e2552d] text-[#fbf4e4] hover:bg-[#ed623a]',
  gold: 'bg-[#e8a317] text-[#1d2433] hover:bg-[#f2b12b]',
  teal: 'bg-[#0f7c8c] text-[#fbf4e4] hover:bg-[#1391a3]',
  cream: 'bg-[#fbf4e4] text-[#1d2433] hover:bg-[#fff9ec]',
};

const SIZE_CLASSES: Record<NonNullable<ChunkyButtonProps['size']>, string> = {
  sm: 'px-3.5 py-1.5 text-sm rounded-2xl',
  md: 'px-5 py-2.5 text-base rounded-2xl',
  lg: 'px-6 py-3 text-lg rounded-[20px]',
};

export const ChunkyButton: React.FC<ChunkyButtonProps> = ({
  variant = 'orange',
  size = 'md',
  icon,
  children,
  className = '',
  onClick,
  disabled,
  silent = false,
  type = 'button',
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !silent) {
      audioEngine.playClick();
    }
    onClick?.(e);
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center gap-2 font-display font-bold border border-[#1d2433]/15 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-all duration-100 ease-out whitespace-nowrap shrink-0 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf4e4] active:translate-y-[1px] active:scale-[0.97] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 disabled:active:scale-100 disabled:active:shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-1 h-[2px] rounded-full bg-white/30"
      />
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};

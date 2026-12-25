import React from 'react';
import { audioEngine } from '../../utils/audio';

interface WoodenSignTabProps {
  label: string;
  active?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
  badgeText?: string;
}

export const WoodenSignTab: React.FC<WoodenSignTabProps> = ({
  label,
  active = false,
  icon,
  onClick,
  badgeText,
}) => {
  const handleClick = () => {
    audioEngine.playClick();
    onClick();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-current={active ? 'page' : undefined}
      className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-2xl cursor-pointer select-none shrink-0"
    >
      <div className="flex items-center justify-between w-10 px-1 pointer-events-none" aria-hidden="true">
        <span className="w-[2.5px] h-2.5 bg-[#1d2433] rounded-full" />
        <span className="w-[2.5px] h-2.5 bg-[#1d2433] rounded-full" />
      </div>

      <div
        className={`relative flex items-center gap-2 rounded-2xl border border-[#1d2433]/15 px-4 py-2 transition-transform duration-150 origin-top group-hover:rotate-[1.2deg] group-active:translate-y-[1px] whitespace-nowrap shrink-0 ${
          active
            ? 'bg-[#e8a317] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
            : 'bg-[#e9c893] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#f2d5a4]'
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1 h-[2px] rounded-full bg-white/30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1.5 top-1.5 w-1.5 h-1.5 rounded-full bg-[#1d2433]/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1.5 top-1.5 w-1.5 h-1.5 rounded-full bg-[#1d2433]/35"
        />

        {icon && <span className="shrink-0 flex items-center">{icon}</span>}
        <span className="font-display font-bold text-sm sm:text-base tracking-tight">
          {label}
        </span>
        {badgeText && (
          <span className="ml-0.5 text-xs font-extrabold tabular-nums text-[#1d2433]/80">
            · {badgeText}
          </span>
        )}
      </div>
    </button>
  );
};

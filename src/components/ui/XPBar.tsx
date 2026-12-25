import React from 'react';
import { useCountUp } from '../../hooks/useCountUp';

interface XPBarProps {
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpPerLevel: number;
}

export const XPBar: React.FC<XPBarProps> = ({
  xp,
  level,
  xpIntoLevel,
  xpPerLevel,
}) => {
  const animatedXp = useCountUp(xp, 550);
  const pct = Math.min(100, Math.max(0, Math.round((xpIntoLevel / xpPerLevel) * 100)));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#e8a317] border border-[#1d2433]/15 font-display font-extrabold text-xs text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)] tabular-nums">
            {level}
          </span>
          <span className="font-display font-bold text-sm text-[#1d2433]">
            Level {level} Explorer
          </span>
        </div>
        <span className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
          {animatedXp} XP
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={xpIntoLevel}
        aria-valuemin={0}
        aria-valuemax={xpPerLevel}
        aria-label="Experience progress toward next level"
        className="relative h-4 w-full rounded-full bg-[#e6dcc4] border border-[#1d2433]/15 overflow-hidden shadow-inner"
      >
        <div
          style={{ width: `${pct}%` }}
          className="h-full rounded-full bg-gradient-to-r from-[#2f8f4e] via-[#47aa65] to-[#e8a317] transition-[width] duration-500 ease-out relative"
        >
          <span className="absolute inset-x-2 top-0.5 h-1 rounded-full bg-white/35" />
        </div>
      </div>

      <div className="flex justify-between text-[11px] font-semibold text-[#1d2433]/70 mt-1 tabular-nums">
        <span>{xpIntoLevel} / {xpPerLevel} XP to Level {level + 1}</span>
        <span>{pct}%</span>
      </div>
    </div>
  );
};

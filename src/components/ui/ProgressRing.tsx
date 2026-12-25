import React from 'react';
import { useCountUp } from '../../hooks/useCountUp';

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 64,
  strokeWidth = 7,
  color = '#2f8f4e',
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const displayPercent = useCountUp(clamped, 600);
  const radius = (size - strokeWidth - 4) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center gap-1 shrink-0">
      <div
        className="relative inline-flex items-center justify-center rounded-full bg-[#fbf4e4] border border-[#1d2433]/15 shadow-[0_1px_3px_rgba(29,36,51,0.12)]"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e4dac1"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>
        <span className="absolute font-display font-extrabold text-xs sm:text-sm text-[#1d2433] tabular-nums">
          {displayPercent}%
        </span>
      </div>
      {label && (
        <span className="text-[11px] font-bold text-[#1d2433]/75 whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
};

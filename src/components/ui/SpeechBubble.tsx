import React from 'react';

interface SpeechBubbleProps {
  children: React.ReactNode;
  speaker?: string;
  tailPosition?: 'left' | 'bottom' | 'top';
  className?: string;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  children,
  speaker,
  tailPosition = 'left',
  className = '',
}) => {
  return (
    <div
      className={`relative rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] px-4 py-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] ${className}`}
    >
      {speaker && (
        <p className="font-display font-extrabold text-xs text-[#e2552d] mb-0.5">
          {speaker}
        </p>
      )}
      <div className="text-sm font-semibold text-[#1d2433] leading-snug">
        {children}
      </div>

      {tailPosition === 'left' && (
        <svg
          width="14"
          height="18"
          viewBox="0 0 14 18"
          aria-hidden="true"
          className="absolute -left-[12px] top-4"
        >
          <path d="M14 2 L2 9 L14 16 Z" fill="#fbf4e4" />
          <path
            d="M14 2 L2 9 L14 16"
            fill="none"
            stroke="#1d2433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {tailPosition === 'bottom' && (
        <svg
          width="18"
          height="14"
          viewBox="0 0 18 14"
          aria-hidden="true"
          className="absolute left-6 -bottom-[12px]"
        >
          <path d="M2 0 L9 12 L16 0 Z" fill="#fbf4e4" />
          <path
            d="M2 0 L9 12 L16 0"
            fill="none"
            stroke="#1d2433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {tailPosition === 'top' && (
        <svg
          width="18"
          height="14"
          viewBox="0 0 18 14"
          aria-hidden="true"
          className="absolute left-6 -top-[12px]"
        >
          <path d="M2 14 L9 2 L16 14 Z" fill="#fbf4e4" />
          <path
            d="M2 14 L9 2 L16 14"
            fill="none"
            stroke="#1d2433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};

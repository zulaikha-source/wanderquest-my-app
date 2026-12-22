import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const HornbillSVG: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 86,
}) => {
  return (
    <svg viewBox="0 0 110 70" width={size} height={size * 0.64} className={className} aria-hidden="true">
      <path d="M44 30 Q58 6 76 14 Q65 28 54 34 Z" fill="#1d2433" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M12 36 L34 33 L35 42 L14 45 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M21 35 L22 44" stroke="#1d2433" strokeWidth="3.5" />
      <ellipse cx="48" cy="37" rx="18" ry="11" fill="#1d2433" stroke="#1d2433" strokeWidth="2.5" />
      <ellipse cx="46" cy="42" rx="11" ry="5" fill="#fbf4e4" />
      <path d="M42 35 Q50 56 68 48 Q56 38 50 33 Z" fill="#273247" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="67" cy="31" r="7" fill="#1d2433" />
      <circle cx="68" cy="30" r="2" fill="#fbf4e4" />
      <path d="M72 28 Q94 25 99 35 Q85 37 72 34 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M68 23 Q79 14 86 22 Q80 26 71 27 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
    </svg>
  );
};

export const TrishawRiderSVG: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 112,
}) => {
  return (
    <svg viewBox="0 0 130 90" width={size} height={size * 0.7} className={className} aria-hidden="true">
      <ellipse cx="64" cy="82" rx="46" ry="5" fill="#1d2433" opacity="0.16" />
      <path d="M22 46 L26 19 L58 17 L64 46" fill="none" stroke="#1d2433" strokeWidth="2.5" />
      <path d="M18 22 Q41 10 64 20 L60 27 Q41 21 20 28 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="26" r="3" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
      <circle cx="35" cy="24" r="3" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.5" />
      <circle cx="47" cy="24" r="3" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
      <circle cx="58" cy="25" r="3" fill="#8fd3f4" stroke="#1d2433" strokeWidth="1.5" />
      <path d="M22 46 L60 46 L56 67 L26 67 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="28" y="51" width="24" height="10" rx="4" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
      <circle cx="80" cy="34" r="7.5" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2.4" />
      <path d="M68 31 Q80 20 92 31 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.2" />
      <path d="M72 42 L88 42 L91 58 L71 58 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M56 64 L82 64 L96 47 L88 46" fill="none" stroke="#1d2433" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="69" r="11" fill="#fbf4e4" stroke="#1d2433" strokeWidth="3" />
      <circle cx="34" cy="69" r="3" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
      <circle cx="96" cy="69" r="11" fill="#fbf4e4" stroke="#1d2433" strokeWidth="3" />
      <circle cx="96" cy="69" r="3" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
    </svg>
  );
};

export const SleepingCatSVG: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 70,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 90 65" width={size} height={size * 0.72} className={className} aria-hidden="true">
      <rect x="8" y="46" width="74" height="13" rx="4" fill="#d9c6a5" stroke="#1d2433" strokeWidth="2.4" />
      <line x1="30" y1="46" x2="30" y2="59" stroke="#1d2433" strokeWidth="1.5" opacity="0.35" />
      <line x1="56" y1="46" x2="56" y2="59" stroke="#1d2433" strokeWidth="1.5" opacity="0.35" />

      <g className={!reducedMotion ? 'animate-cat-breathe' : undefined}>
        <ellipse cx="48" cy="39" rx="20" ry="11" fill="#f3a852" stroke="#1d2433" strokeWidth="2.5" />
        <path d="M44 29 Q56 28 62 36 Q52 40 44 29 Z" fill="#1d2433" opacity="0.82" />
        <path d="M66 41 Q76 38 72 45 Q65 48 56 46" fill="#f3a852" stroke="#1d2433" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="33" cy="37" r="9.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.5" />
        <path d="M25 31 L26 22 L32 28 Z" fill="#f3a852" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M35 28 L40 22 L42 31 Z" fill="#1d2433" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M28 37 Q30 39 32 37" fill="none" stroke="#1d2433" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M35 37 Q37 39 39 37" fill="none" stroke="#1d2433" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="33.5" cy="40" r="1.4" fill="#e2552d" />
      </g>

      <text x="48" y="20" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="11" fill="#0f7c8c" className={!reducedMotion ? 'animate-zzz' : undefined}>
        z
      </text>
    </svg>
  );
};

export const SwingingMonkeySVG: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 76,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 90 95" width={size} height={size * 1.05} className={className} aria-hidden="true">
      <path d="M8 14 Q46 8 82 16" fill="none" stroke="#5a3d28" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="22" cy="10" rx="8" ry="4" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="68" cy="11" rx="9" ry="4.5" fill="#47aa65" stroke="#1d2433" strokeWidth="1.8" />

      <g className={!reducedMotion ? 'animate-monkey-swing' : undefined} style={{ transformOrigin: '45px 13px' }}>
        <path d="M45 13 L45 36" stroke="#2f8f4e" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M45 36 Q42 24 45 13" fill="none" stroke="#7d4f2d" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="45" cy="54" rx="12" ry="15" fill="#7d4f2d" stroke="#1d2433" strokeWidth="2.5" />
        <ellipse cx="45" cy="56" rx="7.5" ry="10" fill="#f3cfa8" />
        <path d="M55 61 Q70 58 68 46 Q65 40 60 44" fill="none" stroke="#7d4f2d" strokeWidth="3.8" strokeLinecap="round" />
        <ellipse cx="39" cy="70" rx="4.5" ry="3" fill="#f3cfa8" stroke="#1d2433" strokeWidth="2" />
        <ellipse cx="51" cy="70" rx="4.5" ry="3" fill="#f3cfa8" stroke="#1d2433" strokeWidth="2" />
        <circle cx="31" cy="36" r="4.5" fill="#f3cfa8" stroke="#1d2433" strokeWidth="2.2" />
        <circle cx="59" cy="36" r="4.5" fill="#f3cfa8" stroke="#1d2433" strokeWidth="2.2" />
        <circle cx="45" cy="37" r="11" fill="#7d4f2d" stroke="#1d2433" strokeWidth="2.5" />
        <ellipse cx="45" cy="39" rx="8" ry="6.5" fill="#f3cfa8" />
        <circle cx="41.5" cy="36" r="1.8" fill="#1d2433" />
        <circle cx="48.5" cy="36" r="1.8" fill="#1d2433" />
        <path d="M41.5 41.5 Q45 44.5 48.5 41.5" fill="none" stroke="#1d2433" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
};

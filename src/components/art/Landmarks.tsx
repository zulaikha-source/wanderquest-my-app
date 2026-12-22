import React from 'react';
import { LandmarkId, SouvenirId } from '../../data/travelData';

interface IconProps {
  size?: number;
  className?: string;
}

export const PetronasTowersIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <ellipse cx="40" cy="72" rx="28" ry="4.5" fill="#2f8f4e" opacity="0.25" />
    <rect x="28" y="42" width="24" height="6" rx="2" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2.2" />
    <path d="M18 70 L20 26 L26 16 L32 26 L34 70 Z" fill="#e5edf4" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
    <line x1="26" y1="6" x2="26" y2="16" stroke="#1d2433" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M21 36 L31 36 M21 48 L31 48 M20 58 L32 58" stroke="#0f7c8c" strokeWidth="2" />
    <path d="M46 70 L48 26 L54 16 L60 26 L62 70 Z" fill="#e5edf4" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
    <line x1="54" y1="6" x2="54" y2="16" stroke="#1d2433" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M49 36 L59 36 M49 48 L59 48 M48 58 L60 58" stroke="#0f7c8c" strokeWidth="2" />
  </svg>
);

export const AFamosaIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <ellipse cx="40" cy="71" rx="28" ry="4.5" fill="#2f8f4e" opacity="0.25" />
    <path d="M14 69 L14 34 L25 34 L25 22 L40 13 L55 22 L55 34 L66 34 L66 69 Z" fill="#c98456" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M31 69 L31 47 C31 40, 49 40, 49 47 L49 69 Z" fill="#47382e" stroke="#1d2433" strokeWidth="2.4" />
    <circle cx="40" cy="27" r="4.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <path d="M18 46 L26 46 M54 46 L62 46 M18 57 L26 57 M54 57 L62 57" stroke="#1d2433" strokeWidth="1.8" opacity="0.4" />
  </svg>
);

export const KekLokSiIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <ellipse cx="40" cy="72" rx="26" ry="4.5" fill="#2f8f4e" opacity="0.25" />
    <path d="M40 7 L34 22 L46 22 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M27 32 L40 22 L53 32 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="31" y="32" width="18" height="10" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" />
    <path d="M22 47 L40 37 L58 47 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="27" y="47" width="26" height="11" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" />
    <path d="M16 62 L40 52 L64 62 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="23" y="62" width="34" height="9" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" />
    <rect x="36" y="63" width="8" height="8" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
  </svg>
);

export const PenangHillIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <path d="M8 70 L72 22 L72 70 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
    <line x1="10" y1="62" x2="70" y2="18" stroke="#1d2433" strokeWidth="3.5" strokeLinecap="round" />
    <g transform="rotate(-36 42 40)">
      <rect x="22" y="25" width="40" height="22" rx="6" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" />
      <rect x="26" y="29" width="9" height="9" rx="2" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2" />
      <rect x="38" y="29" width="9" height="9" rx="2" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2" />
      <rect x="50" y="29" width="8" height="9" rx="2" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2" />
      <rect x="22" y="40" width="40" height="5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    </g>
  </svg>
);

export const ChristChurchIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <ellipse cx="40" cy="72" rx="29" ry="4.5" fill="#1d2433" opacity="0.16" />
    <rect x="33" y="13" width="14" height="14" rx="2" fill="#e2552d" stroke="#1d2433" strokeWidth="2.4" />
    <path d="M31 14 L40 7 L49 14 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M16 70 L16 36 L40 23 L64 36 L64 70 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M40 31 V43 M35 36 H45" stroke="#fbf4e4" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M33 70 L33 53 C33 48, 47 48, 47 53 L47 70 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.3" />
    <rect x="21" y="49" width="7" height="12" rx="3.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <rect x="52" y="49" width="7" height="12" rx="3.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
  </svg>
);

export const BatuCavesIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <path d="M10 68 L14 28 Q26 12 42 18 Q58 10 68 30 L72 68 Z" fill="#9aa6b2" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M31 54 C31 35, 53 35, 53 54 Z" fill="#2c3545" stroke="#1d2433" strokeWidth="2.2" />
    <rect x="17" y="34" width="8" height="32" rx="4" fill="#e8a317" stroke="#1d2433" strokeWidth="2.2" />
    <circle cx="21" cy="30" r="4" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
    <rect x="28" y="64" width="32" height="5" fill="#e2552d" stroke="#1d2433" strokeWidth="1.8" />
    <rect x="31" y="59" width="26" height="5" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
    <rect x="34" y="54" width="20" height="5" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.8" />
    <rect x="37" y="49" width="14" height="5" fill="#8fd3f4" stroke="#1d2433" strokeWidth="1.8" />
  </svg>
);

export const MerdekaSquareIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <ellipse cx="40" cy="70" rx="31" ry="6" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.2" />
    <rect x="16" y="32" width="16" height="36" fill="#d4845a" stroke="#1d2433" strokeWidth="2.3" />
    <path d="M15 32 Q24 19 33 32 Z" fill="#c96b3b" stroke="#1d2433" strokeWidth="2.3" />
    <circle cx="24" cy="42" r="4.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <line x1="50" y1="12" x2="50" y2="69" stroke="#1d2433" strokeWidth="3" strokeLinecap="round" />
    <path d="M50 14 Q60 11 70 15 L70 28 Q60 24 50 27 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="50" y="14" width="9" height="7" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.8" />
    <path d="M59 20 L69 20 M51 24 L69 24" stroke="#fbf4e4" strokeWidth="2" />
  </svg>
);

export const PenangShophousesIcon: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
    <ellipse cx="40" cy="72" rx="30" ry="4.5" fill="#1d2433" opacity="0.16" />
    <rect x="12" y="28" width="27" height="41" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2.4" />
    <path d="M10 28 L25.5 17 L41 28 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="17" y="34" width="7" height="10" rx="1.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <rect x="27" y="34" width="7" height="10" rx="1.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <path d="M20 69 L20 55 C20 51, 31 51, 31 55 L31 69 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2" />

    <rect x="39" y="32" width="28" height="37" fill="#f7d683" stroke="#1d2433" strokeWidth="2.4" />
    <path d="M37 32 L53 21 L69 32 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="44" y="37" width="7" height="10" rx="1.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <rect x="55" y="37" width="7" height="10" rx="1.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
    <path d="M47 69 L47 56 C47 52, 58 52, 58 56 L58 69 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
  </svg>
);

export const LandmarkIllustration: React.FC<{ id: LandmarkId; size?: number; className?: string }> = ({
  id,
  size = 64,
  className = '',
}) => {
  switch (id) {
    case 'petronas-towers':
      return <PetronasTowersIcon size={size} className={className} />;
    case 'a-famosa':
      return <AFamosaIcon size={size} className={className} />;
    case 'kek-lok-si':
      return <KekLokSiIcon size={size} className={className} />;
    case 'penang-hill':
      return <PenangHillIcon size={size} className={className} />;
    case 'christ-church':
      return <ChristChurchIcon size={size} className={className} />;
    case 'batu-caves':
      return <BatuCavesIcon size={size} className={className} />;
    case 'merdeka-square':
      return <MerdekaSquareIcon size={size} className={className} />;
    case 'penang-shophouses':
      return <PenangShophousesIcon size={size} className={className} />;
  }
};

export const SouvenirIllustration: React.FC<{ id: SouvenirId; size?: number }> = ({
  id,
  size = 68,
}) => {
  switch (id) {
    case 'batik-scarf':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
          <path d="M18 24 Q40 16 62 24 L56 46 Q40 42 24 46 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 44 L22 64 L35 60 L38 44 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="40" cy="31" r="5" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
          <circle cx="28" cy="30" r="2.5" fill="#fbf4e4" />
          <circle cx="52" cy="30" r="2.5" fill="#fbf4e4" />
        </svg>
      );
    case 'kaya-picnic':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
          <rect x="16" y="34" width="48" height="28" rx="8" fill="#e8a317" stroke="#1d2433" strokeWidth="2.5" />
          <path d="M22 34 C22 20, 58 20, 58 34" fill="none" stroke="#1d2433" strokeWidth="3.5" />
          <path d="M25 36 L25 23 Q40 18 55 23 L55 36 Z" fill="#f3c684" stroke="#1d2433" strokeWidth="2.3" />
          <ellipse cx="40" cy="30" rx="9" ry="4" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.8" />
        </svg>
      );
    case 'nyonya-tiffin':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
          <path d="M24 22 L24 62 M56 22 L56 62 M24 22 Q40 13 56 22" fill="none" stroke="#1d2433" strokeWidth="2.6" />
          <rect x="26" y="25" width="28" height="12" rx="4" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2.2" />
          <rect x="26" y="38" width="28" height="12" rx="4" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" />
          <rect x="26" y="51" width="28" height="12" rx="4" fill="#e2552d" stroke="#1d2433" strokeWidth="2.2" />
          <circle cx="40" cy="44" r="3" fill="#e8a317" />
        </svg>
      );
    case 'wau-kite':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
          <path d="M40 12 C52 24, 64 28, 66 36 C54 36, 48 44, 40 52 C32 44, 26 36, 14 36 C16 28, 28 24, 40 12 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 52 Q40 68 58 52 Q40 60 22 52 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.2" />
          <circle cx="40" cy="31" r="5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
          <path d="M40 58 Q36 67 43 72" fill="none" stroke="#1d2433" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'teh-tarik':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
          <path d="M52 38 C63 38, 63 54, 52 54" fill="none" stroke="#1d2433" strokeWidth="3.5" />
          <rect x="22" y="32" width="32" height="31" rx="6" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.5" />
          <path d="M22 34 Q28 23 38 26 Q48 21 54 34 Z" fill="#f3cfa8" stroke="#1d2433" strokeWidth="2.2" />
          <rect x="26" y="42" width="24" height="12" rx="3" fill="#0f7c8c" opacity="0.25" />
        </svg>
      );
    case 'rattan-hat':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
          <path d="M22 44 C24 22, 56 22, 58 44 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.5" />
          <path d="M23 41 L57 41" stroke="#2f8f4e" strokeWidth="5" />
          <ellipse cx="40" cy="46" rx="28" ry="8" fill="#f3c684" stroke="#1d2433" strokeWidth="2.5" />
        </svg>
      );
  }
};

import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const SHOP_ICON_OPTIONS: Array<{ key: string; label: string }> = [
  { key: 'straw-sun-hat', label: 'Straw Sun Hat' },
  { key: 'songkok-cap', label: 'Songkok' },
  { key: 'explorer-cap', label: 'Explorer Cap' },
  { key: 'batik-shirt', label: 'Batik Shirt' },
  { key: 'rainforest-raincoat', label: 'Rainforest Raincoat' },
  { key: 'hawker-apron', label: 'Hawker Apron' },
  { key: 'durian-sticker', label: 'Durian Sticker' },
  { key: 'hibiscus-sticker', label: 'Hibiscus Sticker' },
  { key: 'roti-canai-sticker', label: 'Roti Canai Sticker' },
  { key: 'classic-teal-cover', label: 'Classic Teal Cover' },
  { key: 'twin-towers-cover', label: 'Twin Towers Cover' },
  { key: 'melaka-red-cover', label: 'Melaka Red Cover' },
  { key: 'terendak-hat', label: 'Sarawak Terendak' },
  { key: 'baju-melayu', label: 'Songket Tunic' },
  { key: 'explorer-vest', label: 'Ranger Vest' },
  { key: 'wau-bulan-cover', label: 'Wau Bulan Cover' },
  { key: 'rainforest-cover', label: 'Rainforest Cover' },
];

export const ShopItemIcon: React.FC<{ icon: string; size?: number; className?: string }> = ({
  icon,
  size = 68,
  className = '',
}) => {
  switch (icon) {
    case 'straw-sun-hat':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M22 44 C24 22, 56 22, 58 44 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.5" />
          <path d="M23 41 L57 41" stroke="#2f8f4e" strokeWidth="5.5" />
          <ellipse cx="40" cy="46" rx="28" ry="8.5" fill="#f3c684" stroke="#1d2433" strokeWidth="2.5" />
          <path d="M27 30 Q40 27 53 30" fill="none" stroke="#b97714" strokeWidth="1.6" strokeDasharray="3 3" />
        </svg>
      );
    case 'songkok-cap':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M18 52 L22 25 Q40 19 58 25 L62 52 Q40 58 18 52 Z" fill="#1d2433" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 46 Q40 52 60 46" fill="none" stroke="#e8a317" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M35 34 L40 29 L45 34 L40 39 Z" fill="#e8a317" />
        </svg>
      );
    case 'explorer-cap':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M18 47 C20 22, 60 22, 62 47 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M19 42 L61 42" stroke="#e8a317" strokeWidth="4" />
          <path d="M22 46 L70 50 Q73 53 68 55 L22 50 Z" fill="#0a5f6c" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="40" cy="31" r="4.5" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
        </svg>
      );
    case 'terendak-hat':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M40 14 L70 52 Q40 60 10 52 Z" fill="#e9c893" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 14 L52 54 M40 14 L28 54" stroke="#e2552d" strokeWidth="2.4" />
          <path d="M23 36 Q40 42 57 36" fill="none" stroke="#0f7c8c" strokeWidth="3" />
          <circle cx="40" cy="14" r="4" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </svg>
      );
    case 'batik-shirt':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M24 20 L12 31 L20 41 L26 35 L26 64 L54 64 L54 35 L60 41 L68 31 L56 20 L47 23 Q40 28 33 23 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="34" cy="40" r="4" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
          <circle cx="46" cy="52" r="4.5" fill="#e2552d" stroke="#1d2433" strokeWidth="1.5" />
          <circle cx="34" cy="54" r="2.5" fill="#fbf4e4" />
          <circle cx="47" cy="36" r="2.5" fill="#fbf4e4" />
        </svg>
      );
    case 'rainforest-raincoat':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M23 20 Q40 8 57 20 L68 33 L60 42 L55 37 L59 66 L21 66 L25 37 L20 42 L12 33 Z" fill="#f0b829" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="40" y1="22" x2="40" y2="66" stroke="#1d2433" strokeWidth="2.5" />
          <circle cx="34" cy="34" r="2.2" fill="#1d2433" />
          <circle cx="34" cy="45" r="2.2" fill="#1d2433" />
          <circle cx="34" cy="56" r="2.2" fill="#1d2433" />
          <path d="M26 48 L35 48 M45 48 L54 48" stroke="#2f8f4e" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'hawker-apron':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M26 16 L54 16" stroke="#e2552d" strokeWidth="4" strokeLinecap="round" />
          <path d="M28 16 Q40 8 52 16" fill="none" stroke="#1d2433" strokeWidth="2.6" />
          <path d="M23 22 L57 22 L62 66 L18 66 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M31 22 L31 66 M40 22 L40 66 M49 22 L49 66" stroke="#0f7c8c" strokeWidth="3" opacity="0.4" />
          <rect x="27" y="42" width="26" height="14" rx="3" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <path d="M18 34 L10 38 M62 34 L70 38" stroke="#e2552d" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'baju-melayu':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M24 19 L12 30 L20 41 L26 35 L26 65 L54 65 L54 35 L60 41 L68 30 L56 19 L46 22 Q40 27 34 22 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="25" y="45" width="30" height="10" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <path d="M28 50 L34 47 L40 50 L46 47 L52 50" fill="none" stroke="#fbf4e4" strokeWidth="1.8" />
          <line x1="40" y1="24" x2="40" y2="37" stroke="#e8a317" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'explorer-vest':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <path d="M24 18 L15 29 L22 39 L26 35 L26 64 L54 64 L54 35 L58 39 L65 29 L56 18 L46 22 L40 31 L34 22 Z" fill="#d9b27c" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="29" y="42" width="9" height="12" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
          <rect x="42" y="42" width="9" height="12" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
          <circle cx="47" cy="31" r="4" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
        </svg>
      );
    case 'durian-sticker':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="10" y="10" width="60" height="60" rx="18" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.4" strokeDasharray="5 3" />
          <path d="M40 16 L40 24" stroke="#5a3d28" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 22 L47 26 L54 24 L56 32 L62 38 L58 46 L60 54 L52 58 L46 64 L40 60 L34 64 L28 58 L20 54 L22 46 L18 38 L24 32 L26 24 L33 26 Z" fill="#8bb947" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
          <ellipse cx="40" cy="44" rx="11" ry="13" fill="#f7d65c" stroke="#1d2433" strokeWidth="2" />
        </svg>
      );
    case 'hibiscus-sticker':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="10" y="10" width="60" height="60" rx="18" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.4" strokeDasharray="5 3" />
          <circle cx="40" cy="25" r="10" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <circle cx="54" cy="36" r="10" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <circle cx="49" cy="52" r="10" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <circle cx="31" cy="52" r="10" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <circle cx="26" cy="36" r="10" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <circle cx="40" cy="40" r="6" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <path d="M40 40 L52 24" stroke="#e8a317" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="53" cy="23" r="2.8" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.5" />
        </svg>
      );
    case 'roti-canai-sticker':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="10" y="10" width="60" height="60" rx="18" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.4" strokeDasharray="5 3" />
          <ellipse cx="38" cy="49" rx="20" ry="12" fill="#f3c684" stroke="#1d2433" strokeWidth="2.4" />
          <path d="M24 47 Q38 40 50 48 M27 53 Q39 46 51 54" fill="none" stroke="#c8843b" strokeWidth="2" strokeLinecap="round" />
          <circle cx="53" cy="31" r="10" fill="#e2552d" stroke="#1d2433" strokeWidth="2.2" />
          <circle cx="53" cy="31" r="6" fill="#e8a317" />
        </svg>
      );
    case 'classic-teal-cover':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="19" y="12" width="42" height="56" rx="7" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.6" />
          <rect x="24" y="17" width="32" height="46" rx="4" fill="none" stroke="#e8a317" strokeWidth="1.9" />
          <circle cx="40" cy="36" r="10" fill="none" stroke="#e8a317" strokeWidth="2.2" />
          <path d="M30 36 L50 36 M40 26 C35 31, 35 41, 40 46 M40 26 C45 31, 45 41, 40 46" fill="none" stroke="#e8a317" strokeWidth="1.6" />
          <rect x="29" y="52" width="22" height="4" rx="2" fill="#fbf4e4" />
        </svg>
      );
    case 'twin-towers-cover':
    case 'petronas-cover':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="19" y="12" width="42" height="56" rx="7" fill="#1d2c4d" stroke="#1d2433" strokeWidth="2.6" />
          <rect x="24" y="17" width="32" height="46" rx="4" fill="none" stroke="#e8a317" strokeWidth="1.8" />
          <rect x="35" y="42" width="10" height="4" fill="#e8a317" />
          <path d="M29 56 L30 31 L33 25 L36 31 L37 56 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
          <path d="M43 56 L44 31 L47 25 L50 31 L51 56 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
          <line x1="33" y1="20" x2="33" y2="25" stroke="#e8a317" strokeWidth="2" />
          <line x1="47" y1="20" x2="47" y2="25" stroke="#e8a317" strokeWidth="2" />
        </svg>
      );
    case 'melaka-red-cover':
    case 'wau-bulan-cover':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="19" y="12" width="42" height="56" rx="7" fill="#b83b2a" stroke="#1d2433" strokeWidth="2.6" />
          <rect x="24" y="17" width="32" height="46" rx="4" fill="none" stroke="#f3c684" strokeWidth="1.8" />
          <path d="M28 56 L28 38 Q40 28 52 38 L52 56 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
          <path d="M34 56 L34 45 Q40 39 46 45 L46 56 Z" fill="#b83b2a" stroke="#1d2433" strokeWidth="1.6" />
          <circle cx="40" cy="31" r="2.8" fill="#e8a317" />
        </svg>
      );
    case 'rainforest-cover':
    default:
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={className} aria-hidden="true">
          <rect x="19" y="12" width="42" height="56" rx="7" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.6" />
          <rect x="24" y="17" width="32" height="46" rx="4" fill="none" stroke="#fbf4e4" strokeWidth="1.8" />
          <ellipse cx="40" cy="42" rx="10" ry="13" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
          <path d="M40 28 L40 54 M34 38 L46 38 M33 45 L47 45" stroke="#1d2433" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ShopkeeperSVG: React.FC<{ size?: number; className?: string; happy?: boolean }> = ({
  size = 118,
  className = '',
  happy = false,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`overflow-visible ${className}`}
      aria-label="Pak Cik Kancil Shopkeeper"
    >
      <ellipse cx="60" cy="110" rx="30" ry="6" fill="#1d2433" opacity="0.16" />

      {/* Warm body & striped Kedai Kancil apron */}
      <path d="M35 66 C35 53, 85 53, 85 66 L88 102 C88 106, 32 106, 32 102 Z" fill="#d98943" stroke="#1d2433" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M41 64 L79 64 L82 103 L38 103 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M50 64 L50 103 M60 64 L60 103 M70 64 L70 103" stroke="#0f7c8c" strokeWidth="3" opacity="0.35" />
      <rect x="48" y="79" width="24" height="15" rx="4" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />

      {/* Waving paw */}
      <path
        d={happy ? 'M84 68 Q102 52 98 38' : 'M84 68 Q99 60 95 50'}
        fill="none"
        stroke="#1d2433"
        strokeWidth="8"
        strokeLinecap="round"
        className={!reducedMotion ? 'animate-kancil-wave' : undefined}
        style={{ transformOrigin: '84px 68px' }}
      />
      <path
        d={happy ? 'M84 68 Q102 52 98 38' : 'M84 68 Q99 60 95 50'}
        fill="none"
        stroke="#d98943"
        strokeWidth="4"
        strokeLinecap="round"
        className={!reducedMotion ? 'animate-kancil-wave' : undefined}
        style={{ transformOrigin: '84px 68px' }}
      />

      {/* Kancil Ears & Head */}
      <ellipse cx="42" cy="24" rx="7" ry="13" transform="rotate(-16 42 24)" fill="#d98943" stroke="#1d2433" strokeWidth="2.5" />
      <ellipse cx="42" cy="24" rx="3.5" ry="8" transform="rotate(-16 42 24)" fill="#f7cfb0" />
      <ellipse cx="78" cy="24" rx="7" ry="13" transform="rotate(16 78 24)" fill="#d98943" stroke="#1d2433" strokeWidth="2.5" />
      <ellipse cx="78" cy="24" rx="3.5" ry="8" transform="rotate(16 78 24)" fill="#f7cfb0" />

      <ellipse cx="60" cy="43" rx="22" ry="19" fill="#d98943" stroke="#1d2433" strokeWidth="2.8" />
      <ellipse cx="60" cy="49" rx="14" ry="10" fill="#fbf4e4" />

      {/* Shopkeeper Songkok Cap */}
      <path d="M44 26 L47 13 Q60 10 73 13 L76 26 Q60 29 44 26 Z" fill="#1d2433" stroke="#1d2433" strokeWidth="2.4" />
      <path d="M45 23 Q60 26 75 23" fill="none" stroke="#e8a317" strokeWidth="2.6" />

      {/* Big Friendly Eyes */}
      <circle cx="51" cy="40" r="3.4" fill="#1d2433" />
      <circle cx="49.8" cy="38.8" r="1.1" fill="#ffffff" />
      <circle cx="69" cy="40" r="3.4" fill="#1d2433" />
      <circle cx="67.8" cy="38.8" r="1.1" fill="#ffffff" />
      <ellipse cx="44" cy="46" rx="3.5" ry="2" fill="#e2552d" opacity="0.35" />
      <ellipse cx="76" cy="46" rx="3.5" ry="2" fill="#e2552d" opacity="0.35" />
      <ellipse cx="60" cy="47" rx="3.2" ry="2.2" fill="#1d2433" />
      <path d={happy ? 'M53 52 Q60 58 67 52' : 'M55 52 Q60 56 65 52'} fill="none" stroke="#1d2433" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

export type TokPenyuMood = 'greeting' | 'happy' | 'sorry';

export const TokPenyuSVG: React.FC<{
  size?: number;
  className?: string;
  mood?: TokPenyuMood;
}> = ({ size = 128, className = '', mood = 'greeting' }) => {
  const reducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 130 120"
      width={size}
      height={size}
      className={`overflow-visible ${className}`}
      aria-label="Tok Penyu the turtle shopkeeper"
    >
      <ellipse cx="65" cy="110" rx="38" ry="6.5" fill="#1d2433" opacity="0.16" />

      {/* Back Turtle Flippers */}
      <ellipse cx="32" cy="94" rx="14" ry="8" transform="rotate(20 32 94)" fill="#4ca66d" stroke="#1d2433" strokeWidth="2.6" />
      <ellipse cx="98" cy="94" rx="14" ry="8" transform="rotate(-20 98 94)" fill="#4ca66d" stroke="#1d2433" strokeWidth="2.6" />

      {/* Domed Batik-patterned Sea Turtle Shell */}
      <path
        d="M28 84 C26 42, 104 42, 102 84 Q65 96 28 84 Z"
        fill="#246e48"
        stroke="#1d2433"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Shell Hex Scutes */}
      <polygon points="65,48 80,57 80,72 65,80 50,72 50,57" fill="#3a9463" stroke="#1d2433" strokeWidth="2.2" />
      <path d="M50 57 L34 62 M80 57 L96 62 M50 72 L34 79 M80 72 L96 79 M65 80 L65 89" stroke="#1d2433" strokeWidth="2" />
      <circle cx="65" cy="64" r="5" fill="#e8a317" opacity="0.7" />
      {/* Cream Belly Rim */}
      <path d="M29 84 Q65 97 101 84 Q96 98 65 99 Q34 98 29 84 Z" fill="#f3d9a4" stroke="#1d2433" strokeWidth="2.6" strokeLinejoin="round" />

      {/* Tiny Kedai Kancil Striped Shop Apron */}
      <path d="M46 80 L84 80 L86 98 L44 98 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M56 80 L56 98 M65 80 L65 98 M74 80 L74 98" stroke="#0f7c8c" strokeWidth="2.4" opacity="0.45" />
      <rect x="56" y="87" width="18" height="8" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="1.6" />

      {/* Waving Right Flipper */}
      <g
        className={!reducedMotion && mood !== 'sorry' ? 'animate-kancil-wave' : undefined}
        style={{ transformOrigin: '92px 74px' }}
      >
        <path
          d={
            mood === 'happy'
              ? 'M92 74 Q112 56 109 42'
              : mood === 'sorry'
                ? 'M92 74 Q108 78 106 88'
                : 'M92 74 Q112 64 109 52'
          }
          fill="none"
          stroke="#1d2433"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={
            mood === 'happy'
              ? 'M92 74 Q112 56 109 42'
              : mood === 'sorry'
                ? 'M92 74 Q108 78 106 88'
                : 'M92 74 Q112 64 109 52'
          }
          fill="none"
          stroke="#59b879"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>

      {/* Left Flipper */}
      <ellipse cx="32" cy="78" rx="11" ry="6.5" transform="rotate(24 32 78)" fill="#59b879" stroke="#1d2433" strokeWidth="2.5" />

      {/* Friendly Turtle Head */}
      <circle cx="65" cy="40" r="22" fill="#63c485" stroke="#1d2433" strokeWidth="2.8" />
      {/* Little Woven Shopkeeper Visor */}
      <path d="M44 29 Q65 18 86 29 L82 22 Q65 13 48 22 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M43 29 Q65 34 87 29" fill="none" stroke="#e2552d" strokeWidth="3.5" strokeLinecap="round" />

      {/* Round Gold Reading Spectacles */}
      <circle cx="56" cy="39" r="7.5" fill="#fbf4e4" fillOpacity="0.6" stroke="#b37400" strokeWidth="2.3" />
      <circle cx="74" cy="39" r="7.5" fill="#fbf4e4" fillOpacity="0.6" stroke="#b37400" strokeWidth="2.3" />
      <line x1="63.5" y1="39" x2="66.5" y2="39" stroke="#b37400" strokeWidth="2.3" />

      {/* Eyes */}
      {mood === 'happy' ? (
        <>
          <path d="M52 40 Q56 35 60 40" fill="none" stroke="#1d2433" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M70 40 Q74 35 78 40" fill="none" stroke="#1d2433" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="56" cy="39" r="3" fill="#1d2433" />
          <circle cx="55" cy="37.8" r="1" fill="#ffffff" />
          <circle cx="74" cy="39" r="3" fill="#1d2433" />
          <circle cx="73" cy="37.8" r="1" fill="#ffffff" />
        </>
      )}

      {/* Rosy Cheeks & Kind Smile */}
      <ellipse cx="49" cy="46" rx="3.4" ry="2" fill="#e2552d" opacity="0.35" />
      <ellipse cx="81" cy="46" rx="3.4" ry="2" fill="#e2552d" opacity="0.35" />
      <path
        d={
          mood === 'happy'
            ? 'M56 49 Q65 57 74 49'
            : mood === 'sorry'
              ? 'M58 51 Q65 48 72 51'
              : 'M57 49 Q65 54 73 49'
        }
        fill="none"
        stroke="#1d2433"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
};

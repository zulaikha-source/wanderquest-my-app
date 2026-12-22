import React from 'react';

interface PlayerAvatarProps {
  hatColor?: string;
  shirtColor?: string;
  equippedHat?: string | null;
  equippedOutfit?: string | null;
  size?: number;
  className?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  hatColor = '#e8a317',
  shirtColor = '#0f7c8c',
  equippedHat = null,
  equippedOutfit = null,
  size = 84,
  className = '',
}) => {
  const effectiveShirtColor =
    equippedOutfit === 'batik-shirt'
      ? '#0f7c8c'
      : equippedOutfit === 'rainforest-raincoat'
        ? '#f0b829'
        : equippedOutfit === 'hawker-apron'
          ? '#d9483b'
          : equippedOutfit === 'baju-melayu'
            ? '#2f8f4e'
            : equippedOutfit === 'explorer-vest'
              ? '#d9b27c'
              : shirtColor;

  return (
    <svg
      viewBox="0 0 110 110"
      width={size}
      height={size}
      className={`overflow-visible ${className}`}
      aria-label="Traveller player avatar"
    >
      <ellipse cx="55" cy="98" rx="22" ry="5.5" fill="#1d2433" opacity="0.16" />

      {/* Traveller Backpack */}
      <rect x="32" y="56" width="46" height="26" rx="10" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.8" />

      {/* Shoes */}
      <ellipse cx="44" cy="93" rx="7" ry="4.5" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" />
      <ellipse cx="66" cy="93" rx="7" ry="4.5" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" />

      {/* Trousers */}
      <rect x="41" y="81" width="8" height="12" rx="3" fill="#2c394e" stroke="#1d2433" strokeWidth="2.5" />
      <rect x="61" y="81" width="8" height="12" rx="3" fill="#2c394e" stroke="#1d2433" strokeWidth="2.5" />

      {/* Shirt / Equipped Outfit */}
      <path
        d={
          equippedOutfit === 'rainforest-raincoat'
            ? 'M34 61 C34 52, 76 52, 76 61 L80 86 C80 89, 30 89, 30 86 Z'
            : 'M36 62 C36 53, 74 53, 74 62 L76 83 C76 86, 34 86, 34 83 Z'
        }
        fill={effectiveShirtColor}
        stroke="#1d2433"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path d="M46 56 Q55 63 64 56" fill="none" stroke="#fbf4e4" strokeWidth="2.5" strokeLinecap="round" />

      {equippedOutfit === 'batik-shirt' ? (
        <>
          <circle cx="46" cy="68" r="3" fill="#e8a317" stroke="#1d2433" strokeWidth="1.4" />
          <circle cx="62" cy="74" r="3.2" fill="#e2552d" stroke="#1d2433" strokeWidth="1.4" />
          <circle cx="48" cy="78" r="1.8" fill="#fbf4e4" />
          <circle cx="63" cy="64" r="1.8" fill="#fbf4e4" />
        </>
      ) : equippedOutfit === 'rainforest-raincoat' ? (
        <>
          <line x1="55" y1="59" x2="55" y2="87" stroke="#1d2433" strokeWidth="2.4" />
          <circle cx="51" cy="66" r="1.8" fill="#1d2433" />
          <circle cx="51" cy="74" r="1.8" fill="#1d2433" />
          <circle cx="51" cy="82" r="1.8" fill="#1d2433" />
          <path d="M37 72 L47 72" stroke="#2f8f4e" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M63 72 L73 72" stroke="#2f8f4e" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : equippedOutfit === 'hawker-apron' ? (
        <>
          <path d="M42 60 L68 60 L71 85 L39 85 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M49 60 L49 85 M55 60 L55 85 M61 60 L61 85" stroke="#0f7c8c" strokeWidth="2" opacity="0.45" />
          <rect x="46" y="71" width="18" height="9" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="1.6" />
        </>
      ) : equippedOutfit === 'baju-melayu' ? (
        <>
          <rect x="35" y="72" width="40" height="8" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <path d="M39 76 L47 73 L55 76 L63 73 L71 76" fill="none" stroke="#fbf4e4" strokeWidth="1.5" />
        </>
      ) : equippedOutfit === 'explorer-vest' ? (
        <>
          <rect x="39" y="69" width="10" height="10" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
          <rect x="61" y="69" width="10" height="10" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
          <circle cx="65" cy="63" r="3" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
        </>
      ) : (
        <path d="M40 57 L68 83" stroke="#e8a317" strokeWidth="4" strokeLinecap="round" />
      )}

      {/* Arms */}
      <path d="M36 62 Q27 69 30 76" fill="none" stroke="#1d2433" strokeWidth="7.5" strokeLinecap="round" />
      <path d="M36 62 Q27 69 30 76" fill="none" stroke={effectiveShirtColor} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="30" cy="77" r="3.8" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />

      <path d="M74 62 Q83 69 80 76" fill="none" stroke="#1d2433" strokeWidth="7.5" strokeLinecap="round" />
      <path d="M74 62 Q83 69 80 76" fill="none" stroke={effectiveShirtColor} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="80" cy="77" r="3.8" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />

      {/* Face & Hair */}
      <circle cx="55" cy="40" r="19" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2.8" />
      <path
        d="M37 38 C38 25, 72 25, 73 38 C68 32, 60 32, 55 35 C49 32, 42 33, 37 38 Z"
        fill="#3a2d24"
        stroke="#1d2433"
        strokeWidth="2"
      />

      <ellipse cx="43" cy="44" rx="3.2" ry="2" fill="#e2552d" opacity="0.35" />
      <ellipse cx="67" cy="44" rx="3.2" ry="2" fill="#e2552d" opacity="0.35" />
      <circle cx="47" cy="40" r="2.7" fill="#1d2433" />
      <circle cx="46.2" cy="39.2" r="0.9" fill="#ffffff" />
      <circle cx="63" cy="40" r="2.7" fill="#1d2433" />
      <circle cx="62.2" cy="39.2" r="0.9" fill="#ffffff" />
      <path d="M51 46 Q55 50 59 46" fill="none" stroke="#1d2433" strokeWidth="2.2" strokeLinecap="round" />

      {/* Hat (Default Explorer Hat OR Equipped Hat) */}
      {equippedHat === 'straw-sun-hat' ? (
        <g>
          <path d="M36 27 C38 13, 72 13, 74 27 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.6" />
          <path d="M37 25 L73 25" stroke="#2f8f4e" strokeWidth="4.5" />
          <ellipse cx="55" cy="28" rx="30" ry="6.5" fill="#f3c684" stroke="#1d2433" strokeWidth="2.6" />
        </g>
      ) : equippedHat === 'songkok-cap' ? (
        <g>
          <path d="M37 29 L40 12 Q55 8 70 12 L73 29 Q55 32 37 29 Z" fill="#1d2433" stroke="#1d2433" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M38 25 Q55 29 72 25" fill="none" stroke="#e8a317" strokeWidth="2.8" />
        </g>
      ) : equippedHat === 'explorer-cap' ? (
        <g>
          <path d="M36 29 C37 13, 73 13, 74 29 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M37 26 L73 26" stroke="#e8a317" strokeWidth="3.2" />
          <path d="M40 28 L80 31 Q82 33 78 34 L40 31 Z" fill="#0a5f6c" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="55" cy="19" r="3" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
        </g>
      ) : equippedHat === 'terendak-hat' ? (
        <g>
          <path d="M55 6 L83 29 Q55 35 27 29 Z" fill="#e9c893" stroke="#1d2433" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M55 6 L66 30 M55 6 L44 30" stroke="#e2552d" strokeWidth="2" />
          <path d="M40 19 Q55 23 70 19" fill="none" stroke="#0f7c8c" strokeWidth="2.4" />
          <circle cx="55" cy="6" r="3.2" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
        </g>
      ) : (
        <g>
          <path
            d="M38 28 C39 14, 71 14, 72 28 Z"
            fill={hatColor}
            stroke="#1d2433"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M38 26 L72 26" stroke="#1d2433" strokeWidth="4.2" />
          <path d="M39 26 L71 26" stroke="#fbf4e4" strokeWidth="1.6" />
          <ellipse cx="55" cy="28" rx="26" ry="6" fill={hatColor} stroke="#1d2433" strokeWidth="2.8" />
        </g>
      )}
    </svg>
  );
};

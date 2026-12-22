import React from 'react';

export const FooterVillageBorder: React.FC = () => {
  return (
    <div className="w-full overflow-hidden border-b-[2.5px] border-[#1d2433] bg-gradient-to-b from-[#fbf4e4] to-[#d9ecc7]" aria-hidden="true">
      <svg
        viewBox="0 0 1440 128"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-24 sm:h-28 block"
      >
        {/* Soft rolling kampung horizon */}
        <path
          d="M0 100 Q240 72 520 96 T1040 88 T1440 96 L1440 128 L0 128 Z"
          fill="#58b371"
          stroke="#1d2433"
          strokeWidth="2.4"
        />

        {/* Trees Left */}
        <g transform="translate(36, 26)">
          <rect x="20" y="54" width="8" height="28" fill="#6d482b" stroke="#1d2433" strokeWidth="2" />
          <circle cx="24" cy="40" r="20" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.4" />
          <circle cx="12" cy="48" r="13" fill="#47aa65" stroke="#1d2433" strokeWidth="2.2" />
        </g>

        {/* Kampung House 1 (on stilts) */}
        <g transform="translate(150, 22)">
          <line x1="18" y1="74" x2="18" y2="94" stroke="#1d2433" strokeWidth="3.5" />
          <line x1="56" y1="74" x2="56" y2="94" stroke="#1d2433" strokeWidth="3.5" />
          <line x1="88" y1="74" x2="88" y2="94" stroke="#1d2433" strokeWidth="3.5" />
          <rect x="12" y="42" width="82" height="34" rx="3" fill="#d9a566" stroke="#1d2433" strokeWidth="2.4" />
          <path d="M4 44 L53 12 L102 44 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="24" y="52" width="14" height="14" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <rect x="48" y="50" width="16" height="26" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
          <rect x="72" y="52" width="14" height="14" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </g>

        {/* Tiny strolling villagers */}
        <g transform="translate(310, 62)">
          <circle cx="14" cy="12" r="7" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />
          <path d="M6 34 C6 21, 22 21, 22 34 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2" />
          <circle cx="42" cy="14" r="6.5" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />
          <path d="M34 34 C34 22, 50 22, 50 34 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </g>

        {/* Coconut Palms Center */}
        <g transform="translate(490, 14)">
          <path d="M36 96 Q31 58 38 26" fill="none" stroke="#6d482b" strokeWidth="6" strokeLinecap="round" />
          <path d="M38 26 Q14 14 8 28 Q24 27 38 26 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2" />
          <path d="M38 26 Q62 12 68 27 Q52 26 38 26 Z" fill="#47aa65" stroke="#1d2433" strokeWidth="2" />
        </g>

        {/* Kampung House 2 (Teal-trimmed Minangkabau style roof) */}
        <g transform="translate(650, 18)">
          <line x1="16" y1="78" x2="16" y2="96" stroke="#1d2433" strokeWidth="3.5" />
          <line x1="86" y1="78" x2="86" y2="96" stroke="#1d2433" strokeWidth="3.5" />
          <rect x="10" y="44" width="84" height="34" rx="3" fill="#e6c38d" stroke="#1d2433" strokeWidth="2.4" />
          <path d="M0 44 Q26 34 52 10 Q78 34 104 44 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="53" width="13" height="14" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
          <rect x="44" y="51" width="16" height="27" rx="2" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <rect x="69" y="53" width="13" height="14" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
        </g>

        {/* Tiny characters flying a kite */}
        <g transform="translate(860, 56)">
          <circle cx="16" cy="18" r="7" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />
          <path d="M8 40 C8 27, 24 27, 24 40 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <line x1="22" y1="24" x2="54" y2="-16" stroke="#1d2433" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M56 -24 L66 -15 L56 -6 L46 -15 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </g>

        {/* Kampung House 3 & Trees Right */}
        <g transform="translate(1040, 24)">
          <line x1="16" y1="72" x2="16" y2="92" stroke="#1d2433" strokeWidth="3.5" />
          <line x1="78" y1="72" x2="78" y2="92" stroke="#1d2433" strokeWidth="3.5" />
          <rect x="10" y="40" width="76" height="34" rx="3" fill="#d9a566" stroke="#1d2433" strokeWidth="2.4" />
          <path d="M2 42 L48 12 L94 42 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="50" width="14" height="14" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <rect x="56" y="50" width="14" height="14" rx="2" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </g>

        <g transform="translate(1220, 22)">
          <rect x="20" y="54" width="8" height="28" fill="#6d482b" stroke="#1d2433" strokeWidth="2" />
          <circle cx="24" cy="40" r="21" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.4" />
          <circle cx="40" cy="48" r="14" fill="#47aa65" stroke="#1d2433" strokeWidth="2.2" />
        </g>

        <g transform="translate(1340, 62)">
          <circle cx="14" cy="12" r="7" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />
          <path d="M6 34 C6 21, 22 21, 22 34 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { HornbillSVG } from './BackgroundCast';
import { KancilMascot } from './KancilMascot';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface HeroPanoramaProps {
  onKancilClick?: () => void;
}

export const HeroPanorama: React.FC<HeroPanoramaProps> = ({ onKancilClick }) => {
  const reducedMotion = useReducedMotion();
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setMouse({ x: nx, y: ny });
    };

    const handleScroll = () => {
      setScrollY(Math.min(280, window.scrollY));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [reducedMotion]);

  const layerStyle = (mouseFactorX: number, mouseFactorY: number, scrollFactor: number): React.CSSProperties =>
    reducedMotion
      ? {}
      : {
          transform: `translate3d(${mouse.x * mouseFactorX}px, ${mouse.y * mouseFactorY + scrollY * scrollFactor}px, 0)`,
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        };

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none select-none bg-gradient-to-b from-[#8fd3f4] via-[#bde8fb] to-[#fbf4e4]"
      aria-hidden="true"
    >
      {/* Layer 0: Sun, Drifting Clouds & 15-second Flying Hornbill */}
      <div className="absolute inset-0" style={layerStyle(-5, -3, 0.05)}>
        <div className="absolute top-8 right-[14%] w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#e8a317] border-[2.5px] border-[#1d2433] shadow-[0_0_0_12px_rgba(232,163,23,0.22)]" />

        <svg
          viewBox="0 0 180 70"
          className={`absolute top-8 left-[6%] w-36 sm:w-44 opacity-95 ${!reducedMotion ? 'animate-cloud-slow' : ''}`}
        >
          <path
            d="M25 54 H145 C158 54, 162 36, 148 33 C145 18, 124 14, 112 24 C100 10, 74 12, 68 27 C52 22, 34 32, 35 42 C20 42, 16 54, 25 54 Z"
            fill="#fbf4e4"
            stroke="#1d2433"
            strokeWidth="2.5"
          />
        </svg>

        <svg
          viewBox="0 0 180 70"
          className={`absolute top-14 left-[56%] w-32 sm:w-40 opacity-90 ${!reducedMotion ? 'animate-cloud-slower' : ''}`}
        >
          <path
            d="M25 54 H145 C158 54, 162 36, 148 33 C145 18, 124 14, 112 24 C100 10, 74 12, 68 27 C52 22, 34 32, 35 42 C20 42, 16 54, 25 54 Z"
            fill="#fbf4e4"
            stroke="#1d2433"
            strokeWidth="2.5"
          />
        </svg>

        {/* Hornbill crossing the sky every ~15 seconds */}
        <div className={`absolute top-16 left-0 ${!reducedMotion ? 'animate-hornbill' : 'left-[48%]'}`}>
          <HornbillSVG size={84} />
        </div>
      </div>

      {/* Layer 1: Distant Rainforest Hills & KL Skyline */}
      <div className="absolute inset-x-[-3%] bottom-0 h-[74%]" style={layerStyle(-12, -5, 0.12)}>
        <svg viewBox="0 0 1440 460" preserveAspectRatio="none" className="w-full h-full">
          {/* Far rainforest hills */}
          <path
            d="M0 195 Q160 80 370 155 T790 120 T1180 150 T1440 125 L1440 460 L0 460 Z"
            fill="#7bc48a"
            stroke="#1d2433"
            strokeWidth="2.5"
          />

          {/* KL Skyline tucked in the valley on the right */}
          <g transform="translate(960, 48)">
            {/* Mid-rise city blocks */}
            <rect x="0" y="92" width="32" height="80" rx="3" fill="#cfe2ec" stroke="#1d2433" strokeWidth="2.2" />
            <rect x="38" y="72" width="36" height="100" rx="3" fill="#dcebf2" stroke="#1d2433" strokeWidth="2.2" />
            <rect x="195" y="78" width="34" height="94" rx="3" fill="#cfe2ec" stroke="#1d2433" strokeWidth="2.2" />

            {/* KL Tower silhouette */}
            <rect x="242" y="70" width="10" height="104" fill="#e5edf4" stroke="#1d2433" strokeWidth="2.2" />
            <ellipse cx="247" cy="64" rx="14" ry="8" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" />
            <line x1="247" y1="30" x2="247" y2="56" stroke="#1d2433" strokeWidth="2.5" strokeLinecap="round" />

            {/* Petronas Twin Towers */}
            <rect x="108" y="86" width="38" height="9" rx="2" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2.2" />
            <path d="M88 174 L92 48 L104 28 L116 48 L120 174 Z" fill="#eaf3f8" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
            <line x1="104" y1="8" x2="104" y2="28" stroke="#1d2433" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M134 174 L138 48 L150 28 L162 48 L166 174 Z" fill="#eaf3f8" stroke="#1d2433" strokeWidth="2.4" strokeLinejoin="round" />
            <line x1="150" y1="8" x2="150" y2="28" stroke="#1d2433" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M96 72 H112 M95 98 H113 M142 72 H158 M141 98 H159" stroke="#0f7c8c" strokeWidth="2" />
          </g>

          {/* Mid-ground jungle green hills */}
          <path
            d="M0 245 Q240 165 510 235 T1030 215 T1440 235 L1440 460 L0 460 Z"
            fill="#2f8f4e"
            stroke="#1d2433"
            strokeWidth="2.6"
          />
        </svg>
      </div>

      {/* Layer 2: Beach, Straits Water with Fishing Boat & Penang Shophouses */}
      <div className="absolute inset-x-[-3%] bottom-0 h-[56%]" style={layerStyle(-20, -7, 0.17)}>
        <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="w-full h-full">
          {/* Straits teal coastline */}
          <path
            d="M0 190 Q280 235 610 198 T1180 215 L1440 195 L1440 360 L0 360 Z"
            fill="#0f7c8c"
            stroke="#1d2433"
            strokeWidth="2.6"
          />
          {/* Soft wave arcs */}
          <path
            d="M520 238 Q565 228 610 238 M790 226 Q835 216 880 226 M1040 246 Q1090 236 1140 246"
            fill="none"
            stroke="#8fd3f4"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Golden sandy beach cove on the right */}
          <path
            d="M840 250 Q1060 205 1440 245 L1440 360 L780 360 Z"
            fill="#f4d89b"
            stroke="#1d2433"
            strokeWidth="2.6"
          />

          {/* Penang Heritage Shophouses on the left terrace */}
          <g transform="translate(64, 92)">
            {/* Shophouse 1 (Sky blue) */}
            <rect x="0" y="34" width="52" height="72" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2.5" />
            <path d="M-4 34 L26 12 L56 34 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="10" y="45" width="12" height="17" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
            <rect x="30" y="45" width="12" height="17" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
            <path d="M16 106 V80 C16 74, 36 74, 36 80 V106 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2" />

            {/* Shophouse 2 (Warm cream/gold) */}
            <rect x="52" y="40" width="54" height="66" fill="#f7d683" stroke="#1d2433" strokeWidth="2.5" />
            <path d="M48 40 L79 18 L110 40 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="62" y="50" width="12" height="16" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
            <rect x="83" y="50" width="12" height="16" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
            <path d="M69 106 V82 C69 76, 89 76, 89 82 V106 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />

            {/* Shophouse 3 (Coral peach) */}
            <rect x="106" y="44" width="48" height="62" fill="#f6b89e" stroke="#1d2433" strokeWidth="2.5" />
            <path d="M102 44 L130 24 L158 44 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="116" y="54" width="10" height="15" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
            <rect x="134" y="54" width="10" height="15" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
          </g>
        </svg>

        {/* Traditional Malaysian Fishing Boat (Perahu) bobbing on Straits water */}
        <svg
          viewBox="0 0 140 90"
          className={`absolute bottom-[36%] right-[22%] w-28 sm:w-36 ${!reducedMotion ? 'animate-boat-bob' : ''}`}
        >
          {/* Mast & colourful sail */}
          <line x1="68" y1="12" x2="68" y2="56" stroke="#1d2433" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M68 14 Q98 25 94 49 L68 49 Z"
            fill="#e8a317"
            stroke="#1d2433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M68 18 Q50 28 52 47 L68 47 Z" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.3" strokeLinejoin="round" />
          {/* Painted hull */}
          <path
            d="M22 54 Q40 72 70 72 Q102 72 118 52 Q96 58 70 58 Q42 58 22 54 Z"
            fill="#e2552d"
            stroke="#1d2433"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M36 62 H102" stroke="#fbf4e4" strokeWidth="2.5" strokeLinecap="round" />
          {/* Tiny fisherman hat */}
          <circle cx="48" cy="50" r="4.5" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2" />
          <path d="M39 48 Q48 40 57 48 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
        </svg>
      </div>

      {/* Layer 3: Foreground Meadow, Picnic Travellers & Kancil Waving */}
      <div className="absolute inset-x-[-3%] bottom-0 h-[40%]" style={layerStyle(-28, -9, 0.22)}>
        <svg viewBox="0 0 1440 280" preserveAspectRatio="none" className="w-full h-full">
          {/* Rolling foreground meadow */}
          <path
            d="M0 105 Q310 55 680 120 T1440 95 L1440 280 L0 280 Z"
            fill="#66be7a"
            stroke="#1d2433"
            strokeWidth="2.8"
          />
          <path
            d="M0 165 Q410 115 810 175 T1440 155 L1440 280 L0 280 Z"
            fill="#fbf4e4"
            stroke="#1d2433"
            strokeWidth="2.6"
          />
        </svg>

        {/* Little Cartoon Travellers Having a Picnic (bottom-left meadow) */}
        <svg
          viewBox="0 0 240 130"
          className="hidden sm:block absolute bottom-6 left-[6%] w-52 md:w-60 overflow-visible"
        >
          {/* Checkered Batik Picnic Blanket */}
          <path
            d="M36 92 L182 82 L208 112 L18 118 Z"
            fill="#e2552d"
            stroke="#1d2433"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M72 90 L64 116 M112 87 L112 114 M150 85 L164 113" stroke="#fbf4e4" strokeWidth="2.5" opacity="0.7" />
          <path d="M29 103 L192 95" stroke="#e8a317" strokeWidth="2.5" opacity="0.75" />

          {/* Picnic Basket & Snacks */}
          <rect x="96" y="74" width="28" height="20" rx="5" fill="#e8a317" stroke="#1d2433" strokeWidth="2.3" />
          <path d="M100 74 Q110 62 120 74" fill="none" stroke="#1d2433" strokeWidth="2.4" />
          <circle cx="136" cy="91" r="6.5" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2" />
          <circle cx="136" cy="91" r="3" fill="#2f8f4e" />

          {/* Traveller 1 (left, sitting with sun hat) */}
          <circle cx="64" cy="64" r="11" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2.3" />
          <path d="M54 89 C54 76, 74 76, 74 89 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.3" />
          <path d="M51 58 Q64 47 77 58 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="2.2" />
          <ellipse cx="64" cy="58" rx="16" ry="3.5" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <circle cx="60" cy="64" r="1.6" fill="#1d2433" />
          <circle cx="68" cy="64" r="1.6" fill="#1d2433" />

          {/* Traveller 2 (right, pointing & smiling) */}
          <circle cx="164" cy="62" r="11" fill="#f7cfb0" stroke="#1d2433" strokeWidth="2.3" />
          <path d="M153 88 C153 74, 175 74, 175 88 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.3" />
          <path d="M153 60 C155 48, 173 48, 175 60 Z" fill="#1d2433" />
          <circle cx="160" cy="62" r="1.6" fill="#1d2433" />
          <circle cx="168" cy="62" r="1.6" fill="#1d2433" />
        </svg>

        {/* Palm Tree Swaying on Right */}
        <svg
          viewBox="0 0 90 120"
          className={`hidden md:block absolute bottom-14 right-[4%] w-20 ${!reducedMotion ? 'animate-leaf-sway' : ''}`}
        >
          <path d="M45 112 Q40 72 48 40" fill="none" stroke="#6d482b" strokeWidth="8" strokeLinecap="round" />
          <path d="M48 40 Q18 24 10 42 Q28 40 48 40 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.2" />
          <path d="M48 40 Q74 22 82 40 Q64 38 48 40 Z" fill="#47aa65" stroke="#1d2433" strokeWidth="2.2" />
          <path d="M48 40 Q42 14 58 14 Q52 28 48 40 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2.2" />
        </svg>

        {/* Kancil Waving in Foreground Right */}
        <div className="pointer-events-auto absolute bottom-5 right-[8%] sm:right-[11%]">
          <KancilMascot
            pose="waving"
            size={126}
            onClick={onKancilClick}
            className="sm:w-[136px] sm:h-[136px]"
          />
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { SCENE_HEIGHT, SCENE_WIDTH } from './HiddenObjectScene';
import type { SceneDecoySpot } from './MelakaScenes';

export type EastCoastBorneoSceneKey =
  | 'crystal-mosque'
  | 'pasar-payang'
  | 'redang-island'
  | 'mount-kinabalu'
  | 'tunku-abdul-rahman'
  | 'gaya-street'
  | 'kuching-waterfront'
  | 'sarawak-cultural-village'
  | 'semenggoh-wildlife';

export function resolveEastCoastBorneoSceneKey(
  attractionName: string
): EastCoastBorneoSceneKey | null {
  const lower = attractionName.toLowerCase();
  if (lower.includes('crystal mosque') || lower.includes('masjid kristal')) return 'crystal-mosque';
  if (lower.includes('pasar payang')) return 'pasar-payang';
  if (lower.includes('redang')) return 'redang-island';
  if (lower.includes('mount kinabalu') || lower.includes('kinabalu park')) return 'mount-kinabalu';
  if (lower.includes('tunku abdul rahman')) return 'tunku-abdul-rahman';
  if (lower.includes('gaya street')) return 'gaya-street';
  if (lower.includes('kuching waterfront') || lower.includes('darul hana')) return 'kuching-waterfront';
  if (lower.includes('cultural village')) return 'sarawak-cultural-village';
  if (lower.includes('semenggoh')) return 'semenggoh-wildlife';
  return null;
}

export function resolveEastCoastBorneoCardKey(
  destinationName: string
): EastCoastBorneoSceneKey | null {
  const lower = destinationName.toLowerCase();
  if (lower.includes('terengganu')) return 'crystal-mosque';
  if (lower.includes('kota kinabalu')) return 'mount-kinabalu';
  if (lower.includes('kuching')) return 'kuching-waterfront';
  return null;
}

export const EAST_COAST_BORNEO_DECOYS: Record<EastCoastBorneoSceneKey, SceneDecoySpot[]> = {
  'crystal-mosque': [
    { id: 'cm-decoy-1', x: 248, y: 292, kind: 'pebble' },
    { id: 'cm-decoy-2', x: 590, y: 292, kind: 'flower' },
    { id: 'cm-decoy-3', x: 1122, y: 290, kind: 'pigeon' },
  ],
  'pasar-payang': [
    { id: 'pp-decoy-1', x: 256, y: 290, kind: 'crate' },
    { id: 'pp-decoy-2', x: 642, y: 288, kind: 'coin' },
    { id: 'pp-decoy-3', x: 1118, y: 290, kind: 'flower' },
  ],
  'redang-island': [
    { id: 'ri-decoy-1', x: 244, y: 294, kind: 'pebble' },
    { id: 'ri-decoy-2', x: 640, y: 294, kind: 'flower' },
    { id: 'ri-decoy-3', x: 1108, y: 290, kind: 'coin' },
  ],
  'mount-kinabalu': [
    { id: 'mk-decoy-1', x: 252, y: 292, kind: 'pebble' },
    { id: 'mk-decoy-2', x: 622, y: 290, kind: 'flower' },
    { id: 'mk-decoy-3', x: 1124, y: 292, kind: 'pebble' },
  ],
  'tunku-abdul-rahman': [
    { id: 'tar-decoy-1', x: 236, y: 292, kind: 'pebble' },
    { id: 'tar-decoy-2', x: 616, y: 294, kind: 'flower' },
    { id: 'tar-decoy-3', x: 1112, y: 288, kind: 'crate' },
  ],
  'gaya-street': [
    { id: 'gs-decoy-1', x: 250, y: 290, kind: 'crate' },
    { id: 'gs-decoy-2', x: 648, y: 290, kind: 'coin' },
    { id: 'gs-decoy-3', x: 1128, y: 288, kind: 'lantern' },
  ],
  'kuching-waterfront': [
    { id: 'kw-decoy-1', x: 242, y: 292, kind: 'pebble' },
    { id: 'kw-decoy-2', x: 612, y: 290, kind: 'pigeon' },
    { id: 'kw-decoy-3', x: 1134, y: 290, kind: 'flower' },
  ],
  'sarawak-cultural-village': [
    { id: 'scv-decoy-1', x: 250, y: 288, kind: 'flower' },
    { id: 'scv-decoy-2', x: 636, y: 290, kind: 'crate' },
    { id: 'scv-decoy-3', x: 1126, y: 290, kind: 'pebble' },
  ],
  'semenggoh-wildlife': [
    { id: 'sw-decoy-1', x: 244, y: 290, kind: 'pebble' },
    { id: 'sw-decoy-2', x: 628, y: 292, kind: 'flower' },
    { id: 'sw-decoy-3', x: 1136, y: 290, kind: 'pebble' },
  ],
};

/* ──────────────────────────────────────────────────────────────────────────
   KUALA TERENGGANU 1: CRYSTAL MOSQUE (respectful riverside view; zero objects on mosque)
   ────────────────────────────────────────────────────────────────────────── */
const CrystalMosqueBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="cmSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#62a8d8" />
        <stop offset="60%" stopColor="#b9dcf2" />
        <stop offset="100%" stopColor="#fae9cf" />
      </linearGradient>
      <linearGradient id="cmGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e8f5ff" />
        <stop offset="50%" stopColor="#9ec2d9" />
        <stop offset="100%" stopColor="#5d839e" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#cmSky)" />
    <circle cx="1320" cy="72" r="32" fill="#ffe6a3" opacity="0.92" />
    {/* Distant shoreline trees */}
    <path d="M 0 186 Q 160 156 340 176 Q 500 154 640 186 L 640 218 L 0 218 Z" fill="#4f8556" />
    <path d="M 960 186 Q 1160 150 1360 174 Q 1490 158 1600 180 L 1600 218 L 960 218 Z" fill="#4f8556" />
    {/* Calm Terengganu River */}
    <rect x="0" y="216" width={SCENE_WIDTH} height="86" fill="#2c8499" />
    <rect x="0" y="216" width={SCENE_WIDTH} height="18" fill="#59afc2" opacity="0.45" />
    {/* Respectful distant Crystal Mosque on Wan Man Island */}
    <g>
      {/* Stone island terrace */}
      <rect x="570" y="206" width="460" height="14" rx="4" fill="#d9d1c3" stroke="#36414a" strokeWidth="1.5" />
      {/* Graceful minarets */}
      <rect x="612" y="96" width="16" height="110" fill="url(#cmGlass)" stroke="#36414a" strokeWidth="1.6" />
      <polygon points="620,76 610,98 630,98" fill="#c9d9e6" stroke="#36414a" strokeWidth="1.4" />
      <rect x="972" y="96" width="16" height="110" fill="url(#cmGlass)" stroke="#36414a" strokeWidth="1.6" />
      <polygon points="980,76 970,98 990,98" fill="#c9d9e6" stroke="#36414a" strokeWidth="1.4" />
      {/* Base hall */}
      <rect x="656" y="152" width="288" height="54" rx="4" fill="url(#cmGlass)" stroke="#36414a" strokeWidth="1.8" />
      {/* Arched side windows */}
      {[680, 720, 840, 880].map((wx) => (
        <path key={wx} d={`M ${wx} 206 V 176 A 12 12 0 0 1 ${wx + 24} 176 V 206 Z`} fill="#41647d" opacity="0.72" />
      ))}
      <path d="M 776 206 V 168 A 24 24 0 0 1 824 168 V 206 Z" fill="#41647d" opacity="0.78" />
      {/* Reflective domes */}
      <path d="M 678 152 A 42 40 0 0 1 762 152 Z" fill="url(#cmGlass)" stroke="#36414a" strokeWidth="1.6" />
      <path d="M 838 152 A 42 40 0 0 1 922 152 Z" fill="url(#cmGlass)" stroke="#36414a" strokeWidth="1.6" />
      <path d="M 738 152 A 62 66 0 0 1 862 152 Z" fill="url(#cmGlass)" stroke="#36414a" strokeWidth="2" />
      {/* Gentle steel ribbing lines */}
      <path d="M 800 86 V 152 M 768 102 Q 780 130 778 152 M 832 102 Q 820 130 822 152" stroke="#5b788c" strokeWidth="1.2" opacity="0.6" />
      {/* Soft shimmering water reflection */}
      <rect x="668" y="220" width="264" height="36" fill="#d9eefc" opacity="0.22" />
      <ellipse cx="800" cy="238" rx="92" ry="12" fill="#e8f5ff" opacity="0.25" />
    </g>
    {/* Foreground riverside park promenade */}
    <rect x="0" y="294" width={SCENE_WIDTH} height={SCENE_HEIGHT - 294} fill="#5c9b52" />
    <rect x="0" y="294" width={SCENE_WIDTH} height="16" fill="#d8cbb5" stroke="#453d31" strokeWidth="1.5" />
    {/* Wooden riverside bench in outer park */}
    <rect x="734" y="274" width="68" height="12" rx="3" fill="#8c5c34" stroke="#362211" strokeWidth="1.6" />
    <rect x="742" y="286" width="8" height="16" fill="#5e3a1f" />
    <rect x="786" y="286" width="8" height="16" fill="#5e3a1f" />
    {/* Riverside trees & palms on outer edges */}
    {[130, 260, 1380, 1510].map((tx) => (
      <g key={tx}>
        <rect x={tx - 8} y="160" width="16" height="140" fill="#6b4b2f" />
        <ellipse cx={tx} cy="150" rx="58" ry="44" fill="#3a7d3e" stroke="#1f4522" strokeWidth="1.5" />
      </g>
    ))}
    {/* River reeds near right bank */}
    {[1210, 1228, 1244, 1272, 1290].map((rx) => (
      <line key={rx} x1={rx} y1="298" x2={rx + (rx % 2 === 0 ? 4 : -4)} y2="254" stroke="#326938" strokeWidth="3.5" strokeLinecap="round" />
    ))}
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUALA TERENGGANU 2: PASAR PAYANG — Colourful riverside central market
   ────────────────────────────────────────────────────────────────────────── */
const PasarPayangBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#8fd3f4" />
    <circle cx="1440" cy="64" r="28" fill="#ffe991" />
    {/* Market building facade */}
    <rect x="0" y="96" width={SCENE_WIDTH} height="176" fill="#f3e6cc" stroke="#1d2433" strokeWidth="2" />
    <rect x="0" y="72" width={SCENE_WIDTH} height="28" fill="#c74e32" stroke="#1d2433" strokeWidth="2" />
    <text x="800" y="92" textAnchor="middle" fill="#fbf4e4" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="18">
      PASAR PAYANG
    </text>
    {/* Colourful batik & songket stall bays */}
    {[
      { x: 180, color: '#0f7c8c' },
      { x: 460, color: '#e2552d' },
      { x: 740, color: '#e8a317' },
      { x: 1020, color: '#2f8f4e' },
      { x: 1300, color: '#8f4668' },
    ].map((stall, i) => (
      <g key={i}>
        <rect x={stall.x} y="138" width="210" height="134" fill="#e8d6b7" stroke="#1d2433" strokeWidth="1.8" />
        <polygon points={`${stall.x - 12},138 ${stall.x + 222},138 ${stall.x + 206},170 ${stall.x + 4},170`} fill={stall.color} stroke="#1d2433" strokeWidth="1.8" />
        {/* Hanging textile banners */}
        <rect x={stall.x + 22} y="176" width="32" height="58" rx="2" fill={stall.color} opacity="0.82" stroke="#1d2433" strokeWidth="1.2" />
        <rect x={stall.x + 68} y="176" width="32" height="54" rx="2" fill="#f2b84b" opacity="0.85" stroke="#1d2433" strokeWidth="1.2" />
        <rect x={stall.x + 114} y="176" width="32" height="60" rx="2" fill="#1d85a6" opacity="0.78" stroke="#1d2433" strokeWidth="1.2" />
        {/* Display table */}
        <rect x={stall.x + 8} y="254" width="194" height="36" fill="#8f5d38" stroke="#1d2433" strokeWidth="1.8" />
      </g>
    ))}
    {/* Tiled walkway */}
    <rect x="0" y="290" width={SCENE_WIDTH} height={SCENE_HEIGHT - 290} fill="#d6c6ac" stroke="#1d2433" strokeWidth="1.8" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUALA TERENGGANU 3: REDANG ISLAND — Turquoise marine park beach & coral bay
   ────────────────────────────────────────────────────────────────────────── */
const RedangIslandBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="riSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3aa6de" />
        <stop offset="100%" stopColor="#c4ecfa" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#riSky)" />
    <circle cx="1300" cy="68" r="32" fill="#fff09a" />
    {/* Distant green granite islands */}
    <path d="M 120 184 Q 300 94 520 156 Q 680 120 840 184 Z" fill="#3a854b" stroke="#1d4d28" strokeWidth="1.6" />
    <path d="M 980 184 Q 1180 108 1420 184 Z" fill="#469658" stroke="#1d4d28" strokeWidth="1.6" />
    {/* Clear turquoise sea */}
    <rect x="0" y="182" width={SCENE_WIDTH} height="106" fill="#1aa9b8" />
    <rect x="0" y="220" width={SCENE_WIDTH} height="48" fill="#46cad1" opacity="0.55" />
    {/* Reef patch shadows underwater */}
    <ellipse cx="420" cy="248" rx="110" ry="18" fill="#0f7c8c" opacity="0.4" />
    <ellipse cx="1020" cy="252" rx="130" ry="20" fill="#0f7c8c" opacity="0.35" />
    {/* Powdery white sand shoreline */}
    <path d="M 0 282 Q 420 264 820 284 Q 1240 268 1600 286 L 1600 400 L 0 400 Z" fill="#f5ecd4" />
    <path d="M 0 282 Q 420 264 820 284 Q 1240 268 1600 286" stroke="#ffffff" strokeWidth="6" fill="none" opacity="0.7" />
    {/* Palm trees */}
    {[110, 260, 1420].map((px) => (
      <g key={px}>
        <path d={`M ${px} 312 Q ${px + 18} 200 ${px + 42} 118`} stroke="#7d5432" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={`M ${px + 42} 118 Q ${px - 22} 96 ${px - 56} 148`} stroke="#2f8f4e" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={`M ${px + 42} 118 Q ${px + 102} 92 ${px + 130} 144`} stroke="#24733d" strokeWidth="14" fill="none" strokeLinecap="round" />
      </g>
    ))}
    {/* Beach lounger on right side */}
    <rect x="1196" y="274" width="108" height="14" rx="4" fill="#e2552d" stroke="#1d2433" strokeWidth="1.6" />
    <line x1="1210" y1="288" x2="1202" y2="306" stroke="#5e3a1f" strokeWidth="4" />
    <line x1="1290" y1="288" x2="1298" y2="306" stroke="#5e3a1f" strokeWidth="4" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KOTA KINABALU 1: MOUNT KINABALU — Granite massif above cloud forest
   ────────────────────────────────────────────────────────────────────────── */
const MountKinabaluBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="mkSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4c90c9" />
        <stop offset="65%" stopColor="#a8d5f0" />
        <stop offset="100%" stopColor="#eaf6fc" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#mkSky)" />
    {/* Iconic jagged Mount Kinabalu granite peak */}
    <path
      d="M 240 248 L 430 144 L 540 120 L 630 82 L 700 102 L 760 56 L 835 76 L 910 52 L 990 106 L 1110 132 L 1320 248 Z"
      fill="#7c8791"
      stroke="#36404a"
      strokeWidth="2.2"
    />
    <path
      d="M 760 56 L 800 156 L 835 76 L 910 52 L 945 142 L 990 106 L 1110 132 L 920 202 L 620 202 Z"
      fill="#9aa6b0"
      opacity="0.65"
    />
    {/* Soft drifting cloud belt */}
    <ellipse cx="470" cy="212" rx="180" ry="24" fill="#ffffff" opacity="0.72" />
    <ellipse cx="1090" cy="206" rx="210" ry="26" fill="#ffffff" opacity="0.7" />
    {/* Forested foothills */}
    <path d="M 0 236 Q 320 198 680 238 Q 1120 194 1600 240 L 1600 400 L 0 400 Z" fill="#2e7040" />
    <path d="M 0 282 Q 420 256 800 278 Q 1240 254 1600 286 L 1600 400 L 0 400 Z" fill="#468f52" />
    {/* Wooden trail steps leading toward summit */}
    <path d="M 720 400 L 784 276 L 840 276 L 910 400 Z" fill="#9c7a52" stroke="#42301b" strokeWidth="1.6" />
    {[294, 314, 336, 360].map((sy, idx) => (
      <line key={sy} x1={770 - idx * 14} y1={sy} x2={854 + idx * 16} y2={sy} stroke="#614626" strokeWidth="4" />
    ))}
    {/* Highland trees */}
    {[130, 290, 1340, 1490].map((tx) => (
      <g key={tx}>
        <rect x={tx - 10} y="166" width="20" height="148" fill="#4d3d2b" />
        <ellipse cx={tx} cy="156" rx="70" ry="52" fill="#265c34" stroke="#183d21" strokeWidth="1.5" />
      </g>
    ))}
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KOTA KINABALU 2: TUNKU ABDUL RAHMAN PARK — Five tropical islands & jetty
   ────────────────────────────────────────────────────────────────────────── */
const TunkuAbdulRahmanBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#72c7f0" />
    <circle cx="1390" cy="64" r="30" fill="#fff2a3" />
    {/* Cluster of 5 distant islands */}
    <path d="M 40 184 Q 160 124 290 184 Z" fill="#3a8a52" />
    <path d="M 330 184 Q 440 144 560 184 Z" fill="#4a9c62" />
    <path d="M 650 184 Q 770 116 910 184 Z" fill="#317a46" />
    <path d="M 960 184 Q 1080 138 1190 184 Z" fill="#4a9c62" />
    <path d="M 1250 184 Q 1400 122 1540 184 Z" fill="#3a8a52" />
    {/* Clear island water */}
    <rect x="0" y="182" width={SCENE_WIDTH} height="104" fill="#189db0" />
    <rect x="0" y="218" width={SCENE_WIDTH} height="52" fill="#4ed1d6" opacity="0.52" />
    {/* Wooden island jetty extending on left */}
    <rect x="0" y="246" width="460" height="18" fill="#8f6339" stroke="#362211" strokeWidth="1.6" />
    {[60, 160, 260, 360, 440].map((px) => (
      <rect key={px} x={px} y="254" width="12" height="58" fill="#5e3e22" />
    ))}
    {/* White sandy cove */}
    <path d="M 0 288 Q 520 272 960 286 Q 1340 274 1600 290 L 1600 400 L 0 400 Z" fill="#f2e6c9" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KOTA KINABALU 3: GAYA STREET SUNDAY MARKET — Lively morning craft market
   ────────────────────────────────────────────────────────────────────────── */
const GayaStreetBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#96d6f5" />
    {/* Heritage shophouses along Gaya Street */}
    {[0, 240, 480, 720, 960, 1200, 1440].map((hx, idx) => (
      <rect
        key={hx}
        x={hx}
        y="78"
        width="240"
        height="198"
        fill={['#f5ebd3', '#e8d9bd', '#dce8e0', '#f7e4cf', '#ebe5d5', '#dce6eb', '#f5e8d0'][idx]}
        stroke="#1d2433"
        strokeWidth="1.8"
      />
    ))}
    {/* Shade trees */}
    {[180, 680, 1260].map((tx) => (
      <g key={tx}>
        <rect x={tx - 8} y="150" width="16" height="140" fill="#69482c" />
        <ellipse cx={tx} cy="128" rx="68" ry="44" fill="#3b8744" stroke="#1e4723" strokeWidth="1.4" />
      </g>
    ))}
    {/* Sunday market canopies */}
    {[160, 440, 720, 1000, 1280].map((sx, idx) => (
      <g key={sx}>
        <polygon
          points={`${sx},190 ${sx + 200},190 ${sx + 216},220 ${sx - 16},220`}
          fill={['#e2552d', '#0f7c8c', '#e8a317', '#2f8f4e', '#0f7c8c'][idx]}
          stroke="#1d2433"
          strokeWidth="1.6"
        />
        <rect x={sx + 10} y="256" width="180" height="34" fill="#8f6339" stroke="#1d2433" strokeWidth="1.6" />
      </g>
    ))}
    {/* Paved morning market lane */}
    <rect x="0" y="290" width={SCENE_WIDTH} height={SCENE_HEIGHT - 290} fill="#cfc5b2" stroke="#1d2433" strokeWidth="1.8" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUCHING 1: KUCHING WATERFRONT — Sarawak River & Darul Hana Bridge
   ────────────────────────────────────────────────────────────────────────── */
const KuchingWaterfrontBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kwSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6c9ec7" />
        <stop offset="55%" stopColor="#e8b88a" />
        <stop offset="100%" stopColor="#fbe4b8" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#kwSky)" />
    <circle cx="1360" cy="112" r="36" fill="#ffd97d" opacity="0.92" />
    {/* Opposite riverbank skyline + traditional golden-roofed civic silhouette */}
    <path d="M 0 198 Q 300 174 620 198 L 1600 198 L 1600 220 L 0 220 Z" fill="#3a6e42" />
    <g>
      <rect x="1080" y="156" width="120" height="44" fill="#d9cbb0" stroke="#3b3228" strokeWidth="1.5" />
      <polygon points="1050,158 1140,118 1230,158" fill="#d99f26" stroke="#3b3228" strokeWidth="1.8" />
    </g>
    {/* Sarawak River */}
    <rect x="0" y="216" width={SCENE_WIDTH} height="74" fill="#2c7080" />
    <rect x="0" y="220" width={SCENE_WIDTH} height="22" fill="#e8b88a" opacity="0.22" />
    {/* Iconic curved golden S-shaped Darul Hana Bridge */}
    <path
      d="M 420 226 Q 640 162 840 196 Q 1020 224 1180 226"
      fill="none"
      stroke="#d99e26"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d="M 420 226 Q 640 162 840 196 Q 1020 224 1180 226"
      fill="none"
      stroke="#fff2c2"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Tall angled bridge towers */}
    <line x1="650" y1="224" x2="626" y2="96" stroke="#d99e26" strokeWidth="8" strokeLinecap="round" />
    <line x1="948" y1="224" x2="972" y2="96" stroke="#d99e26" strokeWidth="8" strokeLinecap="round" />
    {/* Waterfront stone promenade */}
    <rect x="0" y="286" width={SCENE_WIDTH} height={SCENE_HEIGHT - 286} fill="#dfd2bc" stroke="#1d2433" strokeWidth="1.8" />
    <rect x="0" y="286" width={SCENE_WIDTH} height="12" fill="#8f5d38" stroke="#1d2433" strokeWidth="1.4" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUCHING 2: SARAWAK CULTURAL VILLAGE — Mount Santubong & traditional houses
   ────────────────────────────────────────────────────────────────────────── */
const SarawakCulturalVillageBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#8ed0f0" />
    {/* Dramatic forested peak of Mount Santubong */}
    <path
      d="M 160 224 L 480 86 L 680 42 L 860 98 L 1180 224 Z"
      fill="#387042"
      stroke="#1d4224"
      strokeWidth="2"
    />
    <ellipse cx="640" cy="118" rx="140" ry="20" fill="#ffffff" opacity="0.45" />
    {/* Calm village pond */}
    <rect x="0" y="220" width={SCENE_WIDTH} height="68" fill="#3a8b8c" />
    {/* Traditional wooden stilted longhouse on left */}
    <g>
      <rect x="190" y="218" width="12" height="58" fill="#5e3e22" />
      <rect x="330" y="218" width="12" height="58" fill="#5e3e22" />
      <rect x="470" y="218" width="12" height="58" fill="#5e3e22" />
      <rect x="170" y="176" width="332" height="48" fill="#8f6339" stroke="#362211" strokeWidth="1.8" />
      <polygon points="150,176 336,120 522,176" fill="#6b5031" stroke="#362211" strokeWidth="1.8" />
    </g>
    {/* Tall traditional roundhouse on right */}
    <g>
      <rect x="1080" y="206" width="12" height="68" fill="#5e3e22" />
      <rect x="1220" y="206" width="12" height="68" fill="#5e3e22" />
      <rect x="1060" y="156" width="192" height="56" fill="#9c6f43" stroke="#362211" strokeWidth="1.8" />
      <polygon points="1038,156 1156,74 1274,156" fill="#594328" stroke="#362211" strokeWidth="1.8" />
    </g>
    {/* Lush village lawn */}
    <rect x="0" y="280" width={SCENE_WIDTH} height={SCENE_HEIGHT - 280} fill="#5ca14c" />
    <path d="M 600 400 L 740 280 L 860 280 L 1010 400 Z" fill="#c9ab7a" stroke="#6b5230" strokeWidth="1.5" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUCHING 3: SEMENGGOH WILDLIFE CENTRE — Borneo rainforest & orangutan sanctuary
   ────────────────────────────────────────────────────────────────────────── */
const SemenggohWildlifeBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#88bd9c" />
    {/* Deep misty rainforest backdrop */}
    <rect x="0" y="0" width={SCENE_WIDTH} height="130" fill="#285936" opacity="0.55" />
    <path d="M 0 180 Q 380 120 760 170 Q 1160 112 1600 172 L 1600 400 L 0 400 Z" fill="#327041" />
    {/* Towering dipterocarp tree trunks */}
    {[140, 410, 690, 990, 1280, 1490].map((tx, idx) => (
      <g key={tx}>
        <rect x={tx - 16} y="24" width={idx % 2 === 0 ? 34 : 28} height="340" fill="#5c4630" stroke="#2d2015" strokeWidth="1.4" />
        <ellipse cx={tx} cy="36" rx="135" ry="62" fill="#21542f" />
      </g>
    ))}
    {/* Draped rainforest climbing ropes & vines */}
    <path d="M 156 122 Q 430 198 704 114 Q 1000 186 1294 110" fill="none" stroke="#423322" strokeWidth="6" />
    {/* Distant peaceful orangutan silhouette perched high on vine */}
    <g transform="translate(650,118)" opacity="0.88">
      <ellipse cx="18" cy="24" rx="16" ry="20" fill="#b85828" />
      <circle cx="18" cy="6" r="10" fill="#c9632e" />
      <path d="M 6 16 Q -12 4 -10 -14 M 30 16 Q 44 2 42 -12" stroke="#b85828" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
    {/* Wooden feeding platform & ground boardwalk */}
    <rect x="310" y="264" width="144" height="16" rx="3" fill="#8c5f38" stroke="#362211" strokeWidth="1.6" />
    <rect x="330" y="280" width="12" height="54" fill="#5e3e22" />
    <rect x="424" y="280" width="12" height="54" fill="#5e3e22" />
    <rect x="0" y="294" width={SCENE_WIDTH} height={SCENE_HEIGHT - 294} fill="#3f7d42" />
  </svg>
);

export const EastCoastBorneoSceneBackdrop: React.FC<{ sceneKey: EastCoastBorneoSceneKey }> = ({
  sceneKey,
}) => {
  switch (sceneKey) {
    case 'crystal-mosque':
      return <CrystalMosqueBackdrop />;
    case 'pasar-payang':
      return <PasarPayangBackdrop />;
    case 'redang-island':
      return <RedangIslandBackdrop />;
    case 'mount-kinabalu':
      return <MountKinabaluBackdrop />;
    case 'tunku-abdul-rahman':
      return <TunkuAbdulRahmanBackdrop />;
    case 'gaya-street':
      return <GayaStreetBackdrop />;
    case 'kuching-waterfront':
      return <KuchingWaterfrontBackdrop />;
    case 'sarawak-cultural-village':
      return <SarawakCulturalVillageBackdrop />;
    case 'semenggoh-wildlife':
      return <SemenggohWildlifeBackdrop />;
  }
};

export const EastCoastBorneoSceneForeground: React.FC<{ sceneKey: EastCoastBorneoSceneKey }> = ({
  sceneKey,
}) => {
  const leafColor =
    sceneKey === 'redang-island' || sceneKey === 'tunku-abdul-rahman'
      ? '#2f8f4e'
      : sceneKey === 'semenggoh-wildlife'
        ? '#1d522b'
        : '#3d7d44';
  return (
    <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full pointer-events-none" preserveAspectRatio="none" aria-hidden="true">
      <ellipse cx="48" cy="396" rx="92" ry="34" fill={leafColor} opacity="0.6" />
      <ellipse cx="1552" cy="396" rx="92" ry="34" fill={leafColor} opacity="0.6" />
    </svg>
  );
};

export const EastCoastBorneoSouvenirIllustration: React.FC<{
  sceneKey: EastCoastBorneoSceneKey;
  attractionName: string;
}> = ({ sceneKey, attractionName }) => {
  switch (sceneKey) {
    case 'crystal-mosque':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#a8d5f0" />
          <rect x="0" y="78" width="240" height="42" fill="#2c8499" />
          <rect x="64" y="54" width="112" height="24" fill="#d9edf7" stroke="#36414a" strokeWidth="1.4" />
          <path d="M 94 54 A 26 28 0 0 1 146 54 Z" fill="#e8f5ff" stroke="#36414a" strokeWidth="1.5" />
          <rect x="46" y="34" width="10" height="44" fill="#d9edf7" stroke="#36414a" strokeWidth="1.2" />
          <rect x="184" y="34" width="10" height="44" fill="#d9edf7" stroke="#36414a" strokeWidth="1.2" />
        </svg>
      );
    case 'pasar-payang':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8fd3f4" />
          <rect x="20" y="36" width="200" height="64" fill="#f3e6cc" stroke="#1d2433" strokeWidth="1.6" />
          <rect x="20" y="24" width="200" height="18" fill="#c74e32" stroke="#1d2433" strokeWidth="1.6" />
          <rect x="42" y="52" width="32" height="32" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.2" />
          <rect x="104" y="52" width="32" height="32" fill="#e8a317" stroke="#1d2433" strokeWidth="1.2" />
          <rect x="166" y="52" width="32" height="32" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.2" />
        </svg>
      );
    case 'redang-island':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#6ac6f0" />
          <path d="M 16 66 Q 66 28 118 66 Z" fill="#3a854b" />
          <rect x="0" y="66" width="240" height="28" fill="#1aa9b8" />
          <rect x="0" y="92" width="240" height="28" fill="#f5ecd4" />
          <ellipse cx="164" cy="80" rx="22" ry="7" fill="#0f7c8c" opacity="0.5" />
        </svg>
      );
    case 'mount-kinabalu':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8cc4e8" />
          <path d="M 28 96 L 84 36 L 116 20 L 146 34 L 166 18 L 214 96 Z" fill="#7c8791" stroke="#36404a" strokeWidth="1.6" />
          <ellipse cx="120" cy="78" rx="90" ry="12" fill="#ffffff" opacity="0.7" />
          <rect x="0" y="92" width="240" height="28" fill="#2e7040" />
        </svg>
      );
    case 'tunku-abdul-rahman':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#72c7f0" />
          <path d="M 30 62 Q 70 36 112 62 Z" fill="#317a46" />
          <path d="M 134 62 Q 176 38 214 62 Z" fill="#4a9c62" />
          <rect x="0" y="62" width="240" height="32" fill="#189db0" />
          <rect x="0" y="78" width="90" height="8" fill="#8f6339" stroke="#362211" strokeWidth="1.2" />
          <rect x="0" y="94" width="240" height="26" fill="#f2e6c9" />
        </svg>
      );
    case 'gaya-street':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#96d6f5" />
          <rect x="16" y="34" width="208" height="62" fill="#f5ebd3" stroke="#1d2433" strokeWidth="1.4" />
          <polygon points="24,62 110,62 118,76 16,76" fill="#e2552d" stroke="#1d2433" strokeWidth="1.2" />
          <polygon points="128,62 214,62 222,76 120,76" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.2" />
          <rect x="0" y="96" width="240" height="24" fill="#cfc5b2" />
        </svg>
      );
    case 'kuching-waterfront':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#e8b88a" />
          <rect x="0" y="70" width="240" height="28" fill="#2c7080" />
          <path d="M 38 78 Q 92 48 144 64 Q 178 74 206 78" fill="none" stroke="#d99e26" strokeWidth="6" strokeLinecap="round" />
          <line x1="94" y1="74" x2="86" y2="32" stroke="#d99e26" strokeWidth="4" />
          <line x1="156" y1="74" x2="164" y2="32" stroke="#d99e26" strokeWidth="4" />
          <rect x="0" y="96" width="240" height="24" fill="#dfd2bc" />
        </svg>
      );
    case 'sarawak-cultural-village':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8ed0f0" />
          <path d="M 20 82 L 104 22 L 196 82 Z" fill="#387042" />
          <rect x="74" y="64" width="92" height="24" fill="#8f6339" stroke="#362211" strokeWidth="1.4" />
          <polygon points="62,64 120,38 178,64" fill="#594328" stroke="#362211" strokeWidth="1.4" />
          <rect x="0" y="88" width="240" height="32" fill="#5ca14c" />
        </svg>
      );
    case 'semenggoh-wildlife':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#88bd9c" />
          <rect x="34" y="0" width="22" height="100" fill="#5c4630" />
          <rect x="184" y="0" width="22" height="100" fill="#5c4630" />
          <ellipse cx="120" cy="18" rx="126" ry="26" fill="#21542f" />
          <circle cx="120" cy="54" r="11" fill="#c9632e" />
          <ellipse cx="120" cy="70" rx="12" ry="15" fill="#b85828" />
          <rect x="0" y="96" width="240" height="24" fill="#3f7d42" />
        </svg>
      );
  }
};

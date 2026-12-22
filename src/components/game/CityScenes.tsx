import React from 'react';
import { SCENE_HEIGHT, SCENE_WIDTH } from './HiddenObjectScene';
import type { SceneDecoySpot } from './MelakaScenes';

export type ExtraSceneKey =
  | 'armenian-street'
  | 'kek-lok-si'
  | 'penang-hill'
  | 'petronas-towers'
  | 'batu-caves'
  | 'merdeka-square';

export function resolveExtraSceneKey(attractionName: string): ExtraSceneKey | null {
  const lower = attractionName.toLowerCase();
  if (lower.includes('armenian')) return 'armenian-street';
  if (lower.includes('kek lok si')) return 'kek-lok-si';
  if (lower.includes('penang hill')) return 'penang-hill';
  if (lower.includes('petronas')) return 'petronas-towers';
  if (lower.includes('batu caves')) return 'batu-caves';
  if (lower.includes('merdeka') || lower.includes('abdul samad')) return 'merdeka-square';
  return null;
}

export const EXTRA_DECOYS_BY_SCENE: Record<ExtraSceneKey, SceneDecoySpot[]> = {
  'armenian-street': [
    { id: 'as-decoy-1', x: 312, y: 292, kind: 'crate' },
    { id: 'as-decoy-2', x: 966, y: 288, kind: 'flower' },
    { id: 'as-decoy-3', x: 1138, y: 284, kind: 'pebble' },
  ],
  'kek-lok-si': [
    { id: 'kl-decoy-1', x: 268, y: 288, kind: 'pebble' },
    { id: 'kl-decoy-2', x: 518, y: 294, kind: 'flower' },
    { id: 'kl-decoy-3', x: 1148, y: 290, kind: 'pebble' },
  ],
  'penang-hill': [
    { id: 'ph-decoy-1', x: 274, y: 292, kind: 'flower' },
    { id: 'ph-decoy-2', x: 642, y: 296, kind: 'pebble' },
    { id: 'ph-decoy-3', x: 1106, y: 290, kind: 'crate' },
  ],
  'petronas-towers': [
    { id: 'pt-decoy-1', x: 264, y: 292, kind: 'flower' },
    { id: 'pt-decoy-2', x: 992, y: 290, kind: 'pebble' },
    { id: 'pt-decoy-3', x: 1368, y: 286, kind: 'flower' },
  ],
  'batu-caves': [
    { id: 'bc-decoy-1', x: 174, y: 294, kind: 'pebble' },
    { id: 'bc-decoy-2', x: 912, y: 296, kind: 'pigeon' },
    { id: 'bc-decoy-3', x: 1142, y: 294, kind: 'flower' },
  ],
  'merdeka-square': [
    { id: 'ms-decoy-1', x: 356, y: 296, kind: 'flower' },
    { id: 'ms-decoy-2', x: 676, y: 298, kind: 'pebble' },
    { id: 'ms-decoy-3', x: 1094, y: 296, kind: 'flower' },
  ],
};

/* ──────────────────────────────────────────────────────────────────────────
   GEORGE TOWN 1: ARMENIAN STREET MURALS — Bright morning sky, pastel
   shophouses with wooden shutters, ORIGINAL invented murals, wrought-iron
   cartoon sculptures, trishaw, bicycles, hawker stall
   ────────────────────────────────────────────────────────────────────────── */
const ArmenianStreetBackdrop: React.FC = () => {
  const shops = [
    { x: 0, w: 225, wall: '#cfe8df', shutter: '#2a7d6d', roof: '#b5563d' },
    { x: 225, w: 245, wall: '#f8d7c6', shutter: '#c24d3b', roof: '#8f4733' },
    { x: 470, w: 265, wall: '#f5e4aa', shutter: '#24687d', roof: '#b85a3a' },
    { x: 735, w: 240, wall: '#d8e4f2', shutter: '#a8473c', roof: '#7c4e43' },
    { x: 975, w: 255, wall: '#e8d7eb', shutter: '#2e7d62', roof: '#a3513a' },
    { x: 1230, w: 215, wall: '#fae1c3', shutter: '#246c8a', roof: '#8e4933' },
    { x: 1445, w: 155, wall: '#d2ebd9', shutter: '#b5523b', roof: '#9e4c36' },
  ];

  return (
    <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="asSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#65bce8" />
          <stop offset="100%" stopColor="#e8f7fd" />
        </linearGradient>
      </defs>
      {/* Bright morning sky */}
      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#asSky)" />
      <circle cx="1420" cy="64" r="30" fill="#fff09a" opacity="0.92" />
      {[
        { x: 220, y: 58, s: 1 }, { x: 640, y: 52, s: 0.85 }, { x: 1090, y: 66, s: 1.05 },
      ].map((c, i) => (
        <g key={`as-cl-${i}`} transform={`translate(${c.x},${c.y}) scale(${c.s})`}>
          <ellipse cx="0" cy="10" rx="50" ry="13" fill="#fff" opacity="0.92" />
          <circle cx="-16" cy="4" r="15" fill="#fff" opacity="0.92" />
          <circle cx="14" cy="2" r="18" fill="#fff" opacity="0.95" />
        </g>
      ))}

      {/* Pastel Heritage Shophouses */}
      {shops.map((sh, i) => (
        <g key={`as-sh-${i}`}>
          <rect x={sh.x} y={108 + (i % 2) * 8} width={sh.w} height="22" fill={sh.roof} stroke="#1d2433" strokeWidth="1.8" />
          <rect x={sh.x} y={128 + (i % 2) * 8} width={sh.w} height={158 - (i % 2) * 8} fill={sh.wall} stroke="#1d2433" strokeWidth="1.8" />
          <line x1={sh.x} y1="208" x2={sh.x + sh.w} y2="208" stroke="#fbf4e4" strokeWidth="5" />
          {/* Upper louvered wooden shutters */}
          {[0.25, 0.7].map((f, wi) => {
            const wx = sh.x + sh.w * f - 16;
            const wy = 148 + (i % 2) * 8;
            return (
              <g key={`as-w-${i}-${wi}`}>
                <rect x={wx} y={wy} width="32" height="42" rx="2" fill="#4f5661" stroke="#1d2433" strokeWidth="1.4" />
                <rect x={wx - 11} y={wy} width="11" height="42" fill={sh.shutter} stroke="#1d2433" strokeWidth="1.2" />
                <rect x={wx + 32} y={wy} width="11" height="42" fill={sh.shutter} stroke="#1d2433" strokeWidth="1.2" />
                {/* Iron grille balcony */}
                {i % 2 === 1 && wi === 1 && (
                  <rect x={wx - 14} y={wy + 34} width="60" height="12" fill="none" stroke="#1d2433" strokeWidth="1.6" />
                )}
              </g>
            );
          })}
          {/* Ground-floor arched doorway */}
          <rect x={sh.x + 24} y="220" width="46" height="66" rx="22" fill="#6b4b38" stroke="#fbf4e4" strokeWidth="3.5" />
        </g>
      ))}

      {/* Original Invented Street-Art Mural #1: Calico Cat riding a Giant Teh Tarik Cup */}
      <g transform="translate(566, 224)">
        <rect x="-12" y="-8" width="96" height="62" rx="4" fill="#fff7e2" opacity="0.55" />
        {/* Foam & cup */}
        <path d="M 16 26 H 56 L 50 52 H 22 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.8" />
        <ellipse cx="36" cy="25" rx="21" ry="6" fill="#d99a5b" stroke="#1d2433" strokeWidth="1.5" />
        <path d="M 54 32 Q 66 32 62 44 H 52" fill="none" stroke="#0f7c8c" strokeWidth="4" />
        {/* Cute calico cat peeking from cup */}
        <circle cx="36" cy="14" r="11" fill="#f7ebd5" stroke="#1d2433" strokeWidth="1.6" />
        <polygon points="27,7 29,-2 35,6" fill="#d97c3a" stroke="#1d2433" strokeWidth="1.2" />
        <polygon points="37,6 43,-2 45,7" fill="#3b3632" stroke="#1d2433" strokeWidth="1.2" />
        <circle cx="32" cy="13" r="1.5" fill="#1d2433" />
        <circle cx="40" cy="13" r="1.5" fill="#1d2433" />
        <path d="M 33 17 Q 36 20 39 17" fill="none" stroke="#1d2433" strokeWidth="1.3" />
      </g>

      {/* Original Invented Street-Art Mural #2: Playful Mouse Deer on a Paper Boat */}
      <g transform="translate(1070, 222)">
        <ellipse cx="34" cy="48" rx="34" ry="8" fill="#8fd3f4" opacity="0.7" />
        <polygon points="2,42 66,42 52,54 16,54" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.6" />
        <circle cx="34" cy="24" r="11" fill="#c78348" stroke="#1d2433" strokeWidth="1.6" />
        <ellipse cx="27" cy="12" rx="4" ry="7" fill="#c78348" stroke="#1d2433" strokeWidth="1.3" />
        <ellipse cx="41" cy="12" rx="4" ry="7" fill="#c78348" stroke="#1d2433" strokeWidth="1.3" />
        <circle cx="30" cy="23" r="1.5" fill="#1d2433" />
        <circle cx="38" cy="23" r="1.5" fill="#1d2433" />
        <rect x="24" y="34" width="20" height="9" rx="3" fill="#e2552d" stroke="#1d2433" strokeWidth="1.3" />
      </g>

      {/* Small Wrought-Iron Cartoon Wall Sculptures */}
      <g transform="translate(302, 228)" stroke="#1d2433" strokeWidth="1.8" fill="none" strokeLinecap="round">
        <circle cx="10" cy="6" r="6" />
        <path d="M 10 12 V 28 M 10 18 L 22 14 M 10 28 L 2 40 M 10 28 L 20 38" />
        <circle cx="28" cy="20" r="8" strokeDasharray="3 2" />
        <text x="16" y="52" textAnchor="middle" fill="#1d2433" fontSize="6.5" fontWeight="800" stroke="none">TOO FAST!</text>
      </g>
      <g transform="translate(888, 224)" stroke="#1d2433" strokeWidth="1.8" fill="none" strokeLinecap="round">
        <circle cx="16" cy="8" r="6" />
        <path d="M 16 14 V 30 M 6 20 H 26 M 16 30 L 8 42 M 16 30 L 24 42" />
        <rect x="25" y="14" width="10" height="10" rx="2" />
        <text x="20" y="54" textAnchor="middle" fill="#1d2433" fontSize="6.5" fontWeight="800" stroke="none">KOPI O!</text>
      </g>

      {/* Street lane */}
      <rect x="0" y="284" width={SCENE_WIDTH} height="116" fill="#d9cebd" stroke="#8f8370" strokeWidth="1.8" />
      <rect x="0" y="284" width={SCENE_WIDTH} height="10" fill="#bfb19c" />

      {/* Hawker Stall on left (Spiky Durian at 413, 289) */}
      <g transform="translate(335, 240)">
        <rect x="0" y="34" width="136" height="46" rx="3" fill="#8f5a32" stroke="#1d2433" strokeWidth="1.8" />
        <rect x="-8" y="28" width="152" height="8" rx="2" fill="#e6cfa4" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="-10" y="0" width="156" height="14" rx="2" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.6" />
        {[8, 40, 72, 104, 128].map((ax, i) => (
          <rect key={i} x={ax} y="1" width="14" height="12" fill="#fbf4e4" />
        ))}
        <rect x="36" y="42" width="64" height="18" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
        <text x="68" y="54" textAnchor="middle" fill="#1d2433" fontSize="9" fontWeight="900">DURIAN</text>
      </g>

      {/* Parked Touring Bicycle by mural (Vintage Bicycle Bell at 789, 279) */}
      <g transform="translate(730, 272)" stroke="#1d2433" strokeWidth="2.2" fill="none">
        <circle cx="16" cy="30" r="15" />
        <circle cx="72" cy="30" r="15" />
        <path d="M 16 30 L 38 14 L 62 14 L 72 30 M 38 14 L 44 30 H 16 M 62 14 L 58 2 H 68" stroke="#0f7c8c" strokeWidth="3" />
        <rect x="28" y="9" width="14" height="4" rx="2" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.2" />
        <rect x="64" y="4" width="16" height="12" rx="2" fill="#c7955b" stroke="#1d2433" strokeWidth="1.2" />
      </g>

      {/* Second Bicycle & Parked Penang Trishaw */}
      <g transform="translate(120, 274)">
        <circle cx="24" cy="28" r="14" fill="none" stroke="#1d2433" strokeWidth="2.8" />
        <circle cx="72" cy="28" r="14" fill="none" stroke="#1d2433" strokeWidth="2.8" />
        <path d="M 18 22 L 58 22 L 62 0 H 16 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="1.8" />
        <path d="M 12 0 Q 40 -26 66 0 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
      </g>
      <g transform="translate(1290, 276)" stroke="#1d2433" strokeWidth="2" fill="none">
        <circle cx="16" cy="26" r="13" />
        <circle cx="64" cy="26" r="13" />
        <path d="M 16 26 L 34 12 L 56 12 L 64 26 M 34 12 L 38 26 H 16" stroke="#c94b3b" strokeWidth="2.6" />
      </g>

      {/* Decorative festive bunting */}
      <path d="M 960 132 Q 1120 172 1280 128" fill="none" stroke="#1d2433" strokeWidth="1.5" />
      {/* Strolling visitors */}
      {[
        { x: 245, y: 312, s: '#0f7c8c' }, { x: 660, y: 316, s: '#e2552d' }, { x: 1030, y: 314, s: '#e8a317' },
      ].map((p, i) => (
        <g key={i} transform={`translate(${p.x},${p.y})`}>
          <line x1="-2" y1="8" x2="-3" y2="17" stroke="#1d2433" strokeWidth="2.2" />
          <line x1="2" y1="8" x2="3" y2="17" stroke="#1d2433" strokeWidth="2.2" />
          <rect x="-5" y="-5" width="10" height="13" rx="3" fill={p.s} stroke="#1d2433" strokeWidth="1.2" />
          <circle cx="0" cy="-10" r="4.6" fill="#f1c7a1" stroke="#1d2433" strokeWidth="1.1" />
        </g>
      ))}
    </svg>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
   GEORGE TOWN 2: KEK LOK SI TEMPLE — Calm afternoon light, multi-tiered
   pagoda, respectful statue under pavilion roof, red lanterns, gardens,
   turtle pond. NO objects placed on statue, altar, or worship items!
   ────────────────────────────────────────────────────────────────────────── */
const KekLokSiBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="klsSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7aa9d6" />
        <stop offset="65%" stopColor="#c7e0f0" />
        <stop offset="100%" stopColor="#f7ebd5" />
      </linearGradient>
    </defs>
    {/* Calm afternoon sky */}
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#klsSky)" />
    <circle cx="1360" cy="72" r="32" fill="#ffe7ad" opacity="0.82" />
    {/* Soft afternoon clouds */}
    <ellipse cx="320" cy="72" rx="64" ry="15" fill="#fff8eb" opacity="0.88" />
    <ellipse cx="1060" cy="64" rx="70" ry="16" fill="#fff8eb" opacity="0.88" />

    {/* Lush green Air Itam hillside layers */}
    <path d="M 0 220 Q 320 140 680 185 Q 1020 120 1320 165 Q 1480 155 1600 180 L 1600 400 L 0 400 Z" fill="#468c53" stroke="#254f2d" strokeWidth="1.6" />
    <path d="M 0 264 Q 400 220 820 242 Q 1240 212 1600 246 L 1600 400 L 0 400 Z" fill="#5aa15c" stroke="#254f2d" strokeWidth="1.6" />

    {/* Terraced temple roofs & stone balustrades */}
    <rect x="610" y="218" width="440" height="44" fill="#ebe0c7" stroke="#1d2433" strokeWidth="1.8" />
    <polygon points="592,218 830,192 1068,218" fill="#c94b34" stroke="#1d2433" strokeWidth="1.8" />
    <rect x="655" y="246" width="350" height="16" fill="#d9cbb0" stroke="#1d2433" strokeWidth="1.2" />

    {/* Multi-Tiered Pagoda of Ten Thousand Buddhas (Chinese base, Thai middle, Burmese golden crown) */}
    <g id="kls-pagoda" transform="translate(800, 210)">
      {/* Octagonal white base */}
      <rect x="-44" y="-32" width="88" height="32" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
      {[0, 1, 2, 3, 4].map((tier) => {
        const w = 78 - tier * 10;
        const y = -32 - tier * 24;
        return (
          <g key={`tier-${tier}`}>
            <rect x={-w / 2 + 6} y={y - 18} width={w - 12} height="18" fill={tier >= 3 ? '#f0c14b' : '#fbf4e4'} stroke="#1d2433" strokeWidth="1.5" />
            <polygon points={`${-w / 2 - 6},${y - 16} ${w / 2 + 6},${y - 16} ${w / 2 - 2},${y - 24} ${-w / 2 + 2},${y - 24}`} fill={tier >= 3 ? '#d99e26' : '#c94b34'} stroke="#1d2433" strokeWidth="1.4" />
          </g>
        );
      })}
      {/* Burmese golden spire crown */}
      <polygon points="-14,-152 0,-184 14,-152" fill="#e8a317" stroke="#1d2433" strokeWidth="1.4" />
      <line x1="0" y1="-184" x2="0" y2="-198" stroke="#1d2433" strokeWidth="1.8" />
    </g>

    {/* Respectful Statue under Ornate Octagonal Pavilion Roof (left-centre ridge — NO objects placed here!) */}
    <g id="kls-pavilion" transform="translate(1068, 178)">
      {/* Tall pavilion pillars */}
      <rect x="-46" y="-42" width="7" height="106" fill="#c94b34" stroke="#1d2433" strokeWidth="1.4" />
      <rect x="39" y="-42" width="7" height="106" fill="#c94b34" stroke="#1d2433" strokeWidth="1.4" />
      {/* Graceful triple-tiered pavilion roof */}
      <polygon points="-64,-38 0,-68 64,-38" fill="#d99a2b" stroke="#1d2433" strokeWidth="1.8" />
      <polygon points="-48,-58 0,-84 48,-58" fill="#b83b2a" stroke="#1d2433" strokeWidth="1.6" />
      <polygon points="-28,-76 0,-96 28,-76" fill="#d99a2b" stroke="#1d2433" strokeWidth="1.5" />
      {/* Serene bronze statue silhouette inside pavilion */}
      <path d="M -18 64 L -12 10 Q 0 -4 12 10 L 18 64 Z" fill="#c2a463" stroke="#1d2433" strokeWidth="1.5" />
      <circle cx="0" cy="-2" r="9" fill="#d4b872" stroke="#1d2433" strokeWidth="1.4" />
      <ellipse cx="0" cy="-12" rx="14" ry="3.5" fill="#e8c86f" opacity="0.7" />
    </g>

    {/* Decorative red courtyard lanterns strung across the terrace walkway */}
    <path d="M 140 162 Q 420 202 680 166" fill="none" stroke="#1d2433" strokeWidth="1.6" />
    {[220, 320, 420, 520, 610].map((lx, i) => (
      <g key={`kls-rl-${i}`} transform={`translate(${lx},${178 + (i === 2 ? 12 : 4)})`}>
        <ellipse cx="0" cy="10" rx="8" ry="10" fill="#c93a2b" stroke="#1d2433" strokeWidth="1.2" />
        <rect x="-4" y="-1" width="8" height="2.5" fill="#e8a317" />
        <rect x="-4" y="19" width="8" height="2.5" fill="#e8a317" />
      </g>
    ))}

    {/* Calm Courtyard Ground & Garden Terrace */}
    <rect x="0" y="264" width={SCENE_WIDTH} height="136" fill="#88b872" stroke="#254f2d" strokeWidth="1.6" />
    <path d="M 680 264 L 1160 264 L 1160 400 L 680 400 Z" fill="#d9cbb0" opacity="0.55" />

    {/* ── Foreground Turtle & Lotus Garden Pond (x=210..670) ── */}
    <g id="turtle-pond">
      <ellipse cx="445" cy="306" rx="228" ry="52" fill="#8d877a" stroke="#1d2433" strokeWidth="2" />
      <ellipse cx="445" cy="306" rx="212" ry="42" fill="#3a8585" stroke="#1d2433" strokeWidth="1.5" />
      {/* Smooth sunbathing stones inside pond */}
      <ellipse cx="380" cy="296" rx="26" ry="9" fill="#9c9688" stroke="#1d2433" strokeWidth="1.2" />
      <ellipse cx="485" cy="316" rx="22" ry="8" fill="#8e8778" stroke="#1d2433" strokeWidth="1.2" />
      {/* Floating green lily pads */}
      {[[318, 304, 18], [552, 298, 20], [608, 294, 19], [428, 326, 16]].map(([px, py, pr], i) => (
        <ellipse key={i} cx={px} cy={py} rx={pr} ry={pr * 0.42} fill="#469952" stroke="#1d2433" strokeWidth="1.1" />
      ))}
    </g>

    {/* Lush garden trees on left and right terrace (Jade Garden Lantern hangs at 1273, 197) */}
    <g transform="translate(128, 286)">
      <rect x="-10" y="-76" width="20" height="96" fill="#634329" stroke="#1d2433" strokeWidth="1.6" />
      <ellipse cx="0" cy="-94" rx="64" ry="38" fill="#2f7d41" stroke="#1d2433" strokeWidth="1.6" />
    </g>
    <g transform="translate(1310, 278)">
      <rect x="-12" y="-108" width="24" height="128" fill="#634329" stroke="#1d2433" strokeWidth="1.8" />
      <path d="M -6 -88 Q -38 -96 -62 -86" stroke="#634329" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="-26" cy="-118" rx="82" ry="44" fill="#317c3e" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="26" cy="-126" rx="52" ry="30" fill="#4fa35a" />
    </g>
    <g transform="translate(1485, 292)">
      <rect x="-10" y="-68" width="20" height="84" fill="#634329" stroke="#1d2433" strokeWidth="1.6" />
      <ellipse cx="0" cy="-84" rx="58" ry="34" fill="#2d7a40" stroke="#1d2433" strokeWidth="1.6" />
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   GEORGE TOWN 3: PENANG HILL — Misty cool sky, red funicular train on
   steep track, rainforest trees, colonial bungalow, viewpoint looking down
   on George Town & the sea, dusky leaf monkeys in the trees
   ────────────────────────────────────────────────────────────────────────── */
const PenangHillBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="phSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9ab9d1" />
        <stop offset="60%" stopColor="#cfe2ed" />
        <stop offset="100%" stopColor="#eef5f7" />
      </linearGradient>
    </defs>
    {/* Misty, cool highland sky */}
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#phSky)" />
    {/* Soft drifting mist ribbons */}
    <ellipse cx="380" cy="118" rx="190" ry="24" fill="#ffffff" opacity="0.48" />
    <ellipse cx="1180" cy="146" rx="260" ry="28" fill="#ffffff" opacity="0.5" />

    {/* Far panoramic view down over the sea channel & George Town rooftops (right half) */}
    <rect x="860" y="182" width="740" height="90" fill="#7aaec7" opacity="0.72" />
    {/* Distant Penang Bridge silhouette */}
    <line x1="940" y1="204" x2="1590" y2="204" stroke="#e6eef2" strokeWidth="3.5" />
    <line x1="1290" y1="184" x2="1290" y2="208" stroke="#e6eef2" strokeWidth="3" />
    <line x1="1335" y1="184" x2="1335" y2="208" stroke="#e6eef2" strokeWidth="3" />
    {/* Tiny distant George Town rooftops below the hill */}
    {Array.from({ length: 16 }).map((_, i) => (
      <rect
        key={`ph-city-${i}`}
        x={960 + i * 38}
        y={224 - (i % 3) * 8}
        width="28"
        height={24 + (i % 3) * 8}
        fill={i % 2 === 0 ? '#e3c8ab' : '#cbd9e3'}
        stroke="#4f6473"
        strokeWidth="0.8"
      />
    ))}

    {/* Steep misty emerald rainforest slope (left & centre) */}
    <path d="M 0 112 Q 260 120 560 164 Q 780 198 1020 264 L 0 400 Z" fill="#326b46" stroke="#1e422b" strokeWidth="1.6" />
    <path d="M 0 198 Q 340 202 740 250 Q 1080 278 1600 262 L 1600 400 L 0 400 Z" fill="#468755" stroke="#1e422b" strokeWidth="1.6" />

    {/* Historic White Colonial Hillside Bungalow */}
    <g transform="translate(515, 114)">
      <polygon points="-14,22 60,-8 134,22" fill="#9c4232" stroke="#1d2433" strokeWidth="1.8" />
      <rect x="0" y="22" width="120" height="58" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.8" />
      {[16, 48, 80].map((wx, i) => (
        <rect key={i} x={wx} y="36" width="20" height="24" fill="#38665e" stroke="#1d2433" strokeWidth="1.2" />
      ))}
      <rect x="0" y="58" width="120" height="5" fill="#d9cbb0" />
    </g>

    {/* ── Bright Red Penang Hill Funicular Train on Steep Diagonal Track ── */}
    <g id="funicular-track">
      <line x1="650" y1="158" x2="965" y2="338" stroke="#474c54" strokeWidth="18" />
      <line x1="650" y1="158" x2="965" y2="338" stroke="#858c96" strokeWidth="10" strokeDasharray="8 10" />
      {/* Sleek bright-red funicular railway carriage */}
      <g transform="translate(795, 226) rotate(29.5)">
        <rect x="-52" y="-26" width="104" height="38" rx="7" fill="#cf352a" stroke="#1d2433" strokeWidth="2.2" />
        <rect x="-52" y="-2" width="104" height="5" fill="#fbf4e4" />
        <rect x="-40" y="-19" width="20" height="14" rx="2" fill="#cdebf7" stroke="#1d2433" strokeWidth="1.2" />
        <rect x="-14" y="-19" width="24" height="14" rx="2" fill="#cdebf7" stroke="#1d2433" strokeWidth="1.2" />
        <rect x="16" y="-19" width="24" height="14" rx="2" fill="#cdebf7" stroke="#1d2433" strokeWidth="1.2" />
        <circle cx="-32" cy="14" r="5" fill="#2d343d" />
        <circle cx="32" cy="14" r="5" fill="#2d343d" />
      </g>
    </g>

    {/* Boarding platform stone ledge beside track */}
    <rect x="752" y="274" width="144" height="14" rx="2" fill="#cfc3ab" stroke="#1d2433" strokeWidth="1.5" />

    {/* Tall Rainforest Trees on left (Dusky Leaf Monkey hides in branches near 434, 158) */}
    {[
      { x: 118, y: 292, r: 66 }, { x: 265, y: 284, r: 58 }, { x: 424, y: 268, r: 68 },
    ].map((t, i) => (
      <g key={`ph-tr-${i}`}>
        <rect x={t.x - 12} y={t.y - 118} width="24" height="136" fill="#593e27" stroke="#1d2433" strokeWidth="1.8" />
        <ellipse cx={t.x} cy={t.y - 128} rx={t.r} ry={t.r * 0.62} fill={i === 1 ? '#296e3b' : '#358046'} stroke="#1d2433" strokeWidth="1.8" />
        <ellipse cx={t.x - 20} cy={t.y - 118} rx={t.r * 0.5} ry={t.r * 0.34} fill="#50a35d" opacity="0.65" />
      </g>
    ))}
    {/* Ambient cute dusky leaf monkey sitting high on far-left canopy */}
    <g transform="translate(248, 148)">
      <ellipse cx="0" cy="4" rx="8" ry="10" fill="#464b52" stroke="#1d2433" strokeWidth="1.2" />
      <circle cx="0" cy="-6" r="6" fill="#3a3f45" stroke="#1d2433" strokeWidth="1.2" />
      <circle cx="-2.2" cy="-6.5" r="2" fill="#f5f5f5" />
      <circle cx="2.2" cy="-6.5" r="2" fill="#f5f5f5" />
      <circle cx="-2.2" cy="-6.5" r="0.8" fill="#1d2433" />
      <circle cx="2.2" cy="-6.5" r="0.8" fill="#1d2433" />
    </g>

    {/* Wooden Viewpoint Deck & Balustrade Railing on Right (Viewpoint Binoculars at 1262, 245) */}
    <g id="ph-viewpoint">
      <rect x="1080" y="252" width="520" height="148" fill="#9c7246" stroke="#1d2433" strokeWidth="1.8" />
      <rect x="1080" y="242" width="520" height="12" fill="#bfa073" stroke="#1d2433" strokeWidth="1.6" />
      {Array.from({ length: 13 }).map((_, i) => (
        <rect key={`ph-rail-${i}`} x={1098 + i * 40} y="254" width="8" height="38" fill="#7d5934" stroke="#1d2433" strokeWidth="1.1" />
      ))}
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUALA LUMPUR 1: PETRONAS TWIN TOWERS — Evening sky with towers lit up,
   skybridge centrepiece, KLCC Park with lake & fountain, city skyline
   ────────────────────────────────────────────────────────────────────────── */
const PetronasTowersBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="ptSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#141e38" />
        <stop offset="55%" stopColor="#263861" />
        <stop offset="100%" stopColor="#524e7a" />
      </linearGradient>
      <linearGradient id="ptSteel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#9ec2d9" />
        <stop offset="50%" stopColor="#f2f9ff" />
        <stop offset="100%" stopColor="#7fa1ba" />
      </linearGradient>
    </defs>
    {/* Deep evening twilight sky */}
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#ptSky)" />
    {/* Stars & crescent moon */}
    <circle cx="144" cy="58" r="18" fill="#fff0b3" />
    <circle cx="152" cy="52" r="16" fill="#182341" />
    {[
      [290, 44], [480, 34], [640, 56], [960, 42], [1160, 38], [1340, 62], [1500, 46],
    ].map(([sx, sy], i) => (
      <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 1.8 : 1.3} fill="#fff3c4" opacity="0.85" />
    ))}

    {/* Surrounding illuminated KL skyline buildings */}
    {[
      [180, 148, 86, 118], [280, 120, 74, 146], [390, 166, 98, 100],
      [512, 134, 84, 132], [1006, 128, 92, 138], [1120, 152, 78, 114],
      [1230, 116, 96, 150], [1354, 160, 82, 106], [1460, 140, 96, 126],
    ].map(([bx, by, bw, bh], i) => (
      <g key={`pt-bldg-${i}`}>
        <rect x={bx} y={by} width={bw} height={bh} fill={i % 2 === 0 ? '#2b3959' : '#354366'} stroke="#1d2433" strokeWidth="1.4" />
        {[0.2, 0.45, 0.7].map((fx, wi) =>
          [0.2, 0.45, 0.7].map((fy, hi) => (
            <rect key={`${wi}-${hi}`} x={bx + bw * fx} y={by + bh * fy} width="9" height="8" fill="#ffe28a" opacity={0.45 + ((i + wi + hi) % 3) * 0.2} />
          ))
        )}
      </g>
    ))}

    {/* ── CENTREPIECE: Lit-Up Petronas Twin Towers & Skybridge ── */}
    <g id="petronas-centrepiece">
      {/* Subtle light aura behind towers */}
      <ellipse cx="800" cy="140" rx="142" ry="130" fill="#bce6ff" opacity="0.14" />
      {[732, 868].map((tx, idx) => (
        <g key={`pt-t-${idx}`}>
          {/* Pinnacles */}
          <line x1={tx} y1="16" x2={tx} y2="48" stroke="#f2f9ff" strokeWidth="3.5" />
          {/* Tapered glowing tiers */}
          <polygon points={`${tx - 10},48 ${tx + 10},48 ${tx + 16},74 ${tx - 16},74`} fill="url(#ptSteel)" stroke="#1d2433" strokeWidth="1.5" />
          <rect x={tx - 22} y="74" width="44" height="36" fill="url(#ptSteel)" stroke="#1d2433" strokeWidth="1.5" />
          <rect x={tx - 30} y="110" width="60" height="44" fill="url(#ptSteel)" stroke="#1d2433" strokeWidth="1.6" />
          <rect x={tx - 34} y="154" width="68" height="112" fill="url(#ptSteel)" stroke="#1d2433" strokeWidth="1.8" />
          {/* Horizontal lit glass bands */}
          {[122, 138, 166, 182, 198, 214, 230, 246].map((ly, i) => (
            <line key={i} x1={tx - 28} y1={ly} x2={tx + 28} y2={ly} stroke="#fff3c4" strokeWidth="2.4" opacity="0.82" />
          ))}
        </g>
      ))}
      {/* Iconic double-decker Skybridge */}
      <rect x="766" y="158" width="68" height="12" rx="2" fill="#e6f4ff" stroke="#1d2433" strokeWidth="1.6" />
      <line x1="774" y1="170" x2="800" y2="196" stroke="#c8e1f5" strokeWidth="2.6" />
      <line x1="826" y1="170" x2="800" y2="196" stroke="#c8e1f5" strokeWidth="2.6" />
    </g>

    {/* Lush Evening KLCC Park */}
    <rect x="0" y="264" width={SCENE_WIDTH} height="136" fill="#214d3d" stroke="#112b22" strokeWidth="1.6" />
    {/* Symphony Lake in front of the Twin Towers */}
    <ellipse cx="800" cy="304" rx="295" ry="38" fill="#1e4970" stroke="#7fb9e0" strokeWidth="1.5" />
    {/* Shimmering tower reflections in lake */}
    <rect x="720" y="276" width="22" height="52" fill="#ffe6a3" opacity="0.22" />
    <rect x="858" y="276" width="22" height="52" fill="#ffe6a3" opacity="0.22" />
    {/* Illuminated dancing fountain arcs */}
    <path d="M 800 302 Q 770 256 742 302 M 800 302 Q 830 256 858 302 M 800 302 Q 800 236 800 302" fill="none" stroke="#9be4ff" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />

    {/* Curved park walkway */}
    <path d="M 0 330 Q 420 356 800 350 Q 1180 342 1600 326 L 1600 368 Q 1180 384 800 384 Q 420 386 0 368 Z" fill="#9c927d" opacity="0.45" />

    {/* Park rain trees & lamp posts */}
    {[140, 320, 420, 1180, 1280, 1460].map((tx, i) => (
      <g key={`pt-tr-${i}`} transform={`translate(${tx}, 288)`}>
        <rect x="-8" y="-68" width="16" height="78" fill="#3a2c22" stroke="#1d2433" strokeWidth="1.3" />
        <ellipse cx="0" cy="-80" rx="52" ry="30" fill={i % 2 === 0 ? '#1f6142' : '#29754f'} stroke="#112b22" strokeWidth="1.4" />
      </g>
    ))}
    {/* Right lamp post */}
    <g transform="translate(1224, 272)">
      <line x1="0" y1="0" x2="0" y2="-66" stroke="#1d2433" strokeWidth="4" />
      <circle cx="0" cy="-68" r="7" fill="#ffe699" />
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   KUALA LUMPUR 2: BATU CAVES — Bright daytime sky, tall limestone hill
   with cave entrance, respectful giant golden statue at foot, long
   rainbow staircase, pigeons and macaques.
   NO hidden objects placed on statue, altar, or worship items!
   ────────────────────────────────────────────────────────────────────────── */
const BatuCavesBackdrop: React.FC = () => {
  const rainbowColors = ['#e0463d', '#eb842e', '#f2cf43', '#49a85a', '#2c8ac4', '#7e55b5'];
  return (
    <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="bcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#58b0e3" />
          <stop offset="100%" stopColor="#daf0fc" />
        </linearGradient>
      </defs>
      {/* Bright daytime sky */}
      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#bcSky)" />
      <circle cx="1360" cy="68" r="32" fill="#ffe073" />
      <ellipse cx="290" cy="64" rx="56" ry="15" fill="#fff" opacity="0.92" />
      <ellipse cx="1080" cy="58" rx="68" ry="16" fill="#fff" opacity="0.92" />

      {/* Dramatic Tall Limestone Hill */}
      <path
        d="M 110 286 L 195 162 L 290 124 L 420 82 L 590 54 L 780 38 L 980 62 L 1140 108 L 1270 184 L 1380 286 Z"
        fill="#7f827c"
        stroke="#2f332e"
        strokeWidth="2.2"
      />
      {/* Highlighted limestone rock facets */}
      <path d="M 420 82 L 590 54 L 680 122 L 520 154 Z" fill="#9c9e96" opacity="0.65" />
      <path d="M 780 38 L 980 62 L 940 148 L 790 132 Z" fill="#6b6e68" opacity="0.65" />
      {/* Jungle greenery crowning limestone cliffs */}
      <ellipse cx="340" cy="116" rx="76" ry="28" fill="#3a8549" />
      <ellipse cx="585" cy="56" rx="92" ry="24" fill="#2f753e" />
      <ellipse cx="930" cy="66" rx="88" ry="24" fill="#3a8549" />
      <ellipse cx="1165" cy="134" rx="74" ry="30" fill="#2f753e" />

      {/* Soaring Arched Cave Entrance at top of staircase */}
      <path d="M 762 156 L 762 108 A 58 58 0 0 1 878 108 L 878 156 Z" fill="#1e2124" stroke="#2f332e" strokeWidth="2.2" />

      {/* Long Vivid Rainbow-Coloured 272-Step Staircase */}
      <g id="rainbow-stairs">
        {rainbowColors.map((col, i) => {
          const bandWidth = 104 / rainbowColors.length;
          return (
            <polygon
              key={col}
              points={`${768 + i * bandWidth},156 ${768 + (i + 1) * bandWidth},156 ${824 + (i + 1) * bandWidth * 1.45 - 64},286 ${824 + i * bandWidth * 1.45 - 64},286`}
              fill={col}
              stroke="#1d2433"
              strokeWidth="0.9"
            />
          );
        })}
        {/* Horizontal step risers */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={`step-${i}`}
            x1={766 - i * 0.6}
            y1={164 + i * 10}
            x2={872 + i * 2.8}
            y2={164 + i * 10}
            stroke="#1d2433"
            strokeWidth="0.8"
            opacity="0.45"
          />
        ))}
      </g>

      {/* Respectful Giant Golden Guardian Statue at the foot (left side — NO objects placed here!) */}
      <g id="batu-golden-statue" transform="translate(612, 286)">
        {/* Pedestal */}
        <rect x="-34" y="-34" width="68" height="34" fill="#d4b55d" stroke="#1d2433" strokeWidth="1.8" />
        {/* Standing graceful golden silhouette */}
        <path d="M -18 -34 L -15 -118 Q 0 -130 15 -118 L 18 -34 Z" fill="#e8b82e" stroke="#1d2433" strokeWidth="1.8" />
        <circle cx="0" cy="-136" r="13" fill="#f0c84b" stroke="#1d2433" strokeWidth="1.6" />
        <polygon points="-8,-146 0,-174 8,-146" fill="#d99e1c" stroke="#1d2433" strokeWidth="1.4" />
        {/* Raised ceremonial staff */}
        <line x1="22" y1="-34" x2="22" y2="-168" stroke="#c98e14" strokeWidth="4" />
        <polygon points="16,-166 22,-188 28,-166" fill="#e8b82e" stroke="#1d2433" strokeWidth="1.2" />
      </g>

      {/* Open Courtyard Plaza */}
      <rect x="0" y="286" width={SCENE_WIDTH} height="114" fill="#ded5c3" stroke="#857d6c" strokeWidth="1.8" />

      {/* Outer Park Bench & Shrubs on Far Left (Dropped Mango Snack at 295, 289) */}
      <g transform="translate(244, 274)">
        <rect x="0" y="10" width="64" height="8" rx="2" fill="#7d5533" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="6" y="18" width="6" height="14" fill="#3a3d42" />
        <rect x="52" y="18" width="6" height="14" fill="#3a3d42" />
      </g>
      <g transform="translate(106, 290)">
        <rect x="-10" y="-68" width="20" height="82" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.5" />
        <ellipse cx="0" cy="-84" rx="58" ry="34" fill="#317c3e" stroke="#1d2433" strokeWidth="1.6" />
      </g>

      {/* Lush Rainforest Trees on Far Right (Cheeky Macaque sits on branch at 1262, 177) */}
      <g transform="translate(1310, 290)">
        <rect x="-14" y="-128" width="28" height="146" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.8" />
        <path d="M -8 -98 Q -42 -106 -68 -96" stroke="#5e3e24" strokeWidth="8" fill="none" strokeLinecap="round" />
        <ellipse cx="-24" cy="-136" rx="84" ry="44" fill="#2f7d41" stroke="#1d2433" strokeWidth="1.8" />
        <ellipse cx="32" cy="-144" rx="56" ry="32" fill="#4aa65a" />
      </g>
      <g transform="translate(1498, 292)">
        <rect x="-12" y="-76" width="24" height="92" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.6" />
        <ellipse cx="0" cy="-94" rx="64" ry="36" fill="#358546" stroke="#1d2433" strokeWidth="1.6" />
      </g>

      {/* Ambient Courtyard Pigeons */}
      {[[472, 314], [502, 322], [936, 308], [1024, 324]].map(([px, py], i) => (
        <g key={`bc-pg-${i}`} transform={`translate(${px},${py})`}>
          <ellipse cx="0" cy="0" rx="6.5" ry="4" fill="#8f98a0" stroke="#1d2433" strokeWidth="1" />
          <circle cx="5" cy="-3" r="3" fill="#7d8790" stroke="#1d2433" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
   KUALA LUMPUR 3: MERDEKA SQUARE — Late-afternoon sky, wide green field,
   very tall flagpole with Jalur Gemilang, Sultan Abdul Samad Building with
   copper domes & clock tower, and heritage fountain
   ────────────────────────────────────────────────────────────────────────── */
const MerdekaSquareBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="msSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6c92c9" />
        <stop offset="50%" stopColor="#e8a77b" />
        <stop offset="100%" stopColor="#fce2b5" />
      </linearGradient>
    </defs>
    {/* Late-afternoon golden sky */}
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#msSky)" />
    <circle cx="235" cy="96" r="34" fill="#ffe085" opacity="0.9" />
    <ellipse cx="860" cy="64" rx="84" ry="15" fill="#fff0dc" opacity="0.82" />
    <ellipse cx="1320" cy="84" rx="68" ry="14" fill="#ffe4c7" opacity="0.8" />

    {/* ── Grand Sultan Abdul Samad Building (1897) ── */}
    <g id="sultan-abdul-samad">
      {/* Main red-brick & cream Moorish facade */}
      <rect x="460" y="196" width="690" height="80" fill="#b84c35" stroke="#1d2433" strokeWidth="2" />
      {/* Cream horizontal stripes */}
      {[210, 228, 246].map((sy, i) => (
        <rect key={i} x="460" y={sy} width="690" height="6" fill="#fbf4e4" opacity="0.88" />
      ))}
      {/* Horseshoe arches along the entire frontage */}
      {Array.from({ length: 14 }).map((_, i) => (
        <path
          key={`ms-arch-${i}`}
          d={`M ${482 + i * 48} 276 L ${482 + i * 48} 248 A 14 14 0 0 1 ${510 + i * 48} 248 L ${510 + i * 48} 276 Z`}
          fill="#4f281f"
          stroke="#fbf4e4"
          strokeWidth="2.5"
        />
      ))}

      {/* Central 41-metre Clock Tower with gleaming copper dome */}
      <rect x="772" y="114" width="66" height="162" fill="#b84c35" stroke="#1d2433" strokeWidth="2" />
      <rect x="772" y="148" width="66" height="6" fill="#fbf4e4" />
      <rect x="772" y="188" width="66" height="6" fill="#fbf4e4" />
      <circle cx="805" cy="134" r="14" fill="#fffdf7" stroke="#1d2433" strokeWidth="1.8" />
      <line x1="805" y1="134" x2="805" y2="124" stroke="#1d2433" strokeWidth="2" />
      <line x1="805" y1="134" x2="813" y2="136" stroke="#1d2433" strokeWidth="2" />
      {/* Gleaming burnished copper onion domes */}
      {[532, 805, 1078].map((dx, i) => {
        const dy = i === 1 ? 114 : 186;
        const dr = i === 1 ? 26 : 24;
        return (
          <g key={`ms-dome-${i}`}>
            {i !== 1 && <rect x={dx - 24} y={dy} width="48" height="14" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.4" />}
            <path d={`M ${dx - dr} ${dy} Q ${dx - dr - 6} ${dy - dr} ${dx} ${dy - dr - 16} Q ${dx + dr + 6} ${dy - dr} ${dx + dr} ${dy} Z`} fill="#c2693a" stroke="#1d2433" strokeWidth="1.8" />
            <ellipse cx={dx - 8} cy={dy - 14} rx="5" ry="11" fill="#e89a68" opacity="0.55" />
            <line x1={dx} y1={dy - dr - 16} x2={dx} y2={dy - dr - 30} stroke="#1d2433" strokeWidth="2.2" />
          </g>
        );
      })}
    </g>

    {/* Lush framing rain trees */}
    {[130, 1460].map((tx, i) => (
      <g key={`ms-tr-${i}`} transform={`translate(${tx}, 280)`}>
        <rect x="-12" y="-76" width="24" height="90" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.6" />
        <ellipse cx="0" cy="-94" rx="68" ry="38" fill="#2f753e" stroke="#1d2433" strokeWidth="1.6" />
      </g>
    ))}

    {/* ── Wide Emerald Green Field (Padang) ── */}
    <rect x="0" y="276" width={SCENE_WIDTH} height="124" fill="#4aa14f" stroke="#265e2b" strokeWidth="1.8" />
    {/* Subtle mowed cricket-field stripes */}
    {[296, 336, 376].map((gy, i) => (
      <rect key={i} x="0" y={gy} width={SCENE_WIDTH} height="18" fill="#5cb35e" opacity="0.38" />
    ))}

    {/* ── Very Tall 95-Metre Flagpole with Jalur Gemilang Malaysian Flag ── */}
    <g transform="translate(318, 286)">
      <ellipse cx="0" cy="4" rx="22" ry="6" fill="#265e2b" opacity="0.4" />
      <rect x="-5" y="-232" width="10" height="234" fill="#e6edf2" stroke="#1d2433" strokeWidth="1.6" />
      <circle cx="0" cy="-234" r="6" fill="#e8a317" stroke="#1d2433" strokeWidth="1.4" />
      {/* Waving Jalur Gemilang */}
      <g transform="translate(5, -226)">
        <rect x="0" y="0" width="76" height="44" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.5" />
        {[0, 1, 2, 3].map((s) => (
          <rect key={s} x="0" y={s * 12} width="76" height="6" fill="#c9312a" />
        ))}
        <rect x="0" y="0" width="34" height="24" fill="#1e3c78" />
        <circle cx="14" cy="12" r="7" fill="#f5c636" />
        <circle cx="16.5" cy="12" r="6" fill="#1e3c78" />
        <circle cx="24" cy="12" r="3" fill="#f5c636" />
      </g>
    </g>

    {/* Heritage Fountain on Right Plaza Edge (Brass Pocket Watch at 1273, 279) */}
    <g transform="translate(1284, 288)">
      <ellipse cx="0" cy="10" rx="46" ry="12" fill="#e8e2d5" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="0" cy="6" rx="36" ry="8" fill="#77bed4" stroke="#1d2433" strokeWidth="1.2" />
      <rect x="-9" y="-24" width="18" height="30" rx="3" fill="#f5f0e5" stroke="#1d2433" strokeWidth="1.4" />
      <ellipse cx="0" cy="-22" rx="18" ry="5" fill="#fffdf7" stroke="#1d2433" strokeWidth="1.3" />
      <path d="M 0 -28 Q -16 -26 -20 4 M 0 -28 Q 16 -26 20 4" fill="none" stroke="#d4f4ff" strokeWidth="2" />
    </g>
  </svg>
);

export const ExtraSceneBackdrop: React.FC<{ sceneKey: ExtraSceneKey }> = ({ sceneKey }) => {
  switch (sceneKey) {
    case 'armenian-street':
      return <ArmenianStreetBackdrop />;
    case 'kek-lok-si':
      return <KekLokSiBackdrop />;
    case 'penang-hill':
      return <PenangHillBackdrop />;
    case 'petronas-towers':
      return <PetronasTowersBackdrop />;
    case 'batu-caves':
      return <BatuCavesBackdrop />;
    case 'merdeka-square':
      return <MerdekaSquareBackdrop />;
  }
};

export const ExtraSceneForeground: React.FC<{ sceneKey: ExtraSceneKey }> = ({ sceneKey }) => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="pointer-events-none absolute inset-0 w-full h-full z-20" preserveAspectRatio="none" aria-hidden="true">
    {sceneKey === 'armenian-street' && (
      <path d="M 402 300 L 407 288 L 414 296 L 420 288 L 425 300" fill="none" stroke="#7d5533" strokeWidth="2" opacity="0.6" />
    )}
    {sceneKey === 'kek-lok-si' && (
      <path d="M 366 296 Q 382 290 396 298" fill="none" stroke="#2f7d41" strokeWidth="2.4" opacity="0.72" />
    )}
    {sceneKey === 'penang-hill' && (
      <ellipse cx="436" cy="170" rx="22" ry="7" fill="#296e3b" opacity="0.58" />
    )}
    {sceneKey === 'petronas-towers' && (
      <path d="M 708 296 Q 726 292 744 296" fill="none" stroke="#8ad3f5" strokeWidth="1.8" opacity="0.65" />
    )}
    {sceneKey === 'batu-caves' && (
      <ellipse cx="1264" cy="190" rx="18" ry="6" fill="#2f7d41" opacity="0.55" />
    )}
    {sceneKey === 'merdeka-square' && (
      <path d="M 796 302 L 802 291 L 809 300 L 816 292 L 823 302" fill="none" stroke="#2c6e32" strokeWidth="2.2" opacity="0.7" />
    )}
  </svg>
);

export const ExtraSouvenirIllustration: React.FC<{
  sceneKey: ExtraSceneKey;
  attractionName: string;
}> = ({ sceneKey, attractionName }) => {
  switch (sceneKey) {
    case 'armenian-street':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8fd3f4" />
          <rect x="0" y="34" width="60" height="62" fill="#cfe8df" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="60" y="38" width="62" height="58" fill="#f8d7c6" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="122" y="34" width="60" height="62" fill="#f5e4aa" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="182" y="40" width="58" height="56" fill="#d8e4f2" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="0" y="96" width="240" height="24" fill="#d9cebd" />
          <circle cx="92" cy="76" r="10" fill="#f7ebd5" stroke="#1d2433" strokeWidth="1.4" />
          <circle cx="152" cy="96" r="8" fill="none" stroke="#0f7c8c" strokeWidth="2.2" />
          <circle cx="176" cy="96" r="8" fill="none" stroke="#0f7c8c" strokeWidth="2.2" />
        </svg>
      );
    case 'kek-lok-si':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#b7d8eb" />
          <path d="M 0 74 Q 120 42 240 72 L 240 120 L 0 120 Z" fill="#4f9959" />
          <rect x="92" y="48" width="46" height="44" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.5" />
          <polygon points="84,48 115,34 146,48" fill="#c94b34" stroke="#1d2433" strokeWidth="1.4" />
          <polygon points="94,34 115,16 136,34" fill="#e8a317" stroke="#1d2433" strokeWidth="1.4" />
          <ellipse cx="64" cy="100" rx="44" ry="11" fill="#3a8585" stroke="#1d2433" strokeWidth="1.2" />
        </svg>
      );
    case 'penang-hill':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#bdd6e6" />
          <rect x="130" y="62" width="110" height="36" fill="#7aaec7" />
          <path d="M 0 42 Q 110 56 240 96 L 240 120 L 0 120 Z" fill="#3b7d4d" />
          <line x1="60" y1="54" x2="184" y2="108" stroke="#474c54" strokeWidth="6" />
          <rect x="96" y="66" width="42" height="18" rx="4" fill="#cf352a" stroke="#1d2433" strokeWidth="1.5" transform="rotate(24 117 75)" />
        </svg>
      );
    case 'petronas-towers':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#1e2d52" />
          <rect x="88" y="28" width="22" height="68" fill="#dceefa" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="130" y="28" width="22" height="68" fill="#dceefa" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="110" y="54" width="20" height="5" fill="#fff" />
          <line x1="99" y1="12" x2="99" y2="28" stroke="#fff" strokeWidth="2" />
          <line x1="141" y1="12" x2="141" y2="28" stroke="#fff" strokeWidth="2" />
          <rect x="0" y="96" width="240" height="24" fill="#214d3d" />
          <ellipse cx="120" cy="106" rx="56" ry="9" fill="#1e4970" />
        </svg>
      );
    case 'batu-caves':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#7ac4ec" />
          <path d="M 10 98 L 62 34 L 128 18 L 194 40 L 230 98 Z" fill="#7f827c" stroke="#2f332e" strokeWidth="1.6" />
          <path d="M 106 58 A 18 18 0 0 1 142 58 Z" fill="#1e2124" />
          <rect x="108" y="58" width="32" height="40" fill="#e8b82e" />
          <rect x="108" y="58" width="5" height="40" fill="#e0463d" />
          <rect x="119" y="58" width="5" height="40" fill="#49a85a" />
          <rect x="130" y="58" width="5" height="40" fill="#2c8ac4" />
          <rect x="74" y="50" width="12" height="48" fill="#e8b82e" stroke="#1d2433" strokeWidth="1.3" />
          <rect x="0" y="98" width="240" height="22" fill="#ded5c3" />
        </svg>
      );
    case 'merdeka-square':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <defs>
            <linearGradient id="exMsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6c92c9" />
              <stop offset="100%" stopColor="#f5c68a" />
            </linearGradient>
          </defs>
          <rect width="240" height="120" fill="url(#exMsSky)" />
          <rect x="64" y="64" width="142" height="32" fill="#b84c35" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="122" y="38" width="24" height="58" fill="#b84c35" stroke="#1d2433" strokeWidth="1.4" />
          <path d="M 122 38 Q 134 18 146 38 Z" fill="#c2693a" stroke="#1d2433" strokeWidth="1.2" />
          <line x1="38" y1="16" x2="38" y2="96" stroke="#fff" strokeWidth="3" />
          <rect x="39" y="18" width="26" height="14" fill="#c9312a" />
          <rect x="39" y="18" width="12" height="8" fill="#1e3c78" />
          <rect x="0" y="96" width="240" height="24" fill="#4aa14f" />
        </svg>
      );
  }
};

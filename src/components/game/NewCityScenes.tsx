import React from 'react';
import { SCENE_HEIGHT, SCENE_WIDTH } from './HiddenObjectScene';
import type { SceneDecoySpot } from './MelakaScenes';

export type NewCitySceneKey =
  | 'langkawi-sky-bridge'
  | 'pantai-cenang'
  | 'kilim-geoforest'
  | 'ipoh-old-town'
  | 'kellies-castle'
  | 'kek-lok-tong'
  | 'tea-plantation'
  | 'mossy-forest'
  | 'strawberry-farm';

export function resolveNewCitySceneKey(attractionName: string): NewCitySceneKey | null {
  const lower = attractionName.toLowerCase();
  if (lower.includes('sky bridge')) return 'langkawi-sky-bridge';
  if (lower.includes('pantai cenang') || lower.includes('cenang')) return 'pantai-cenang';
  if (lower.includes('kilim') || lower.includes('geoforest')) return 'kilim-geoforest';
  if (lower.includes('concubine') || lower.includes('ipoh old town')) return 'ipoh-old-town';
  if (lower.includes('kellie')) return 'kellies-castle';
  if (lower.includes('kek lok tong')) return 'kek-lok-tong';
  if (lower.includes('tea plantation') || lower.includes('tea valley')) return 'tea-plantation';
  if (lower.includes('mossy forest')) return 'mossy-forest';
  if (lower.includes('strawberry')) return 'strawberry-farm';
  return null;
}

export function resolveDestinationCardSceneKey(destinationName: string): NewCitySceneKey | null {
  const lower = destinationName.toLowerCase();
  if (lower.includes('langkawi')) return 'langkawi-sky-bridge';
  if (lower.includes('ipoh')) return 'ipoh-old-town';
  if (lower.includes('cameron')) return 'tea-plantation';
  return null;
}

export const NEW_CITY_DECOYS_BY_SCENE: Record<NewCitySceneKey, SceneDecoySpot[]> = {
  'langkawi-sky-bridge': [
    { id: 'lsb-decoy-1', x: 268, y: 282, kind: 'pebble' },
    { id: 'lsb-decoy-2', x: 982, y: 286, kind: 'pigeon' },
    { id: 'lsb-decoy-3', x: 1188, y: 292, kind: 'flower' },
  ],
  'pantai-cenang': [
    { id: 'pc-decoy-1', x: 232, y: 292, kind: 'pebble' },
    { id: 'pc-decoy-2', x: 644, y: 294, kind: 'flower' },
    { id: 'pc-decoy-3', x: 1110, y: 288, kind: 'coin' },
  ],
  'kilim-geoforest': [
    { id: 'kg-decoy-1', x: 274, y: 290, kind: 'pebble' },
    { id: 'kg-decoy-2', x: 648, y: 292, kind: 'flower' },
    { id: 'kg-decoy-3', x: 1138, y: 286, kind: 'crate' },
  ],
  'ipoh-old-town': [
    { id: 'iot-decoy-1', x: 266, y: 290, kind: 'coin' },
    { id: 'iot-decoy-2', x: 954, y: 288, kind: 'crate' },
    { id: 'iot-decoy-3', x: 1384, y: 288, kind: 'lantern' },
  ],
  'kellies-castle': [
    { id: 'kc-decoy-1', x: 238, y: 292, kind: 'pebble' },
    { id: 'kc-decoy-2', x: 616, y: 290, kind: 'coin' },
    { id: 'kc-decoy-3', x: 1142, y: 292, kind: 'flower' },
  ],
  'kek-lok-tong': [
    { id: 'klt-decoy-1', x: 248, y: 290, kind: 'flower' },
    { id: 'klt-decoy-2', x: 564, y: 294, kind: 'pebble' },
    { id: 'klt-decoy-3', x: 1126, y: 290, kind: 'pigeon' },
  ],
  'tea-plantation': [
    { id: 'tp-decoy-1', x: 252, y: 288, kind: 'flower' },
    { id: 'tp-decoy-2', x: 658, y: 286, kind: 'crate' },
    { id: 'tp-decoy-3', x: 1136, y: 288, kind: 'pebble' },
  ],
  'mossy-forest': [
    { id: 'mf-decoy-1', x: 246, y: 288, kind: 'pebble' },
    { id: 'mf-decoy-2', x: 632, y: 286, kind: 'flower' },
    { id: 'mf-decoy-3', x: 1124, y: 292, kind: 'pebble' },
  ],
  'strawberry-farm': [
    { id: 'sf-decoy-1', x: 250, y: 288, kind: 'crate' },
    { id: 'sf-decoy-2', x: 668, y: 286, kind: 'flower' },
    { id: 'sf-decoy-3', x: 1134, y: 288, kind: 'crate' },
  ],
};

/* ──────────────────────────────────────────────────────────────────────────
   LANGKAWI 1: LANGKAWI SKY BRIDGE — Curved cable-stayed pedestrian bridge
   above Gunung Mat Cincang rainforest peaks with a single tilted pylon
   ────────────────────────────────────────────────────────────────────────── */
const LangkawiSkyBridgeBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="lsbSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4f9fd6" />
        <stop offset="60%" stopColor="#9cd3f2" />
        <stop offset="100%" stopColor="#e8f7fc" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#lsbSky)" />
    <circle cx="1390" cy="64" r="30" fill="#fff09a" opacity="0.9" />
    {/* Soft clouds & distant Andaman sea horizon */}
    <ellipse cx="320" cy="70" rx="68" ry="15" fill="#fff" opacity="0.9" />
    <ellipse cx="1090" cy="62" rx="74" ry="16" fill="#fff" opacity="0.88" />
    <rect x="0" y="218" width={SCENE_WIDTH} height="74" fill="#6cb4d4" opacity="0.55" />
    {/* Distant hazy island silhouettes */}
    <path d="M 80 226 Q 170 198 280 224 L 330 226 Z" fill="#6f9ea8" opacity="0.6" />
    <path d="M 1180 224 Q 1300 186 1440 222 L 1540 224 Z" fill="#6f9ea8" opacity="0.55" />

    {/* Layered Gunung Mat Cincang peaks */}
    <path d="M 0 280 Q 170 154 370 218 Q 560 174 790 250 Q 1030 144 1280 212 Q 1460 162 1600 224 L 1600 400 L 0 400 Z" fill="#2d7a49" stroke="#1b472b" strokeWidth="1.8" />
    <path d="M 0 318 Q 250 248 560 296 Q 940 232 1280 292 Q 1460 258 1600 298 L 1600 400 L 0 400 Z" fill="#3f9458" stroke="#1b472b" strokeWidth="1.6" />

    {/* Drifting valley mist */}
    <ellipse cx="520" cy="242" rx="180" ry="16" fill="#ffffff" opacity="0.45" />
    <ellipse cx="1160" cy="236" rx="200" ry="18" fill="#ffffff" opacity="0.42" />

    {/* Distant SkyCab cable car line on left */}
    <line x1="60" y1="214" x2="365" y2="128" stroke="#36404a" strokeWidth="2.2" />
    <g transform="translate(215, 162)">
      <line x1="0" y1="0" x2="0" y2="12" stroke="#1d2433" strokeWidth="2" />
      <rect x="-14" y="12" width="28" height="20" rx="5" fill="#e2552d" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="-9" y="16" width="18" height="9" rx="2" fill="#bfe8fa" />
    </g>

    {/* Single iconic tilted 82m support pylon & radiating suspension cables */}
    <g id="lsb-pylon">
      <line x1="905" y1="36" x2="778" y2="338" stroke="#dce4eb" strokeWidth="14" strokeLinecap="round" />
      <line x1="905" y1="36" x2="778" y2="338" stroke="#1d2433" strokeWidth="2" strokeLinecap="round" />
      {/* Tension cables */}
      {[290, 420, 560, 690, 860, 1020, 1180, 1320].map((cx, i) => (
        <line
          key={`lsb-cab-${i}`}
          x1="902"
          y1="42"
          x2={cx}
          y2={278 - Math.sin((i / 7) * Math.PI) * 18}
          stroke="#4f5b66"
          strokeWidth="1.6"
          opacity="0.72"
        />
      ))}
    </g>

    {/* Sweeping curved pedestrian bridge deck (Dropped Sun Hat at 757, 289) */}
    <path d="M 110 296 Q 800 228 1490 292 L 1490 326 Q 800 264 110 330 Z" fill="#9ea8b0" stroke="#1d2433" strokeWidth="2.2" />
    <path d="M 110 296 Q 800 228 1490 292" fill="none" stroke="#dce4eb" strokeWidth="6" />
    {/* Safety railing posts along curved bridge */}
    {Array.from({ length: 24 }).map((_, i) => {
      const t = i / 23;
      const rx = 140 + t * 1320;
      const ry = 294 - Math.sin(t * Math.PI) * 32;
      return <line key={`lsb-p-${i}`} x1={rx} y1={ry - 22} x2={rx} y2={ry + 4} stroke="#475159" strokeWidth="2.2" />;
    })}
    <path d="M 140 272 Q 800 206 1460 270" fill="none" stroke="#36404a" strokeWidth="2.5" />

    {/* Left viewing terrace platform & railing (Brass Binoculars at 370, 167) */}
    <g transform="translate(300, 152)">
      <rect x="0" y="22" width="144" height="14" rx="2" fill="#8f6742" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="10" y="36" width="8" height="44" fill="#4f565e" stroke="#1d2433" strokeWidth="1.2" />
      <rect x="126" y="36" width="8" height="44" fill="#4f565e" stroke="#1d2433" strokeWidth="1.2" />
    </g>

    {/* Right steel cable mast perch (Mountain Swallow near 1262, 138) */}
    <g transform="translate(1224, 148)">
      <line x1="0" y1="0" x2="78" y2="-10" stroke="#4f5b66" strokeWidth="3" />
    </g>
    {/* Distant gliding swallows */}
    <g fill="none" stroke="#1d2433" strokeWidth="1.6" strokeLinecap="round" opacity="0.65">
      <path d="M 620 96 Q 628 88 636 96 Q 644 88 652 96" />
      <path d="M 1030 112 Q 1037 105 1044 112 Q 1051 105 1058 112" />
    </g>
    {/* Visitors enjoying the view */}
    {[
      { x: 525, y: 274, s: '#0f7c8c' }, { x: 1095, y: 274, s: '#e8a317' },
    ].map((p, i) => (
      <g key={i} transform={`translate(${p.x},${p.y})`}>
        <rect x="-5" y="-6" width="10" height="14" rx="3" fill={p.s} stroke="#1d2433" strokeWidth="1.2" />
        <circle cx="0" cy="-11" r="4.5" fill="#f1c7a1" stroke="#1d2433" strokeWidth="1.1" />
      </g>
    ))}
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   LANGKAWI 2: PANTAI CENANG — Golden late-afternoon beach facing the
   Andaman Sea, palm trees, umbrellas, gentle waves, wooden deck
   ────────────────────────────────────────────────────────────────────────── */
const PantaiCenangBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="pcSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3c8cc9" />
        <stop offset="52%" stopColor="#f2b27c" />
        <stop offset="100%" stopColor="#fce0a6" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#pcSky)" />
    {/* Warm glowing sunset over the Andaman Sea */}
    <circle cx="800" cy="186" r="46" fill="#ffdf80" opacity="0.92" />
    <ellipse cx="420" cy="72" rx="74" ry="15" fill="#fff2dc" opacity="0.72" />
    <ellipse cx="1220" cy="84" rx="84" ry="16" fill="#fff2dc" opacity="0.68" />

    {/* Distant small Langkawi islets */}
    <path d="M 140 202 Q 210 176 300 200 Z" fill="#4f6d7d" opacity="0.7" />
    <path d="M 1220 202 Q 1330 168 1450 200 Z" fill="#4f6d7d" opacity="0.7" />

    {/* Calm shimmering Andaman Sea */}
    <rect x="0" y="196" width={SCENE_WIDTH} height="74" fill="#1d85a6" />
    <ellipse cx="800" cy="212" rx="140" ry="10" fill="#ffe6a3" opacity="0.52" />
    <ellipse cx="800" cy="232" rx="95" ry="7" fill="#ffe6a3" opacity="0.38" />
    {/* Gentle white shoreline foam */}
    <path d="M 0 264 Q 200 256 400 266 T 800 262 T 1200 266 T 1600 260 L 1600 282 L 0 282 Z" fill="#e6f7fc" opacity="0.88" />

    {/* Long soft sandy beach */}
    <rect x="0" y="272" width={SCENE_WIDTH} height="128" fill="#edd5a4" stroke="#b39864" strokeWidth="1.6" />
    {/* Small anchored wooden boat */}
    <g transform="translate(520, 224)">
      <path d="M -30 0 H 34 L 24 12 H -20 Z" fill="#7d5232" stroke="#1d2433" strokeWidth="1.4" />
      <rect x="-12" y="-12" width="24" height="12" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
    </g>

    {/* Swaying coconut palm trees framing left & right */}
    {[
      { x: 118, y: 294, bend: 34 }, { x: 254, y: 292, bend: -26 }, { x: 1475, y: 298, bend: -38 },
    ].map((pt, i) => (
      <g key={`pc-p-${i}`}>
        <path d={`M ${pt.x} ${pt.y} Q ${pt.x + pt.bend * 0.6} ${pt.y - 84} ${pt.x + pt.bend} ${pt.y - 166}`} fill="none" stroke="#7d5432" strokeWidth="12" strokeLinecap="round" />
        <g transform={`translate(${pt.x + pt.bend},${pt.y - 166})`}>
          {[-56, -24, 18, 52].map((ang, fi) => (
            <path key={fi} d="M 0 0 Q 28 -16 58 14 Q 28 2 0 0 Z" fill="#2d8746" stroke="#1d2433" strokeWidth="1.3" transform={`rotate(${ang})`} />
          ))}
        </g>
      </g>
    ))}

    {/* Colourful beach umbrellas & loungers */}
    <g transform="translate(468, 250)">
      <line x1="0" y1="0" x2="0" y2="54" stroke="#5e4324" strokeWidth="4" />
      <path d="M -52 2 Q 0 -32 52 2 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="1.8" />
    </g>
    <g transform="translate(1062, 248)">
      <line x1="0" y1="0" x2="0" y2="56" stroke="#5e4324" strokeWidth="4" />
      <path d="M -52 2 Q 0 -32 52 2 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.8" />
    </g>
    {/* Wooden beach table on right (Coconut Drink at 1241, 274) */}
    <g transform="translate(1204, 278)">
      <rect x="0" y="0" width="76" height="10" rx="3" fill="#9c6c3e" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="10" y="10" width="8" height="24" fill="#6b4827" />
      <rect x="58" y="10" width="8" height="24" fill="#6b4827" />
    </g>
    {/* Sleeping beach cat near left lounger */}
    <g transform="translate(972, 294)">
      <ellipse cx="0" cy="0" rx="14" ry="7" fill="#d9944e" stroke="#1d2433" strokeWidth="1.4" />
      <circle cx="10" cy="-3" r="5" fill="#d9944e" stroke="#1d2433" strokeWidth="1.2" />
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   LANGKAWI 3: KILIM GEOFOREST PARK — Limestone karst cliffs, emerald
   mangrove river, tangled prop roots, tour boat & soaring eagles
   ────────────────────────────────────────────────────────────────────────── */
const KilimGeoforestBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kgSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#58b2e3" />
        <stop offset="100%" stopColor="#e2f4fc" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#kgSky)" />
    <ellipse cx="340" cy="64" rx="68" ry="15" fill="#fff" opacity="0.9" />
    <ellipse cx="1220" cy="56" rx="74" ry="16" fill="#fff" opacity="0.88" />

    {/* Soaring brahminy kites / eagles */}
    {[[540, 74], [690, 96], [1020, 68]].map(([ex, ey], i) => (
      <path key={`kg-eg-${i}`} d={`M ${ex - 18} ${ey} Q ${ex - 8} ${ey - 10} ${ex} ${ey} Q ${ex + 8} ${ey - 10} ${ex + 18} ${ey}`} fill="none" stroke="#5e3d23" strokeWidth="2.6" strokeLinecap="round" />
    ))}

    {/* Towering limestone karst cliffs */}
    <path d="M 0 240 L 80 120 L 240 82 L 420 118 L 540 240 Z" fill="#6e736c" stroke="#2c302b" strokeWidth="2" />
    <path d="M 590 242 L 710 92 L 900 72 L 1060 118 L 1160 242 Z" fill="#7d827a" stroke="#2c302b" strokeWidth="2" />
    <path d="M 1180 240 L 1300 102 L 1480 86 L 1600 132 L 1600 240 Z" fill="#666b64" stroke="#2c302b" strokeWidth="2" />
    {/* Lush jungle foliage crowning karst cliffs */}
    <ellipse cx="235" cy="90" rx="110" ry="28" fill="#2f7d41" />
    <ellipse cx="835" cy="82" rx="124" ry="30" fill="#3a8a4b" />
    <ellipse cx="1410" cy="98" rx="118" ry="28" fill="#2f7d41" />

    {/* Emerald mangrove river channel */}
    <rect x="0" y="240" width={SCENE_WIDTH} height="160" fill="#2d7d74" />
    {[268, 304, 342].map((wy, i) => (
      <path key={i} d={`M 0 ${wy} Q 400 ${wy - 8} 800 ${wy} T 1600 ${wy - 6}`} fill="none" stroke="#76b8ab" strokeWidth="2" opacity="0.4" />
    ))}

    {/* Dense mangrove forest banks & tangled prop roots (Crab on Root at 832, 289) */}
    {[140, 320, 825, 1020, 1460].map((mx, i) => (
      <g key={`kg-m-${i}`} transform={`translate(${mx}, 256)`}>
        <ellipse cx="0" cy="-36" rx="76" ry="36" fill="#2a6e39" stroke="#183d20" strokeWidth="1.6" />
        {/* Arching mangrove prop roots */}
        {[-34, -18, 0, 18, 34].map((rx, ri) => (
          <path key={ri} d={`M ${rx * 0.4} -6 Q ${rx} 14 ${rx * 1.15} 42`} fill="none" stroke="#5e4327" strokeWidth="5" strokeLinecap="round" />
        ))}
      </g>
    ))}

    {/* Wooden river tour boat & small floating jetty (Wooden Paddle at 1273, 274) */}
    <g transform="translate(560, 294)">
      <path d="M -52 0 H 62 L 48 16 H -38 Z" fill="#8f5b34" stroke="#1d2433" strokeWidth="1.8" />
      <rect x="-26" y="-22" width="56" height="22" rx="3" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.5" />
    </g>
    <g transform="translate(1224, 274)">
      <rect x="0" y="0" width="112" height="16" rx="2" fill="#8c6239" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="14" y="16" width="10" height="44" fill="#5e4124" />
      <rect x="88" y="16" width="10" height="44" fill="#5e4124" />
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   IPOH 1: IPOH OLD TOWN & CONCUBINE LANE — Narrow heritage shophouse lane,
   wooden shutters, hanging parasols, kopitiam stools & limestone backdrop
   ────────────────────────────────────────────────────────────────────────── */
const IpohOldTownBackdrop: React.FC = () => {
  const shops = [
    { x: 0, w: 230, wall: '#f2e4c9', shutter: '#246c82', roof: '#9c4c36' },
    { x: 230, w: 260, wall: '#e8d5bd', shutter: '#3b7d4c', roof: '#8f432e' },
    { x: 490, w: 245, wall: '#f5eccb', shutter: '#b84b39', roof: '#a8533b' },
    { x: 735, w: 250, wall: '#d9e3dc', shutter: '#8f4b38', roof: '#7c4e3e' },
    { x: 985, w: 265, wall: '#fae4c8', shutter: '#24687d', roof: '#9c4d35' },
    { x: 1250, w: 220, wall: '#e6d8cc', shutter: '#2d7a5e', roof: '#8f4531' },
    { x: 1470, w: 130, wall: '#f2e0bd', shutter: '#a8473c', roof: '#994c36' },
  ];

  return (
    <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="iotSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6eb8e3" />
          <stop offset="100%" stopColor="#eaf5fb" />
        </linearGradient>
      </defs>
      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#iotSky)" />
      {/* Distant Kinta Valley limestone hills peeking above roofs */}
      <path d="M 100 112 L 260 54 L 460 112 Z" fill="#88948f" opacity="0.55" />
      <path d="M 960 112 L 1160 44 L 1380 112 Z" fill="#88948f" opacity="0.55" />

      {/* Heritage shophouses */}
      {shops.map((sh, i) => (
        <g key={`iot-sh-${i}`}>
          <rect x={sh.x} y={108 + (i % 2) * 8} width={sh.w} height="22" fill={sh.roof} stroke="#1d2433" strokeWidth="1.8" />
          <rect x={sh.x} y={128 + (i % 2) * 8} width={sh.w} height={158 - (i % 2) * 8} fill={sh.wall} stroke="#1d2433" strokeWidth="1.8" />
          <line x1={sh.x} y1="208" x2={sh.x + sh.w} y2="208" stroke="#fbf4e4" strokeWidth="5" />
          {[0.25, 0.7].map((f, wi) => (
            <g key={`iot-w-${i}-${wi}`}>
              <rect x={sh.x + sh.w * f - 16} y={148 + (i % 2) * 8} width="32" height="40" fill="#4f5661" stroke="#1d2433" strokeWidth="1.4" />
              <rect x={sh.x + sh.w * f - 27} y={148 + (i % 2) * 8} width="11" height="40" fill={sh.shutter} stroke="#1d2433" strokeWidth="1.2" />
              <rect x={sh.x + sh.w * f + 16} y={148 + (i % 2) * 8} width="11" height="40" fill={sh.shutter} stroke="#1d2433" strokeWidth="1.2" />
            </g>
          ))}
          <rect x={sh.x + 28} y="220" width="48" height="66" rx="22" fill="#6b4b38" stroke="#fbf4e4" strokeWidth="3" />
        </g>
      ))}

      {/* Street lane */}
      <rect x="0" y="284" width={SCENE_WIDTH} height="116" fill="#cfc3ad" stroke="#857966" strokeWidth="1.8" />

      {/* Traditional Kopitiam Sign & Round Marble Table (White Coffee Cup at 391, 279) */}
      <g transform="translate(340, 224)">
        <rect x="10" y="0" width="84" height="18" rx="2" fill="#0f7c8c" stroke="#1d2433" strokeWidth="1.4" />
        <text x="52" y="12.5" textAnchor="middle" fill="#fbf4e4" fontSize="8.5" fontWeight="900">KOPI PUTIH</text>
        <ellipse cx="52" cy="58" rx="34" ry="8" fill="#f7f2e8" stroke="#1d2433" strokeWidth="1.6" />
        <rect x="48" y="66" width="8" height="22" fill="#4a392c" />
      </g>

      {/* Wooden Heritage Crate (Tin Ingot at 811, 289) */}
      <rect x="786" y="276" width="52" height="30" rx="2" fill="#9e6d3d" stroke="#1d2433" strokeWidth="1.6" />
      <line x1="786" y1="291" x2="838" y2="291" stroke="#634020" strokeWidth="1.4" />

      {/* Decorative hanging paper lanterns along Concubine Lane */}
      <path d="M 180 144 Q 520 176 860 140 Q 1180 176 1460 142" fill="none" stroke="#1d2433" strokeWidth="1.5" />
      {[290, 440, 610, 770, 990, 1140, 1340].map((lx, i) => (
        <ellipse key={`iot-l-${i}`} cx={lx} cy={162 + (i % 2) * 4} rx="8" ry="10" fill={i % 2 === 0 ? '#c93a2b' : '#e8a317'} stroke="#1d2433" strokeWidth="1.2" />
      ))}

      {/* Wooden stall awning on right (Paper Parasol at 1252, 255) */}
      <rect x="1196" y="242" width="112" height="14" rx="2" fill="#e2552d" stroke="#1d2433" strokeWidth="1.5" />
    </svg>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
   IPOH 2: KELLIE'S CASTLE — Unfinished red-brick Moorish hillside mansion
   near Batu Gajah with arched colonnades, lift tower & rubber trees
   ────────────────────────────────────────────────────────────────────────── */
const KelliesCastleBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kcSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#65a8db" />
        <stop offset="100%" stopColor="#f0e8d3" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#kcSky)" />
    <circle cx="1360" cy="68" r="30" fill="#ffe799" />
    <ellipse cx="290" cy="64" rx="64" ry="15" fill="#fff" opacity="0.88" />
    <ellipse cx="1090" cy="70" rx="70" ry="15" fill="#fff" opacity="0.88" />

    {/* Lush green Batu Gajah hills */}
    <path d="M 0 232 Q 360 158 820 210 Q 1240 162 1600 226 L 1600 400 L 0 400 Z" fill="#468c53" stroke="#254f2d" strokeWidth="1.8" />

    {/* Iconic unfinished red-brick Moorish mansion */}
    <g id="kellies-mansion" transform="translate(800, 272)">
      {/* Main wings */}
      <rect x="-250" y="-128" width="500" height="128" fill="#a8553b" stroke="#1d2433" strokeWidth="2.2" />
      {/* Unfinished stepped roofline */}
      <rect x="-260" y="-140" width="140" height="16" fill="#944730" stroke="#1d2433" strokeWidth="1.8" />
      <rect x="120" y="-140" width="140" height="16" fill="#944730" stroke="#1d2433" strokeWidth="1.8" />
      {/* Tall Moorish tower / Malaya's planned first elevator shaft */}
      <rect x="-64" y="-196" width="110" height="196" fill="#b86044" stroke="#1d2433" strokeWidth="2.2" />
      <path d="M -26 -140 L -26 -170 A 18 18 0 0 1 10 -170 L 10 -140 Z" fill="#2e2420" stroke="#1d2433" strokeWidth="1.6" />
      {/* Horseshoe arched windows along both levels */}
      {[-210, -150, -90, 82, 142, 202].map((ax, i) => (
        <g key={`kc-a-${i}`}>
          <path d={`M ${ax - 15} -76 L ${ax - 15} -98 A 15 15 0 0 1 ${ax + 15} -98 L ${ax + 15} -76 Z`} fill="#362822" stroke="#1d2433" strokeWidth="1.5" />
          <path d={`M ${ax - 17} 0 L ${ax - 17} -36 A 17 17 0 0 1 ${ax + 17} -36 L ${ax + 17} 0 Z`} fill="#2b201b" stroke="#1d2433" strokeWidth="1.5" />
        </g>
      ))}
      {/* Central arched entrance */}
      <path d="M -32 0 L -32 -46 A 24 24 0 0 1 16 -46 L 16 0 Z" fill="#291f1a" stroke="#1d2433" strokeWidth="1.8" />
    </g>

    {/* Low brick garden wall on left (Mason's Trowel at 381, 284) */}
    <rect x="240" y="274" width="210" height="24" fill="#9e533c" stroke="#1d2433" strokeWidth="1.6" />

    {/* Lawn & winding gravel entrance path (Old Brass Key at 854, 284) */}
    <rect x="0" y="272" width={SCENE_WIDTH} height="128" fill="#5da65d" stroke="#254f2d" strokeWidth="1.6" />
    <path d="M 736 272 L 882 272 L 964 400 L 656 400 Z" fill="#d9cbb0" stroke="#8f8066" strokeWidth="1.6" />

    {/* Surrounding rubber trees on right (Rubber Sap Cup at 1262, 289) */}
    {[[124, 286], [1262, 288], [1425, 294]].map(([tx, ty], i) => (
      <g key={`kc-tr-${i}`} transform={`translate(${tx},${ty})`}>
        <rect x="-12" y="-108" width="24" height="118" fill="#5c4632" stroke="#1d2433" strokeWidth="1.6" />
        <ellipse cx="0" cy="-120" rx="68" ry="38" fill="#2f7d41" stroke="#1d2433" strokeWidth="1.6" />
      </g>
    ))}
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   IPOH 3: KEK LOK TONG CAVE TEMPLE — Limestone karst cavern opening onto
   peaceful reflecting-pond gardens.
   RESPECTFUL: Statues/altars stay serene in the distant cavern silhouette;
   ALL 3 hidden objects sit strictly in the OUTER garden, pond & trees!
   ────────────────────────────────────────────────────────────────────────── */
const KekLokTongBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kltSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6eb2db" />
        <stop offset="100%" stopColor="#e8f5f2" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#kltSky)" />
    <ellipse cx="290" cy="64" rx="66" ry="15" fill="#fff" opacity="0.9" />
    <ellipse cx="1320" cy="60" rx="70" ry="15" fill="#fff" opacity="0.88" />

    {/* Sweeping Gunung Rapat limestone cliff surrounding the cave opening */}
    <path d="M 180 282 L 260 112 L 480 48 L 800 32 L 1120 48 L 1340 116 L 1420 282 Z" fill="#7c8078" stroke="#2c302b" strokeWidth="2.2" />
    {/* Jungle canopy atop limestone */}
    <ellipse cx="520" cy="56" rx="108" ry="26" fill="#358046" />
    <ellipse cx="810" cy="36" rx="120" ry="24" fill="#2f753e" />
    <ellipse cx="1110" cy="56" rx="102" ry="26" fill="#358046" />

    {/* Wide peaceful arched cave mouth */}
    <path d="M 550 282 L 550 162 A 250 118 0 0 1 1050 162 L 1050 282 Z" fill="#2d3033" stroke="#1d2433" strokeWidth="2.2" />
    {/* Natural stalactites along upper cavern rim */}
    {[-170, -110, -45, 25, 95, 160].map((sx, i) => (
      <polygon key={`klt-st-${i}`} points={`${800 + sx - 16},78 ${800 + sx},132 ${800 + sx + 16},78`} fill="#595e5c" />
    ))}

    {/* Distant respectful serene temple shrine silhouette inside cave (NO objects here!) */}
    <g transform="translate(800, 266)" opacity="0.88">
      <rect x="-56" y="-22" width="112" height="22" fill="#8f6c42" stroke="#1d2433" strokeWidth="1.2" />
      <path d="M -22 -22 L -14 -72 Q 0 -86 14 -72 L 22 -22 Z" fill="#c9a555" />
      <circle cx="0" cy="-76" r="10" fill="#d9b968" />
    </g>

    {/* Lush peaceful outer garden park */}
    <rect x="0" y="272" width={SCENE_WIDTH} height="128" fill="#6aa85e" stroke="#254f2d" strokeWidth="1.8" />

    {/* Calm Reflecting Pond in outer courtyard (Smooth River Pebble at 746, 294) */}
    <ellipse cx="800" cy="318" rx="236" ry="38" fill="#3a8b8c" stroke="#1d2433" strokeWidth="1.8" />
    <ellipse cx="752" cy="306" rx="48" ry="12" fill="#70b5b5" opacity="0.55" />
    <ellipse cx="888" cy="328" rx="34" ry="9" fill="#70b5b5" opacity="0.45" />

    {/* Outer flowering garden trees on far left (Garden Butterfly at 359, 167) */}
    <g transform="translate(342, 286)">
      <rect x="-12" y="-114" width="24" height="126" fill="#5c422a" stroke="#1d2433" strokeWidth="1.6" />
      <ellipse cx="0" cy="-126" rx="82" ry="44" fill="#317d41" stroke="#1d2433" strokeWidth="1.6" />
    </g>
    {/* Outer cliffside hibiscus hedge on right (Red Hibiscus at 1252, 274) */}
    <g transform="translate(1258, 286)">
      <ellipse cx="0" cy="-10" rx="86" ry="30" fill="#2e7a3d" stroke="#1d2433" strokeWidth="1.6" />
      <ellipse cx="-26" cy="-18" rx="44" ry="20" fill="#469e52" />
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   CAMERON HIGHLANDS 1: TEA PLANTATION — Sweeping terraced emerald tea hills
   under cool highland skies with a hillside wooden café deck
   ────────────────────────────────────────────────────────────────────────── */
const TeaPlantationBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="tpSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6faed9" />
        <stop offset="62%" stopColor="#cde6f2" />
        <stop offset="100%" stopColor="#f2f7f0" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#tpSky)" />
    <circle cx="1360" cy="64" r="28" fill="#fff2b3" opacity="0.88" />
    <ellipse cx="380" cy="70" rx="90" ry="18" fill="#fff" opacity="0.8" />
    <ellipse cx="1090" cy="82" rx="108" ry="18" fill="#fff" opacity="0.72" />

    {/* Sweeping terraced emerald tea hills */}
    <path d="M 0 218 Q 360 112 780 184 Q 1180 96 1600 182 L 1600 400 L 0 400 Z" fill="#2c7a3e" stroke="#1d4d27" strokeWidth="1.8" />
    <path d="M 0 256 Q 420 164 860 226 Q 1240 156 1600 228 L 1600 400 L 0 400 Z" fill="#3f994d" stroke="#1d4d27" strokeWidth="1.6" />
    {/* Neat contoured tea bush rows */}
    {[196, 224, 252, 282, 314, 348].map((ry, i) => (
      <path
        key={`tp-row-${i}`}
        d={`M 0 ${ry} Q 420 ${ry - 26} 860 ${ry + 4} T 1600 ${ry - 14}`}
        fill="none"
        stroke={i % 2 === 0 ? '#52b35e' : '#2f7a3c'}
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.75"
      />
    ))}

    {/* Wooden hillside café deck & railing (Porcelain Teacup at 832, 274; Copper Teapot at 1252, 279) */}
    <g transform="translate(760, 266)">
      <rect x="0" y="10" width="144" height="14" rx="2" fill="#8f643a" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="16" y="24" width="10" height="44" fill="#5e4022" />
      <rect x="118" y="24" width="10" height="44" fill="#5e4022" />
    </g>
    <g transform="translate(1168, 272)">
      <rect x="0" y="8" width="184" height="16" rx="2" fill="#9c6c3e" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="12" y="24" width="160" height="42" fill="#7d532d" stroke="#1d2433" strokeWidth="1.4" />
    </g>
    {/* Winding dirt plucker path on left (Woven Tea Basket at 381, 284) */}
    <path d="M 290 286 Q 380 278 465 304 L 440 342 L 265 322 Z" fill="#b8986a" opacity="0.65" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   CAMERON HIGHLANDS 2: MOSSY FOREST — Misty high-elevation cloud forest
   with gnarled moss-draped trees, ferns & elevated wooden boardwalk
   ────────────────────────────────────────────────────────────────────────── */
const MossyForestBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="mfSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#698a7d" />
        <stop offset="55%" stopColor="#a7c4b8" />
        <stop offset="100%" stopColor="#d9e8e0" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#mfSky)" />
    {/* Soft drifting cloud-forest mist */}
    <ellipse cx="420" cy="148" rx="280" ry="38" fill="#ffffff" opacity="0.34" />
    <ellipse cx="1180" cy="126" rx="310" ry="42" fill="#ffffff" opacity="0.32" />

    {/* Forest floor covered in velvety moss */}
    <rect x="0" y="256" width={SCENE_WIDTH} height="144" fill="#325e3b" stroke="#1b3621" strokeWidth="1.6" />

    {/* Gnarled twisted cloud-forest trunks draped in hanging moss */}
    {[130, 380, 620, 960, 1210, 1460].map((tx, i) => (
      <g key={`mf-tr-${i}`}>
        <path
          d={`M ${tx} 274 Q ${tx + (i % 2 === 0 ? -36 : 36)} 170 ${tx + (i % 2 === 0 ? 18 : -18)} 68 L ${tx + (i % 2 === 0 ? -4 : 4)} 0`}
          fill="none"
          stroke={i % 2 === 0 ? '#4d4a3a' : '#3d4536'}
          strokeWidth={i % 2 === 0 ? 30 : 24}
          strokeLinecap="round"
        />
        {/* Velvety green moss canopy & hanging moss curtains */}
        <ellipse cx={tx} cy="72" rx="112" ry="44" fill="#2d6639" opacity="0.88" />
        <path d={`M ${tx - 54} 92 Q ${tx - 48} 138 ${tx - 52} 152 M ${tx + 38} 88 Q ${tx + 44} 130 ${tx + 40} 148`} fill="none" stroke="#5d9c54" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      </g>
    ))}

    {/* Elevated protective wooden boardwalk winding across centre & right */}
    <g id="mf-boardwalk">
      <path d="M 520 318 L 1600 282 L 1600 328 L 520 374 Z" fill="#8f6742" stroke="#1d2433" strokeWidth="2" />
      <path d="M 520 294 L 1600 264" fill="none" stroke="#63452a" strokeWidth="4" />
      {[560, 700, 840, 980, 1120, 1260, 1400, 1540].map((px, i) => (
        <rect key={`mf-p-${i}`} x={px} y={288 - i * 3} width="8" height="36" fill="#63452a" stroke="#1d2433" strokeWidth="1" />
      ))}
    </g>
    {/* Lush highland fern clusters (Pitcher Plant near 391, 279; Orchid near 789, 269) */}
    <ellipse cx="384" cy="288" rx="68" ry="22" fill="#428549" stroke="#1d4222" strokeWidth="1.4" />
    <ellipse cx="786" cy="280" rx="54" ry="18" fill="#467a3f" stroke="#1d4222" strokeWidth="1.4" />
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   CAMERON HIGHLANDS 3: STRAWBERRY FARM — Sheltered highland greenhouses
   with raised red-berry troughs and a rustic wooden farmstand
   ────────────────────────────────────────────────────────────────────────── */
const StrawberryFarmBackdrop: React.FC = () => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="block w-full h-full" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sfSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6ebce8" />
        <stop offset="100%" stopColor="#eef7e8" />
      </linearGradient>
    </defs>
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#sfSky)" />
    <circle cx="1380" cy="64" r="30" fill="#ffe899" />
    <ellipse cx="340" cy="66" rx="70" ry="16" fill="#fff" opacity="0.9" />
    {/* Cool rolling hills behind farm */}
    <path d="M 0 212 Q 420 132 880 184 Q 1260 128 1600 198 L 1600 400 L 0 400 Z" fill="#4a9957" stroke="#254f2d" strokeWidth="1.6" />

    {/* Translucent arched rain-sheltered greenhouses */}
    {[160, 590, 1020].map((gx, i) => (
      <g key={`sf-gh-${i}`} transform={`translate(${gx}, 268)`}>
        <path d="M 0 0 L 0 -92 A 195 72 0 0 1 390 -92 L 390 0 Z" fill="#eef6f7" fillOpacity="0.62" stroke="#85a2ab" strokeWidth="2.5" />
        <line x1="130" y1="-156" x2="130" y2="0" stroke="#9ab4bd" strokeWidth="2" />
        <line x1="260" y1="-156" x2="260" y2="0" stroke="#9ab4bd" strokeWidth="2" />
      </g>
    ))}

    {/* Ground walkway */}
    <rect x="0" y="268" width={SCENE_WIDTH} height="132" fill="#bfa882" stroke="#826d4f" strokeWidth="1.6" />

    {/* Raised green strawberry trough beds dotted with berries (Ripe Red Strawberry at 370, 284) */}
    {[240, 620].map((bx, i) => (
      <g key={`sf-bed-${i}`} transform={`translate(${bx}, 272)`}>
        <rect x="0" y="0" width="248" height="20" rx="3" fill="#e6ecf0" stroke="#1d2433" strokeWidth="1.6" />
        <path d="M 6 0 Q 24 -18 42 0 Q 66 -18 88 0 Q 112 -18 136 0 Q 160 -18 184 0 Q 208 -18 242 0 Z" fill="#3a8c44" stroke="#1d2433" strokeWidth="1.2" />
        {[24, 72, 118, 168, 212].map((dx, bi) => (
          <circle key={bi} cx={dx} cy="-2" r="4" fill="#d93b2e" />
        ))}
      </g>
    ))}

    {/* Rustic wooden berry farmstand on right (Wooden Berry Crate at 1262, 274) */}
    <g transform="translate(1196, 224)">
      <polygon points="-14,16 74,-12 162,16" fill="#e2552d" stroke="#1d2433" strokeWidth="1.8" />
      <rect x="0" y="48" width="148" height="44" rx="2" fill="#8f6038" stroke="#1d2433" strokeWidth="1.8" />
      <rect x="30" y="18" width="88" height="16" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
      <text x="74" y="29" textAnchor="middle" fill="#b82b21" fontSize="8.5" fontWeight="900">STRAWBERRIES</text>
    </g>
  </svg>
);

export const NewCitySceneBackdrop: React.FC<{ sceneKey: NewCitySceneKey }> = ({ sceneKey }) => {
  switch (sceneKey) {
    case 'langkawi-sky-bridge':
      return <LangkawiSkyBridgeBackdrop />;
    case 'pantai-cenang':
      return <PantaiCenangBackdrop />;
    case 'kilim-geoforest':
      return <KilimGeoforestBackdrop />;
    case 'ipoh-old-town':
      return <IpohOldTownBackdrop />;
    case 'kellies-castle':
      return <KelliesCastleBackdrop />;
    case 'kek-lok-tong':
      return <KekLokTongBackdrop />;
    case 'tea-plantation':
      return <TeaPlantationBackdrop />;
    case 'mossy-forest':
      return <MossyForestBackdrop />;
    case 'strawberry-farm':
      return <StrawberryFarmBackdrop />;
  }
};

export const NewCitySceneForeground: React.FC<{ sceneKey: NewCitySceneKey }> = ({ sceneKey }) => (
  <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} className="pointer-events-none absolute inset-0 w-full h-full z-20" preserveAspectRatio="none" aria-hidden="true">
    {sceneKey === 'langkawi-sky-bridge' && (
      <path d="M 738 296 Q 757 290 778 296" fill="none" stroke="#9ea8b0" strokeWidth="2.5" opacity="0.6" />
    )}
    {sceneKey === 'pantai-cenang' && (
      <path d="M 332 302 Q 348 294 366 302" fill="none" stroke="#e6f7fc" strokeWidth="2.4" opacity="0.72" />
    )}
    {sceneKey === 'kilim-geoforest' && (
      <path d="M 818 298 Q 832 288 848 298" fill="none" stroke="#5e4327" strokeWidth="2.6" opacity="0.68" />
    )}
    {sceneKey === 'ipoh-old-town' && (
      <path d="M 796 298 L 826 298" stroke="#78502c" strokeWidth="3" opacity="0.58" />
    )}
    {sceneKey === 'kellies-castle' && (
      <path d="M 366 294 Q 381 286 396 294" fill="none" stroke="#3f8545" strokeWidth="2.4" opacity="0.65" />
    )}
    {sceneKey === 'kek-lok-tong' && (
      <path d="M 1236 286 Q 1252 276 1268 286" fill="none" stroke="#2e7a3d" strokeWidth="2.8" opacity="0.68" />
    )}
    {sceneKey === 'tea-plantation' && (
      <path d="M 362 296 Q 381 286 400 296" fill="none" stroke="#2f7a3c" strokeWidth="3" opacity="0.68" />
    )}
    {sceneKey === 'mossy-forest' && (
      <ellipse cx="394" cy="292" rx="20" ry="7" fill="#326939" opacity="0.55" />
    )}
    {sceneKey === 'strawberry-farm' && (
      <path d="M 352 292 Q 370 284 388 292" fill="none" stroke="#3a8c44" strokeWidth="2.8" opacity="0.66" />
    )}
  </svg>
);

export const NewCitySouvenirIllustration: React.FC<{
  sceneKey: NewCitySceneKey;
  attractionName: string;
}> = ({ sceneKey, attractionName }) => {
  switch (sceneKey) {
    case 'langkawi-sky-bridge':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#7ec2eb" />
          <path d="M 0 84 Q 70 46 128 74 Q 190 42 240 72 L 240 120 L 0 120 Z" fill="#2f854d" />
          <line x1="138" y1="14" x2="112" y2="108" stroke="#e6edf2" strokeWidth="5" />
          <line x1="138" y1="16" x2="52" y2="86" stroke="#4f5b66" strokeWidth="1.2" />
          <line x1="138" y1="16" x2="196" y2="84" stroke="#4f5b66" strokeWidth="1.2" />
          <path d="M 16 90 Q 120 68 224 88" fill="none" stroke="#dce4eb" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case 'pantai-cenang':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#f2b27c" />
          <circle cx="120" cy="60" r="20" fill="#ffe085" />
          <rect x="0" y="62" width="240" height="28" fill="#1d85a6" />
          <rect x="0" y="88" width="240" height="32" fill="#edd5a4" />
          <path d="M 32 96 Q 42 62 56 38" stroke="#7d5432" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 56 38 Q 76 30 88 46" stroke="#2d8746" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M 162 80 Q 186 64 210 80 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="1.4" />
        </svg>
      );
    case 'kilim-geoforest':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8fd3f4" />
          <path d="M 16 74 L 46 28 L 92 22 L 122 74 Z" fill="#737870" stroke="#2c302b" strokeWidth="1.4" />
          <path d="M 134 74 L 166 26 L 210 34 L 230 74 Z" fill="#666b64" stroke="#2c302b" strokeWidth="1.4" />
          <rect x="0" y="74" width="240" height="46" fill="#2d7d74" />
          <path d="M 98 92 H 152 L 144 102 H 106 Z" fill="#8f5b34" stroke="#1d2433" strokeWidth="1.2" />
          <path d="M 118 32 Q 126 24 134 32" stroke="#5e3d23" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'ipoh-old-town':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8fd3f4" />
          <rect x="0" y="34" width="60" height="62" fill="#f2e4c9" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="60" y="38" width="60" height="58" fill="#e8d5bd" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="120" y="32" width="60" height="64" fill="#d9e3dc" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="180" y="38" width="60" height="58" fill="#fae4c8" stroke="#1d2433" strokeWidth="1.4" />
          <rect x="0" y="96" width="240" height="24" fill="#cfc3ad" />
          <ellipse cx="90" cy="54" rx="8" ry="10" fill="#c93a2b" />
          <ellipse cx="150" cy="54" rx="8" ry="10" fill="#e8a317" />
        </svg>
      );
    case 'kellies-castle':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8cc4e8" />
          <rect x="52" y="52" width="136" height="44" fill="#a8553b" stroke="#1d2433" strokeWidth="1.5" />
          <rect x="102" y="24" width="38" height="72" fill="#b86044" stroke="#1d2433" strokeWidth="1.5" />
          <path d="M 110 48 A 11 11 0 0 1 132 48 V 62 H 110 Z" fill="#2e2420" />
          <rect x="0" y="96" width="240" height="24" fill="#5da65d" />
        </svg>
      );
    case 'kek-lok-tong':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#9dd2e8" />
          <path d="M 20 88 L 62 24 L 178 24 L 220 88 Z" fill="#7c8078" stroke="#2c302b" strokeWidth="1.5" />
          <path d="M 78 88 A 42 36 0 0 1 162 88 Z" fill="#2d3033" />
          <rect x="0" y="88" width="240" height="32" fill="#6aa85e" />
          <ellipse cx="120" cy="104" rx="52" ry="11" fill="#3a8b8c" stroke="#1d2433" strokeWidth="1.2" />
        </svg>
      );
    case 'tea-plantation':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#9cd0ed" />
          <path d="M 0 68 Q 70 30 140 58 T 240 48 L 240 120 L 0 120 Z" fill="#2c7a3e" />
          <path d="M 0 82 Q 80 54 150 74 T 240 68 L 240 120 L 0 120 Z" fill="#3f994d" />
          <path d="M 0 96 Q 85 78 160 94 T 240 88" stroke="#5cc466" strokeWidth="6" fill="none" />
        </svg>
      );
    case 'mossy-forest':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#a7c4b8" />
          <path d="M 52 108 Q 40 60 66 20" stroke="#4d4a3a" strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d="M 188 108 Q 198 60 172 22" stroke="#3d4536" strokeWidth="12" fill="none" strokeLinecap="round" />
          <ellipse cx="120" cy="24" rx="110" ry="22" fill="#2d6639" />
          <path d="M 86 120 L 116 74 L 146 74 L 176 120 Z" fill="#8f6742" stroke="#1d2433" strokeWidth="1.4" />
        </svg>
      );
    case 'strawberry-farm':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
          <rect width="240" height="120" fill="#8fd3f4" />
          <path d="M 20 88 A 100 50 0 0 1 220 88 Z" fill="#eef6f7" stroke="#85a2ab" strokeWidth="2" />
          <rect x="0" y="88" width="240" height="32" fill="#4a9957" />
          <circle cx="96" cy="82" r="9" fill="#d93b2e" stroke="#1d2433" strokeWidth="1.2" />
          <circle cx="144" cy="82" r="9" fill="#d93b2e" stroke="#1d2433" strokeWidth="1.2" />
          <path d="M 92 72 L 100 72 L 96 76 Z" fill="#2f8f4e" />
        </svg>
      );
  }
};

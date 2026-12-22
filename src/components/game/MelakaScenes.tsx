import React from 'react';
import { SCENE_HEIGHT, SCENE_WIDTH } from './HiddenObjectScene';

export type MelakaSceneKey = 'a-famosa' | 'dutch-square' | 'jonker-walk';

export function resolveMelakaSceneKey(attractionName: string): MelakaSceneKey | null {
  const lower = attractionName.toLowerCase();
  if (lower.includes('famosa') || lower.includes('santiago')) return 'a-famosa';
  if (lower.includes('christ church') || lower.includes('dutch square')) return 'dutch-square';
  if (lower.includes('jonker')) return 'jonker-walk';
  return null;
}

export interface SceneDecoySpot {
  id: string;
  x: number;
  y: number;
  kind: 'pebble' | 'flower' | 'lantern' | 'pigeon' | 'crate' | 'coin';
}

export const MELAKA_DECOYS_BY_SCENE: Record<MelakaSceneKey, SceneDecoySpot[]> = {
  'a-famosa': [
    { id: 'af-decoy-1', x: 356, y: 298, kind: 'pebble' },
    { id: 'af-decoy-2', x: 642, y: 222, kind: 'pebble' },
    { id: 'af-decoy-3', x: 1054, y: 282, kind: 'crate' },
  ],
  'dutch-square': [
    { id: 'ds-decoy-1', x: 582, y: 294, kind: 'flower' },
    { id: 'ds-decoy-2', x: 1218, y: 170, kind: 'pigeon' },
    { id: 'ds-decoy-3', x: 1318, y: 292, kind: 'flower' },
  ],
  'jonker-walk': [
    { id: 'jw-decoy-1', x: 252, y: 158, kind: 'lantern' },
    { id: 'jw-decoy-2', x: 618, y: 292, kind: 'crate' },
    { id: 'jw-decoy-3', x: 1020, y: 156, kind: 'lantern' },
  ],
};

/* ──────────────────────────────────────────────────────────────────────────
   1. A FAMOSA (PORTA DE SANTIAGO) — Daytime hillside, ruined reddish-brown
      laterite gate, cannons lined up in front, trees, winding path up hill
   ────────────────────────────────────────────────────────────────────────── */
const AFamosaBackdrop: React.FC = () => (
  <svg
    viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
    className="block w-full h-full"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="afSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#58b2e3" />
        <stop offset="55%" stopColor="#9cd7f5" />
        <stop offset="100%" stopColor="#dff3fb" />
      </linearGradient>
      <linearGradient id="afHillFar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5ea86b" />
        <stop offset="100%" stopColor="#3c7d4d" />
      </linearGradient>
      <linearGradient id="afHillMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#72b969" />
        <stop offset="100%" stopColor="#468c4c" />
      </linearGradient>
      <linearGradient id="afHillFront" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#84c469" />
        <stop offset="100%" stopColor="#529147" />
      </linearGradient>
      <linearGradient id="afLaterite" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a75a3d" />
        <stop offset="60%" stopColor="#8c442c" />
        <stop offset="100%" stopColor="#6b3220" />
      </linearGradient>
      <linearGradient id="afPath" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dfd0b1" />
        <stop offset="100%" stopColor="#c5ae86" />
      </linearGradient>
    </defs>

    {/* Daytime tropical sky */}
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#afSky)" />

    {/* Warm sun with gentle glow */}
    <circle cx="1320" cy="76" r="56" fill="#fff3b8" opacity="0.35" />
    <circle cx="1320" cy="76" r="34" fill="#ffe17d" stroke="#1d2433" strokeWidth="1.5" opacity="0.92" />

    {/* Fluffy daytime clouds */}
    {[
      { x: 180, y: 74, s: 1.0 },
      { x: 540, y: 62, s: 0.9 },
      { x: 980, y: 78, s: 1.1 },
      { x: 1470, y: 92, s: 0.78 },
    ].map((c, i) => (
      <g key={`af-cloud-${i}`} transform={`translate(${c.x}, ${c.y}) scale(${c.s})`}>
        <ellipse cx="0" cy="14" rx="52" ry="16" fill="#ffffff" opacity="0.92" />
        <circle cx="-22" cy="8" r="18" fill="#ffffff" opacity="0.92" />
        <circle cx="6" cy="2" r="24" fill="#ffffff" opacity="0.95" />
        <circle cx="30" cy="9" r="15" fill="#ffffff" opacity="0.92" />
      </g>
    ))}

    {/* Distant birds soaring */}
    {[
      { x: 380, y: 96, s: 1 },
      { x: 416, y: 84, s: 0.8 },
      { x: 1090, y: 104, s: 0.95 },
      { x: 1126, y: 118, s: 0.7 },
    ].map((b, i) => (
      <path
        key={`af-bird-${i}`}
        d={`M ${b.x - 9 * b.s} ${b.y} Q ${b.x - 3 * b.s} ${b.y - 6 * b.s} ${b.x} ${b.y - 1} Q ${b.x + 3 * b.s} ${b.y - 6 * b.s} ${b.x + 9 * b.s} ${b.y}`}
        fill="none"
        stroke="#2c4459"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    ))}

    {/* Tiny glimpse of the Straits of Melaka on the far left */}
    <rect x="0" y="198" width="260" height="36" fill="#4696c4" opacity="0.7" />
    <path d="M 18 212 Q 36 208 54 212 M 84 218 Q 108 214 130 218" stroke="#c7ebfa" strokeWidth="1.5" fill="none" />

    {/* Distant rolling hills (St. Paul's Hill backdrop) */}
    <path
      d="M 0 232 Q 190 165 410 198 Q 620 130 850 156 Q 1080 120 1310 168 Q 1470 150 1600 185 L 1600 400 L 0 400 Z"
      fill="url(#afHillFar)"
      stroke="#274f31"
      strokeWidth="1.6"
    />

    {/* Mid grassy hillside rising behind the fortress gate */}
    <path
      d="M 0 258 Q 280 212 560 228 Q 780 166 1040 210 Q 1340 192 1600 242 L 1600 400 L 0 400 Z"
      fill="url(#afHillMid)"
      stroke="#274f31"
      strokeWidth="1.8"
    />

    {/* Background lush rain trees & palms on left and right of hill */}
    {[
      { x: 145, y: 245, r: 58 },
      { x: 245, y: 235, r: 44 },
      { x: 510, y: 215, r: 50 },
      { x: 1115, y: 208, r: 54 },
      { x: 1310, y: 230, r: 62 },
      { x: 1485, y: 242, r: 52 },
    ].map((t, i) => (
      <g key={`af-tree-${i}`}>
        <rect x={t.x - 8} y={t.y - 30} width="16" height="58" rx="4" fill="#6b4a2f" stroke="#1d2433" strokeWidth="1.6" />
        <ellipse cx={t.x} cy={t.y - 44} rx={t.r} ry={t.r * 0.56} fill={i % 2 === 0 ? '#2f7a41' : '#3a8c4c'} stroke="#1d2433" strokeWidth="1.6" />
        <ellipse cx={t.x - t.r * 0.34} cy={t.y - 38} rx={t.r * 0.52} ry={t.r * 0.36} fill="#4fa35a" />
        <ellipse cx={t.x + t.r * 0.28} cy={t.y - 52} rx={t.r * 0.42} ry={t.r * 0.28} fill="#66b868" opacity="0.7" />
      </g>
    ))}

    {/* Low crumbling laterite bastion walls flanking Porta de Santiago */}
    <path
      d="M 410 245 L 430 236 L 456 240 L 484 228 L 535 234 L 580 226 L 680 226 L 680 284 L 410 284 Z"
      fill="#8e4730"
      stroke="#1d2433"
      strokeWidth="1.8"
    />
    <path
      d="M 920 228 L 995 224 L 1030 236 L 1085 230 L 1110 244 L 1165 248 L 1165 288 L 920 288 Z"
      fill="#8e4730"
      stroke="#1d2433"
      strokeWidth="1.8"
    />
    {/* Laterite masonry block texture on flanking walls */}
    {Array.from({ length: 18 }).map((_, i) => (
      <rect
        key={`af-brick-${i}`}
        x={i < 9 ? 430 + i * 26 : 940 + (i - 9) * 24}
        y={i % 2 === 0 ? 246 : 262}
        width="18"
        height="9"
        rx="1.5"
        fill={i % 3 === 0 ? '#743723' : '#a85a3e'}
        opacity="0.75"
      />
    ))}

    {/* ── CENTREPIECE: A Famosa / Porta de Santiago Ruined Laterite Gate ── */}
    <g id="porta-de-santiago">
      {/* Ground cast shadow */}
      <ellipse cx="802" cy="285" rx="145" ry="18" fill="#2c5330" opacity="0.35" />

      {/* Main laterite gate silhouette with crumbling top edges */}
      <path
        d="M 678 282 L 678 134 L 696 128 L 714 134 L 728 110 L 748 114 L 762 94 L 786 88 L 814 88 L 836 98 L 854 114 L 876 112 L 892 130 L 916 130 L 922 282 Z"
        fill="url(#afLaterite)"
        stroke="#1d2433"
        strokeWidth="2.4"
      />

      {/* Side recessed stone pilasters */}
      <rect x="692" y="142" width="32" height="140" fill="#9c5136" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="876" y="142" width="32" height="140" fill="#9c5136" stroke="#1d2433" strokeWidth="1.6" />

      {/* Classical upper entablature frieze band (weathered) */}
      <rect x="682" y="176" width="236" height="12" fill="#b86b4a" stroke="#1d2433" strokeWidth="1.5" />
      <rect x="742" y="120" width="116" height="54" rx="2" fill="#a2553a" stroke="#1d2433" strokeWidth="1.4" opacity="0.85" />

      {/* Deep porous laterite stones scattered over facade */}
      {[
        [702, 198], [728, 214], [705, 240], [886, 196], [872, 232], [898, 254],
        [758, 108], [824, 106], [716, 152], [882, 158], [734, 256], [860, 260],
      ].map(([bx, by], i) => (
        <rect
          key={`af-gate-stone-${i}`}
          x={bx}
          y={by}
          width={i % 2 === 0 ? 18 : 13}
          height="9"
          rx="1.5"
          fill={i % 3 === 0 ? '#6e3422' : '#c0714f'}
          opacity="0.7"
        />
      ))}

      {/* Central weathered dark-stone arch doorway */}
      <path
        d="M 744 282 L 744 218 A 56 56 0 0 1 856 218 L 856 282 Z"
        fill="#3a2a24"
        stroke="#1d2433"
        strokeWidth="2.2"
      />
      {/* Inner recessed sunlit hill view inside arch */}
      <path
        d="M 758 282 L 758 224 A 42 42 0 0 1 842 224 L 842 282 Z"
        fill="#533f36"
      />
      <path
        d="M 762 282 L 762 246 Q 800 226 838 246 L 838 282 Z"
        fill="#6ea85c"
        opacity="0.55"
      />

      {/* Arch voussoir stone wedges */}
      <path
        d="M 738 218 A 62 62 0 0 1 862 218"
        fill="none"
        stroke="#c9805b"
        strokeWidth="10"
        strokeDasharray="16 5"
      />
      <path
        d="M 738 218 A 62 62 0 0 1 862 218"
        fill="none"
        stroke="#1d2433"
        strokeWidth="1.6"
      />

      {/* Moss & fern tufts clinging to crumbling top */}
      {[
        [724, 114, 12], [776, 91, 14], [834, 98, 12], [892, 130, 15], [692, 132, 11],
      ].map(([mx, my, mr], i) => (
        <g key={`af-moss-${i}`}>
          <ellipse cx={mx} cy={my} rx={mr} ry="6" fill="#4f8f46" />
          <ellipse cx={mx - 4} cy={my - 2} rx={mr * 0.6} ry="4" fill="#71b45a" />
        </g>
      ))}
    </g>

    {/* Lush foreground grassy slope */}
    <path
      d="M 0 282 Q 360 264 680 278 L 920 278 Q 1240 266 1600 288 L 1600 400 L 0 400 Z"
      fill="url(#afHillFront)"
      stroke="#274f31"
      strokeWidth="1.8"
    />

    {/* Winding stone path leading up the grassy hillside to Porta de Santiago */}
    <path
      d="M 756 282 C 742 316, 650 330, 610 400 L 835 400 C 815 340, 845 316, 846 282 Z"
      fill="url(#afPath)"
      stroke="#8d7856"
      strokeWidth="1.8"
    />
    {/* Cobblestones & stepping slabs along path */}
    {[
      [764, 304, 34, 9], [802, 318, 28, 9], [732, 338, 38, 10],
      [780, 356, 40, 11], [692, 368, 44, 12], [750, 384, 48, 12],
    ].map(([sx, sy, sw, sh], i) => (
      <ellipse
        key={`af-step-${i}`}
        cx={sx}
        cy={sy}
        rx={sw * 0.5}
        ry={sh * 0.5}
        fill="#b8a178"
        stroke="#7a6646"
        strokeWidth="1.1"
        opacity="0.7"
      />
    ))}

    {/* Winding side stone steps on the right hill path leading toward Old Brass Spyglass */}
    <path
      d="M 1130 274 Q 1200 282 1265 298 L 1255 322 Q 1185 304 1118 294 Z"
      fill="#cbb691"
      stroke="#7d6a49"
      strokeWidth="1.5"
    />

    {/* ── Old Cast-Iron Cannons Lined Up in Front ── */}
    {[
      { x: 465, y: 274, dir: 1 },
      { x: 582, y: 276, dir: 1 },
      { x: 998, y: 276, dir: -1 },
    ].map((c, i) => (
      <g key={`af-cannon-${i}`} transform={`translate(${c.x}, ${c.y}) scale(${c.dir}, 1)`}>
        <ellipse cx="0" cy="24" rx="34" ry="7" fill="#2c5330" opacity="0.32" />
        {/* Wooden carriage */}
        <path d="M -22 10 L 18 10 L 24 22 L -20 22 Z" fill="#6f4b2e" stroke="#1d2433" strokeWidth="1.7" />
        {/* Heavy dark-iron cannon barrel */}
        <path d="M -28 2 L 32 -6 L 34 8 L -28 14 Z" fill="#3a3d42" stroke="#1d2433" strokeWidth="1.9" />
        <ellipse cx="33" cy="1" rx="3.5" ry="7.2" fill="#26282b" stroke="#1d2433" strokeWidth="1.4" />
        <circle cx="-30" cy="8" r="5" fill="#4f545c" stroke="#1d2433" strokeWidth="1.5" />
        {/* Highlight along barrel */}
        <line x1="-22" y1="3" x2="26" y2="-3" stroke="#7c828c" strokeWidth="2" opacity="0.7" />
        {/* Wooden spoked wheels */}
        <circle cx="-12" cy="20" r="10" fill="#593a21" stroke="#1d2433" strokeWidth="1.8" />
        <circle cx="-12" cy="20" r="3" fill="#2d2d2d" />
        <circle cx="14" cy="20" r="10" fill="#593a21" stroke="#1d2433" strokeWidth="1.8" />
        <circle cx="14" cy="20" r="3" fill="#2d2d2d" />
      </g>
    ))}

    {/* Stacked cannonball pyramid beside the left cannons */}
    <g transform="translate(505, 294)">
      <circle cx="0" cy="0" r="6" fill="#35383e" stroke="#1d2433" strokeWidth="1.2" />
      <circle cx="12" cy="0" r="6" fill="#35383e" stroke="#1d2433" strokeWidth="1.2" />
      <circle cx="6" cy="-9" r="6" fill="#484d56" stroke="#1d2433" strokeWidth="1.2" />
    </g>

    {/* Wooden crate stack near the right hill path */}
    <g transform="translate(1038, 272)">
      <rect x="0" y="0" width="34" height="24" rx="2" fill="#a87643" stroke="#1d2433" strokeWidth="1.5" />
      <line x1="0" y1="12" x2="34" y2="12" stroke="#6e4926" strokeWidth="1.4" />
      <line x1="4" y1="2" x2="30" y2="22" stroke="#6e4926" strokeWidth="1.2" />
    </g>

    {/* Historic plaque signboard */}
    <g transform="translate(918, 274)">
      <rect x="10" y="0" width="5" height="26" fill="#5d3f28" stroke="#1d2433" strokeWidth="1.2" />
      <rect x="0" y="-16" width="26" height="18" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.4" />
      <line x1="4" y1="-10" x2="22" y2="-10" stroke="#8d462e" strokeWidth="2" />
      <line x1="4" y1="-5" x2="18" y2="-5" stroke="#1d2433" strokeWidth="1.4" opacity="0.6" />
    </g>

    {/* Strolling visitors */}
    {[
      { x: 672, y: 312, shirt: '#e2552d' },
      { x: 874, y: 306, shirt: '#0f7c8c' },
      { x: 302, y: 298, shirt: '#e8a317' },
    ].map((p, i) => (
      <g key={`af-person-${i}`} transform={`translate(${p.x}, ${p.y})`}>
        <ellipse cx="0" cy="18" rx="7" ry="2.5" fill="#2c5330" opacity="0.3" />
        <line x1="-2.5" y1="9" x2="-3.5" y2="17" stroke="#2c3340" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="2.5" y1="9" x2="3.5" y2="17" stroke="#2c3340" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="-5" y="-5" width="10" height="14" rx="3" fill={p.shirt} stroke="#1d2433" strokeWidth="1.2" />
        <circle cx="0" cy="-10" r="4.8" fill="#f1c7a1" stroke="#1d2433" strokeWidth="1.2" />
      </g>
    ))}

    {/* Sleeping ginger cat tucked by the right wall base */}
    <g transform="translate(952, 294)">
      <ellipse cx="0" cy="0" rx="10" ry="6" fill="#d98744" stroke="#1d2433" strokeWidth="1.2" />
      <circle cx="-7" cy="-3" r="4" fill="#d98744" stroke="#1d2433" strokeWidth="1.1" />
      <path d="M 8 2 Q 15 4 12 -3" fill="none" stroke="#d98744" strokeWidth="2.5" strokeLinecap="round" />
    </g>

    {/* Scattered grassy hill tufts & pebbles */}
    {[
      [140, 326], [260, 344], [356, 304], [430, 340], [520, 355],
      [965, 348], [1120, 336], [1260, 350], [1390, 324], [1500, 344],
    ].map(([gx, gy], i) => (
      <path
        key={`af-tuft-${i}`}
        d={`M ${gx - 8} ${gy} L ${gx - 4} ${gy - 9} L ${gx} ${gy - 2} L ${gx + 4} ${gy - 11} L ${gx + 8} ${gy}`}
        fill="none"
        stroke="#2f6e36"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}

    {/* Left & right big leafy foreground framing trees */}
    <g transform="translate(90, 290)">
      <rect x="-12" y="-75" width="24" height="105" rx="5" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="0" cy="-98" rx="74" ry="44" fill="#2f7d41" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="32" cy="-108" rx="46" ry="30" fill="#469952" />
    </g>
    <g transform="translate(1395, 292)">
      <rect x="-14" y="-85" width="28" height="118" rx="5" fill="#5e3e24" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="-12" cy="-105" rx="82" ry="48" fill="#2f7d41" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="22" cy="-118" rx="54" ry="34" fill="#4fa35a" />
    </g>

    {/* Ancient banyan aerial roots near Old Brass Spyglass spot (x=1198, y=269) */}
    <g stroke="#6e4b2c" strokeWidth="3.5" fill="none" strokeLinecap="round">
      <path d="M 1226 196 Q 1218 240 1208 278" />
      <path d="M 1244 202 Q 1240 245 1236 286" />
      <path d="M 1262 208 Q 1255 248 1254 282" />
    </g>

    {/* Small bushes on the foreground left & right */}
    {[
      [212, 304, 34], [385, 312, 26], [532, 302, 22], [1162, 286, 26], [1295, 314, 36], [1525, 306, 38],
    ].map(([bx, by, br], i) => (
      <g key={`af-bush-${i}`}>
        <ellipse cx={bx} cy={by} rx={br} ry={br * 0.56} fill={i % 2 === 0 ? '#317c3e' : '#3d8f49'} stroke="#1d2433" strokeWidth="1.4" />
        <ellipse cx={bx - br * 0.25} cy={by - br * 0.16} rx={br * 0.5} ry={br * 0.3} fill="#66b35f" opacity="0.65" />
      </g>
    ))}
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   2. CHRIST CHURCH & DUTCH SQUARE — Late-afternoon sky, deep red square,
      church with white cross on roof, red clock tower, red colonial
      buildings, white fountain in middle, colourful flower trishaws
   ────────────────────────────────────────────────────────────────────────── */
const DutchSquareBackdrop: React.FC = () => (
  <svg
    viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
    className="block w-full h-full"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="dsSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6c8fc7" />
        <stop offset="38%" stopColor="#e8a77b" />
        <stop offset="76%" stopColor="#f6c78d" />
        <stop offset="100%" stopColor="#fde3b6" />
      </linearGradient>
      <linearGradient id="dsRedWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b9412e" />
        <stop offset="100%" stopColor="#942d20" />
      </linearGradient>
      <linearGradient id="dsRedDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9e3223" />
        <stop offset="100%" stopColor="#7a2217" />
      </linearGradient>
      <linearGradient id="dsPlaza" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c97b62" />
        <stop offset="100%" stopColor="#b1644d" />
      </linearGradient>
    </defs>

    {/* Late-afternoon warm golden-apricot sky */}
    <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#dsSky)" />

    {/* Low golden afternoon sun */}
    <circle cx="235" cy="112" r="58" fill="#ffe6a3" opacity="0.38" />
    <circle cx="235" cy="112" r="32" fill="#ffd97d" opacity="0.9" />

    {/* Rose-gold sunset clouds */}
    {[
      { x: 420, y: 78, s: 1.0 },
      { x: 880, y: 66, s: 1.15 },
      { x: 1320, y: 92, s: 0.95 },
    ].map((c, i) => (
      <g key={`ds-cloud-${i}`} transform={`translate(${c.x}, ${c.y}) scale(${c.s})`}>
        <ellipse cx="0" cy="12" rx="64" ry="13" fill="#ffe9d1" opacity="0.82" />
        <ellipse cx="-24" cy="4" rx="28" ry="12" fill="#fff2df" opacity="0.85" />
        <ellipse cx="18" cy="2" rx="34" ry="14" fill="#ffe2c2" opacity="0.8" />
      </g>
    ))}

    {/* Background leafy rain tree canopies peeking behind red rooftops */}
    {[
      { x: 118, y: 185, r: 58 },
      { x: 902, y: 176, r: 46 },
      { x: 1370, y: 172, r: 68 },
      { x: 1520, y: 186, r: 56 },
    ].map((t, i) => (
      <ellipse key={`ds-canopy-${i}`} cx={t.x} cy={t.y} rx={t.r} ry={t.r * 0.56} fill="#396c3f" stroke="#1d2433" strokeWidth="1.4" />
    ))}

    {/* ── LEFT COLONIAL BUILDING: The Stadthuys (Deep Terracotta Red) ── */}
    <g id="stadthuys-left">
      <rect x="0" y="138" width="446" height="132" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="2" />
      <polygon points="0,138 452,138 430,104 0,104" fill="#6f2017" stroke="#1d2433" strokeWidth="2" />
      {/* White roof trim & balcony cornice */}
      <rect x="0" y="136" width="446" height="7" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
      <rect x="0" y="200" width="446" height="6" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.1" />
      {/* Upper & lower rows of Dutch white-trimmed louvered windows */}
      {[34, 96, 158, 220, 282, 344, 400].map((wx, i) => (
        <g key={`ds-lw-${i}`}>
          <rect x={wx} y="154" width="34" height="36" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.4" />
          <rect x={wx + 5} y="158" width="24" height="28" fill="#5e241b" />
          <line x1={wx + 17} y1="158" x2={wx + 17} y2="186" stroke="#fbf4e4" strokeWidth="1.4" />
          {i % 2 === 0 ? (
            <path d={`M ${wx} 270 L ${wx} 230 A 17 17 0 0 1 ${wx + 34} 230 L ${wx + 34} 270 Z`} fill="#4d1d17" stroke="#fbf4e4" strokeWidth="2.5" />
          ) : (
            <rect x={wx + 2} y="218" width="30" height="34" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.4" />
          )}
        </g>
      ))}
    </g>

    {/* ── CENTRE-LEFT: Christ Church Melaka (Deep Red + Crisp White Roof Cross) ── */}
    <g id="christ-church">
      <rect x="478" y="152" width="368" height="122" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="2.2" />
      {/* Iconic terracotta church roof & stepped front gable */}
      <polygon points="462,154 662,102 862,154" fill="#7d2318" stroke="#1d2433" strokeWidth="2.2" />
      <polygon points="560,154 662,92 764,154" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="2.2" />
      {/* White gable border & round medallion */}
      <polyline points="560,154 662,92 764,154" fill="none" stroke="#fbf4e4" strokeWidth="5" />
      <circle cx="662" cy="134" r="14" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.5" />
      <text x="662" y="138" textAnchor="middle" fill="#9e3223" fontSize="9" fontWeight="900">1753</text>

      {/* Small bell cupola */}
      <rect x="646" y="76" width="32" height="22" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="1.8" />
      <polygon points="642,76 662,62 682,76" fill="#732016" stroke="#1d2433" strokeWidth="1.6" />

      {/* Crisp iconic WHITE CROSS on top of Christ Church roof */}
      <g id="white-roof-cross" transform="translate(662, 42)">
        <rect x="-3.5" y="-12" width="7" height="34" rx="1" fill="#ffffff" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="-12" y="-3" width="24" height="7" rx="1" fill="#ffffff" stroke="#1d2433" strokeWidth="1.4" />
      </g>

      {/* Church facade white arched windows & double doorway */}
      <rect x="478" y="152" width="368" height="7" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
      {[512, 558, 766, 812].map((wx, i) => (
        <path
          key={`ds-cw-${i}`}
          d={`M ${wx - 14} 238 L ${wx - 14} 196 A 14 14 0 0 1 ${wx + 14} 196 L ${wx + 14} 238 Z`}
          fill="#fbf4e4"
          stroke="#1d2433"
          strokeWidth="1.6"
        />
      ))}
      {/* Central arched doors */}
      <path d="M 628 274 L 628 208 A 34 34 0 0 1 696 208 L 696 274 Z" fill="#5e1f17" stroke="#fbf4e4" strokeWidth="5" />
      <line x1="662" y1="176" x2="662" y2="274" stroke="#1d2433" strokeWidth="2" />
      {/* White pilasters */}
      {[490, 594, 728, 834].map((px, i) => (
        <rect key={`ds-pil-${i}`} x={px - 5} y="160" width="10" height="114" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" opacity="0.92" />
      ))}
    </g>

    {/* ── Low red connecting garden wall ── */}
    <rect x="846" y="218" width="110" height="54" fill="url(#dsRedDark)" stroke="#1d2433" strokeWidth="1.8" />
    <rect x="846" y="214" width="110" height="6" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />

    {/* ── CENTRE-RIGHT: Tan Beng Swee Red Clock Tower (1886) ── */}
    <g id="red-clock-tower">
      <rect x="962" y="130" width="124" height="144" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="2.2" />
      <rect x="974" y="88" width="100" height="44" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="2.1" />
      {/* White cornice ledges (Clock Tower Pigeon perches around y=153, x=1026) */}
      <rect x="956" y="128" width="136" height="8" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.5" />
      <rect x="958" y="162" width="132" height="6" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
      <rect x="958" y="212" width="132" height="6" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
      {/* Roof cupola & finial */}
      <polygon points="966,88 1024,52 1082,88" fill="#6f2017" stroke="#1d2433" strokeWidth="2" />
      <line x1="1024" y1="52" x2="1024" y2="32" stroke="#1d2433" strokeWidth="2.4" />
      <circle cx="1024" cy="30" r="4" fill="#e8a317" stroke="#1d2433" strokeWidth="1.2" />
      {/* White clock face */}
      <circle cx="1024" cy="110" r="18" fill="#ffffff" stroke="#1d2433" strokeWidth="2" />
      <line x1="1024" y1="110" x2="1024" y2="98" stroke="#1d2433" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="1024" y1="110" x2="1034" y2="112" stroke="#1d2433" strokeWidth="2" strokeLinecap="round" />
      <circle cx="1024" cy="110" r="2.2" fill="#9e3223" />
      {/* Arched doorway & windows */}
      <path d="M 1002 274 L 1002 232 A 22 22 0 0 1 1046 232 L 1046 274 Z" fill="#4f1c16" stroke="#fbf4e4" strokeWidth="4" />
      <rect x="1008" y="178" width="32" height="24" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.4" />
      <rect x="1014" y="182" width="20" height="16" fill="#5e241b" />
    </g>

    {/* ── RIGHT COLONIAL BUILDING: Deep Red Museum Wing ── */}
    <g id="colonial-right">
      <rect x="1104" y="148" width="496" height="126" fill="url(#dsRedWall)" stroke="#1d2433" strokeWidth="2" />
      <polygon points="1096,148 1600,148 1600,114 1118,114" fill="#6f2017" stroke="#1d2433" strokeWidth="2" />
      <rect x="1104" y="146" width="496" height="7" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
      {[1140, 1212, 1284, 1356, 1428, 1500, 1564].map((wx, i) => (
        <g key={`ds-rw-${i}`}>
          <rect x={wx} y="166" width="32" height="36" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.4" />
          <rect x={wx + 5} y="170" width="22" height="28" fill="#5e241b" />
          <path d={`M ${wx} 274 L ${wx} 236 A 16 16 0 0 1 ${wx + 32} 236 L ${wx + 32} 274 Z`} fill="#4d1d17" stroke="#fbf4e4" strokeWidth="2.5" />
        </g>
      ))}
    </g>

    {/* ── OPEN TERRACOTTA RED DUTCH SQUARE PLAZA ── */}
    <rect x="0" y="272" width={SCENE_WIDTH} height="128" fill="url(#dsPlaza)" stroke="#5c281c" strokeWidth="1.8" />
    {/* Perspective flagstone lines */}
    {Array.from({ length: 20 }).map((_, i) => (
      <line
        key={`ds-grid-x-${i}`}
        x1={i * 88}
        y1="272"
        x2={i * 102 - 120}
        y2="400"
        stroke="#8d4634"
        strokeWidth="1.1"
        opacity="0.35"
      />
    ))}
    {[300, 330, 366].map((gy, i) => (
      <line key={`ds-grid-y-${i}`} x1="0" y1={gy} x2={SCENE_WIDTH} y2={gy} stroke="#8d4634" strokeWidth="1.1" opacity="0.35" />
    ))}

    {/* ── CENTREPIECE PLAZA: White Queen Victoria Marble Fountain (1904) ── */}
    <g id="victoria-fountain" transform="translate(800, 290)">
      <ellipse cx="0" cy="18" rx="68" ry="15" fill="#703526" opacity="0.35" />
      {/* Base octagonal white stone rim */}
      <ellipse cx="0" cy="10" rx="58" ry="14" fill="#ebe4d7" stroke="#1d2433" strokeWidth="1.8" />
      <ellipse cx="0" cy="5" rx="48" ry="10" fill="#7cc1d6" stroke="#1d2433" strokeWidth="1.4" />
      {/* Tiered white carved column */}
      <rect x="-12" y="-32" width="24" height="38" rx="4" fill="#f7f3eb" stroke="#1d2433" strokeWidth="1.6" />
      <ellipse cx="0" cy="-22" rx="28" ry="7" fill="#fffdf8" stroke="#1d2433" strokeWidth="1.5" />
      <ellipse cx="0" cy="-40" rx="18" ry="5" fill="#fffdf8" stroke="#1d2433" strokeWidth="1.5" />
      <circle cx="0" cy="-50" r="6" fill="#f5f0e5" stroke="#1d2433" strokeWidth="1.4" />
      {/* Sparkling fountain water arcs */}
      <path d="M 0 -52 Q -14 -48 -18 -24 M 0 -52 Q 14 -48 18 -24 M -22 -22 Q -38 -14 -38 6 M 22 -22 Q 38 -14 38 6" fill="none" stroke="#c8f0ff" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
    </g>

    {/* ── COLOURFUL FLOWER-DECORATED TRISHAWS (BECA) ── */}
    {[
      { x: 355, y: 292, hood: '#e25596', accent: '#f6d13c', dir: 1 },
      { x: 1218, y: 296, hood: '#16969e', accent: '#f46d91', dir: -1 },
      { x: 1365, y: 312, hood: '#e8a317', accent: '#e2466e', dir: -1 },
    ].map((tr, i) => (
      <g key={`ds-trishaw-${i}`} transform={`translate(${tr.x}, ${tr.y}) scale(${tr.dir}, 1)`}>
        <ellipse cx="0" cy="22" rx="48" ry="9" fill="#6b2e21" opacity="0.32" />
        {/* Big spoked wheels */}
        <circle cx="-26" cy="14" r="14" fill="none" stroke="#1d2433" strokeWidth="3" />
        <circle cx="-26" cy="14" r="10" fill="none" stroke="#fbf4e4" strokeWidth="1.2" />
        <circle cx="24" cy="14" r="14" fill="none" stroke="#1d2433" strokeWidth="3" />
        <circle cx="24" cy="14" r="10" fill="none" stroke="#fbf4e4" strokeWidth="1.2" />
        {/* Passenger seat & canopy */}
        <path d="M -32 10 L 8 10 L 14 -14 L -30 -14 Z" fill={tr.hood} stroke="#1d2433" strokeWidth="1.8" />
        <path d="M -36 -14 Q -10 -44 16 -14 Z" fill={tr.hood} stroke="#1d2433" strokeWidth="1.8" />
        {/* Rider bike rear frame */}
        <line x1="8" y1="8" x2="26" y2="14" stroke="#1d2433" strokeWidth="2.4" />
        <line x1="20" y1="-2" x2="24" y2="14" stroke="#1d2433" strokeWidth="2.4" />
        <rect x="16" y="-6" width="12" height="5" rx="2" fill="#3a2d28" stroke="#1d2433" strokeWidth="1.1" />
        {/* Bursting flower garlands */}
        {[-28, -18, -8, 2, 12, -24, -12, 0].map((fx, fi) => (
          <circle
            key={`fl-${fi}`}
            cx={fx}
            cy={fi < 5 ? -14 : -26}
            r={fi % 2 === 0 ? 5.2 : 4.2}
            fill={fi % 3 === 0 ? '#ff6ea5' : fi % 3 === 1 ? tr.accent : '#fff59d'}
            stroke="#1d2433"
            strokeWidth="0.9"
          />
        ))}
      </g>
    ))}

    {/* Heritage wrought-iron lamp posts & potted bougainvillea */}
    {[175, 535, 922, 1110, 1485].map((lx, i) => (
      <g key={`ds-lamp-${i}`} transform={`translate(${lx}, 272)`}>
        <rect x="-3" y="-68" width="6" height="68" fill="#232c38" />
        <ellipse cx="0" cy="-70" rx="8" ry="10" fill="#ffe89c" stroke="#1d2433" strokeWidth="1.4" opacity="0.92" />
      </g>
    ))}

    {/* Potted terracotta bougainvillea bushes */}
    {[222, 474, 875, 1122].map((px, i) => (
      <g key={`ds-pot-${i}`} transform={`translate(${px}, 280)`}>
        <polygon points="-10,0 10,0 8,16 -8,16" fill="#9e3e28" stroke="#1d2433" strokeWidth="1.4" />
        <ellipse cx="0" cy="-8" rx="14" ry="11" fill="#367a42" stroke="#1d2433" strokeWidth="1.3" />
        <circle cx="-6" cy="-11" r="4" fill="#e64b91" />
        <circle cx="5" cy="-7" r="4.5" fill="#e64b91" />
        <circle cx="1" cy="-14" r="3.5" fill="#f58dc0" />
      </g>
    ))}

    {/* Strolling tourists around the plaza */}
    {[
      { x: 650, y: 318, shirt: '#0f7c8c' },
      { x: 696, y: 326, shirt: '#f0b429' },
      { x: 966, y: 312, shirt: '#2f8f4e' },
      { x: 1085, y: 322, shirt: '#5b67ca' },
    ].map((p, i) => (
      <g key={`ds-person-${i}`} transform={`translate(${p.x}, ${p.y})`}>
        <ellipse cx="0" cy="18" rx="7" ry="2.5" fill="#6b2e21" opacity="0.28" />
        <line x1="-2.5" y1="9" x2="-3.5" y2="17" stroke="#2c3340" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="2.5" y1="9" x2="3.5" y2="17" stroke="#2c3340" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="-5" y="-5" width="10" height="14" rx="3" fill={p.shirt} stroke="#1d2433" strokeWidth="1.2" />
        <circle cx="0" cy="-10" r="4.8" fill="#f1c7a1" stroke="#1d2433" strokeWidth="1.2" />
      </g>
    ))}

    {/* Red colonial pillar mailbox & sleeping cat */}
    <g transform="translate(115, 290)">
      <rect x="-8" y="-26" width="16" height="32" rx="4" fill="#c72e28" stroke="#1d2433" strokeWidth="1.5" />
      <rect x="-6" y="-18" width="12" height="3" fill="#1d2433" />
    </g>
    <g transform="translate(508, 296)">
      <ellipse cx="0" cy="0" rx="10" ry="6" fill="#d99a5b" stroke="#1d2433" strokeWidth="1.2" />
      <circle cx="7" cy="-3" r="4" fill="#d99a5b" stroke="#1d2433" strokeWidth="1.1" />
    </g>
  </svg>
);

/* ──────────────────────────────────────────────────────────────────────────
   3. JONKER WALK HERITAGE STREET — Evening sky with glowing red lanterns,
      colourful 2-storey Peranakan shophouses, night-market food stalls,
      people walking, Melaka River with bridge at right end.
      NO CHURCH in this scene!
   ────────────────────────────────────────────────────────────────────────── */
const JonkerWalkBackdrop: React.FC = () => {
  const shophouses = [
    { x: 0, w: 145, wall: '#e49f55', trim: '#fbf4e4', shutter: '#246f6a', gable: '#c74c3c' },
    { x: 145, w: 155, wall: '#4a9b8e', trim: '#f8e9cb', shutter: '#a83c34', gable: '#266d66' },
    { x: 300, w: 148, wall: '#d9767a', trim: '#fbf4e4', shutter: '#2e6e50', gable: '#9c3b46' },
    { x: 448, w: 162, wall: '#ebd384', trim: '#fbf4e4', shutter: '#2c5c8a', gable: '#b57b30' },
    { x: 610, w: 154, wall: '#6687b5', trim: '#f9eed4', shutter: '#b84232', gable: '#35547a' },
    { x: 764, w: 148, wall: '#cf6f4e', trim: '#fbf4e4', shutter: '#2e7d5d', gable: '#8f3822' },
    { x: 912, w: 152, wall: '#78a87e', trim: '#fbf4e4', shutter: '#9e3e2d', gable: '#3c6e46' },
    { x: 1064, w: 132, wall: '#e0a96b', trim: '#fbf4e4', shutter: '#1f5e78', gable: '#a84735' },
  ];

  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      className="block w-full h-full"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="jwSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c2444" />
          <stop offset="55%" stopColor="#353d68" />
          <stop offset="100%" stopColor="#6c4d69" />
        </linearGradient>
        <linearGradient id="jwRiver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#263f66" />
          <stop offset="100%" stopColor="#172742" />
        </linearGradient>
        <radialGradient id="jwLanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffcf6b" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ff5f36" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Evening twilight sky */}
      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="url(#jwSky)" />

      {/* Crescent moon & gentle twinkling stars */}
      <circle cx="1430" cy="64" r="22" fill="#ffe9a6" />
      <circle cx="1439" cy="58" r="19" fill="#21294b" />
      {[
        [110, 42], [290, 34], [520, 52], [740, 38], [950, 48],
        [1170, 36], [1280, 62], [1340, 28], [1510, 44], [1560, 82],
      ].map(([sx, sy], i) => (
        <circle key={`jw-star-${i}`} cx={sx} cy={sy} r={i % 2 === 0 ? 2 : 1.4} fill="#fff3c4" opacity="0.88" />
      ))}

      {/* ── Colourful Two-Storey Peranakan Shophouses (NO church) ── */}
      {shophouses.map((sh, i) => (
        <g key={`jw-shop-${i}`}>
          {/* Roofline */}
          <rect x={sh.x} y={108 + (i % 2) * 8} width={sh.w} height={24} fill={sh.gable} stroke="#1d2433" strokeWidth="1.8" />
          {/* Ornate Peranakan stepped gable */}
          <path
            d={`M ${sh.x + sh.w * 0.25} ${112 + (i % 2) * 8} Q ${sh.x + sh.w * 0.5} ${86 + (i % 2) * 6} ${sh.x + sh.w * 0.75} ${112 + (i % 2) * 8}`}
            fill={sh.wall}
            stroke={sh.trim}
            strokeWidth="3"
          />
          {/* Main 2-storey facade */}
          <rect x={sh.x} y={128 + (i % 2) * 8} width={sh.w} height={154 - (i % 2) * 8} fill={sh.wall} stroke="#1d2433" strokeWidth="1.8" />
          {/* Decorative porcelain tile frieze band */}
          <rect x={sh.x + 4} y={136 + (i % 2) * 8} width={sh.w - 8} height={9} fill={sh.trim} opacity="0.88" />
          <line x1={sh.x} y1={206} x2={sh.x + sh.w} y2={206} stroke={sh.trim} strokeWidth="5" />
          {/* Upper floor louvered wooden shutters with warm golden evening windows */}
          {[0.24, 0.72].map((frac, wi) => {
            const wx = sh.x + sh.w * frac - 16;
            const wy = 154 + (i % 2) * 6;
            return (
              <g key={`jw-win-${i}-${wi}`}>
                <rect x={wx} y={wy} width="32" height="38" rx="2" fill="#f7c86b" stroke="#1d2433" strokeWidth="1.4" />
                <rect x={wx - 10} y={wy} width="10" height="38" fill={sh.shutter} stroke="#1d2433" strokeWidth="1.2" />
                <rect x={wx + 32} y={wy} width="10" height="38" fill={sh.shutter} stroke="#1d2433" strokeWidth="1.2" />
                <line x1={wx + 16} y1={wy} x2={wx + 16} y2={wy + 38} stroke="#63401f" strokeWidth="1.2" />
              </g>
            );
          })}
          {/* Ground floor five-foot-way arched doorways glowing warmly */}
          <rect x={sh.x + 14} y={216} width={sh.w - 28} height={66} rx="8" fill="#4f2d21" stroke={sh.trim} strokeWidth="3" />
          <rect x={sh.x + 24} y={224} width={sh.w - 48} height="48" fill="#f6c468" opacity="0.45" />
        </g>
      ))}

      {/* ── RIGHT END: Melaka River & Arched Chinatown Bridge ── */}
      <g id="melaka-river-end">
        {/* Distant low evening riverfront buildings behind bridge (NOT a church) */}
        <rect x="1210" y="178" width="120" height="72" fill="#4b4768" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="1350" y="168" width="140" height="82" fill="#5e4b62" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="1490" y="186" width="110" height="64" fill="#3f4663" stroke="#1d2433" strokeWidth="1.4" />
        {/* Warm window specks across the river */}
        {[1232, 1272, 1378, 1418, 1456, 1525].map((rx, i) => (
          <rect key={`jw-rwin-${i}`} x={rx} y={200 + (i % 2) * 14} width="14" height="16" fill="#ffd16e" opacity="0.72" />
        ))}

        {/* Stone riverbank promenade */}
        <rect x="1196" y="246" width="404" height="18" fill="#8b7d6f" stroke="#1d2433" strokeWidth="1.6" />
        {/* Shimmering evening Melaka River */}
        <rect x="1196" y="264" width="404" height="136" fill="url(#jwRiver)" />
        {/* Warm lantern & window reflections on water */}
        {[
          [1240, 290, 62], [1345, 312, 86], [1460, 298, 54], [1518, 336, 70], [1282, 344, 48],
        ].map(([rx, ry, rw], i) => (
          <ellipse key={`jw-ref-${i}`} cx={rx} cy={ry} rx={rw * 0.5} ry="4" fill={i % 2 === 0 ? '#f69e4c' : '#ffd573'} opacity="0.28" />
        ))}

        {/* Arched heritage Chinatown footbridge spanning the Melaka River */}
        <g id="river-bridge">
          <path d="M 1198 258 Q 1340 206 1500 258 L 1500 270 Q 1340 220 1198 270 Z" fill="#b84a3c" stroke="#1d2433" strokeWidth="2" />
          {/* Bridge iron railing */}
          <path d="M 1204 244 Q 1340 192 1494 244" fill="none" stroke="#fbf4e4" strokeWidth="2.4" />
          {[1232, 1272, 1312, 1352, 1392, 1432, 1468].map((bx, i) => {
            const t = (bx - 1204) / 290;
            const by = 244 - Math.sin(t * Math.PI) * 28;
            return <circle key={`jw-bl-${i}`} cx={bx} cy={by} r="3.5" fill="#ffe184" />;
          })}
        </g>

        {/* Riverside wrought-iron rail & glowing bollard lamp */}
        <line x1="1196" y1="234" x2="1200" y2="268" stroke="#1d2433" strokeWidth="3" />
        <circle cx="1196" cy="222" r="8" fill="#ffe492" stroke="#1d2433" strokeWidth="1.4" />
        <circle cx="1196" cy="222" r="26" fill="url(#jwLanternGlow)" />
      </g>

      {/* ── Narrow heritage brick street lane ── */}
      <rect x="0" y="278" width="1196" height="122" fill="#4b3f43" stroke="#1d2433" strokeWidth="1.6" />
      <rect x="0" y="278" width="1196" height="10" fill="#705d5c" />
      {/* Warm street pavement glow under stalls */}
      {[180, 410, 690, 940].map((gx, i) => (
        <ellipse key={`jw-sglow-${i}`} cx={gx} cy="322" rx="95" ry="28" fill="#ffb84d" opacity="0.14" />
      ))}

      {/* ── Strung Glowing Red Lanterns Across the Street ── */}
      <path d="M 0 116 Q 280 176 560 124 Q 840 182 1190 122" fill="none" stroke="#1d2433" strokeWidth="2.2" />
      {[
        { x: 64, y: 134 }, { x: 146, y: 150 }, { x: 242, y: 162 }, { x: 344, y: 160 },
        { x: 446, y: 144 }, { x: 548, y: 128 }, { x: 650, y: 148 }, { x: 786, y: 154 },
        { x: 904, y: 158 }, { x: 1018, y: 150 }, { x: 1126, y: 132 },
      ].map((l, i) => (
        <g key={`jw-lantern-${i}`} transform={`translate(${l.x}, ${l.y})`}>
          <circle cx="0" cy="14" r="34" fill="url(#jwLanternGlow)" />
          <line x1="0" y1="-6" x2="0" y2="2" stroke="#1d2433" strokeWidth="1.4" />
          <ellipse cx="0" cy="14" rx="11" ry="12" fill="#d83c2b" stroke="#1d2433" strokeWidth="1.4" />
          <ellipse cx="0" cy="14" rx="5.5" ry="11.5" fill="none" stroke="#f6b24d" strokeWidth="1.1" />
          <rect x="-5" y="1" width="10" height="3.2" fill="#e8a317" stroke="#1d2433" strokeWidth="0.9" />
          <rect x="-5" y="24" width="10" height="3.2" fill="#e8a317" stroke="#1d2433" strokeWidth="0.9" />
          <line x1="0" y1="27" x2="0" y2="36" stroke="#f6b24d" strokeWidth="2" />
        </g>
      ))}

      {/* ── Night-Market Food Stalls ── */}
      {[
        { x: 110, awningA: '#e2552d', awningB: '#fbf4e4', sign: 'SATAY' },
        { x: 325, awningA: '#0f7c8c', awningB: '#fbf4e4', sign: 'CENDOL' },
        { x: 590, awningA: '#e8a317', awningB: '#fbf4e4', sign: 'KUIH' },
        { x: 865, awningA: '#c94038', awningB: '#fbf4e4', sign: 'LAKSA' },
      ].map((st, i) => (
        <g key={`jw-stall-${i}`} transform={`translate(${st.x}, 244)`}>
          {/* Wooden cart body */}
          <rect x="0" y="34" width="142" height="50" rx="3" fill="#7d4f2b" stroke="#1d2433" strokeWidth="1.8" />
          {/* Countertop */}
          <rect x="-6" y="30" width="154" height="8" rx="2" fill="#d9c39b" stroke="#1d2433" strokeWidth="1.5" />
          {/* Striped awning */}
          <rect x="-12" y="0" width="166" height="14" rx="2" fill={st.awningA} stroke="#1d2433" strokeWidth="1.6" />
          {[0, 28, 56, 84, 112, 140].map((ax, ai) => (
            <rect key={`stripe-${ai}`} x={-8 + ax} y="1" width="14" height="12" fill={st.awningB} />
          ))}
          {/* Hanging bare stall bulb glowing warmly */}
          <circle cx="71" cy="18" r="14" fill="url(#jwLanternGlow)" />
          <circle cx="71" cy="18" r="3.5" fill="#fff3b0" stroke="#1d2433" strokeWidth="0.9" />
          {/* Little stall signboard */}
          <rect x="44" y="42" width="54" height="18" rx="2" fill="#fbf4e4" stroke="#1d2433" strokeWidth="1.2" />
          <text x="71" y="54" textAnchor="middle" fill="#1d2433" fontSize="9.5" fontWeight="900">
            {st.sign}
          </text>
          {/* Side dishes / jars / stacked bowls */}
          <rect x="12" y="21" width="18" height="9" rx="2" fill="#e8d8b7" stroke="#1d2433" strokeWidth="1.1" />
          <circle cx="118" cy="24" r="6" fill="#d95f43" stroke="#1d2433" strokeWidth="1.1" />
        </g>
      ))}

      {/* Wooden crates & plastic stools tucked near stalls */}
      <g transform="translate(598, 286)">
        <rect x="0" y="0" width="32" height="20" rx="2" fill="#a87643" stroke="#1d2433" strokeWidth="1.4" />
        <line x1="0" y1="10" x2="32" y2="10" stroke="#6b4725" strokeWidth="1.2" />
      </g>

      {/* People strolling along the lively night market */}
      {[
        { x: 256, y: 312, shirt: '#e2552d' },
        { x: 282, y: 318, shirt: '#8fd3f4' },
        { x: 518, y: 310, shirt: '#e8a317' },
        { x: 545, y: 320, shirt: '#2f8f4e' },
        { x: 778, y: 316, shirt: '#0f7c8c' },
        { x: 814, y: 312, shirt: '#e66a9a' },
        { x: 1054, y: 316, shirt: '#f0b429' },
        { x: 1120, y: 310, shirt: '#6f85d4' },
      ].map((p, i) => (
        <g key={`jw-person-${i}`} transform={`translate(${p.x}, ${p.y})`}>
          <ellipse cx="0" cy="18" rx="7" ry="2.5" fill="#1d2433" opacity="0.4" />
          <line x1="-2.5" y1="9" x2="-3.5" y2="17" stroke="#222733" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="2.5" y1="9" x2="3.5" y2="17" stroke="#222733" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="-5" y="-5" width="10" height="14" rx="3" fill={p.shirt} stroke="#1d2433" strokeWidth="1.2" />
          <circle cx="0" cy="-10" r="4.8" fill="#f1c7a1" stroke="#1d2433" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  );
};

export const MelakaSceneBackdrop: React.FC<{ sceneKey: MelakaSceneKey }> = ({ sceneKey }) => {
  switch (sceneKey) {
    case 'a-famosa':
      return <AFamosaBackdrop />;
    case 'dutch-square':
      return <DutchSquareBackdrop />;
    case 'jonker-walk':
      return <JonkerWalkBackdrop />;
  }
};

/* Light foreground occlusion layer so hidden objects sit partly behind grass/foliage/stall edges */
export const MelakaSceneForeground: React.FC<{ sceneKey: MelakaSceneKey }> = ({ sceneKey }) => {
  if (sceneKey === 'a-famosa') {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Grass blades partially overlapping Iron Cannonball (520, 289) */}
        <path
          d="M 508 302 L 513 288 L 519 298 L 525 286 L 530 301"
          fill="none"
          stroke="#2d6e35"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Fern tips gently touching Old Brass Spyglass (1198, 269) */}
        <path d="M 1184 278 Q 1192 268 1198 274 Q 1204 264 1212 276" fill="none" stroke="#317c3e" strokeWidth="2.4" />
        {/* Mossy stone ledge lip */}
        <ellipse cx="795" cy="171" rx="22" ry="3.5" fill="#7c3a25" opacity="0.55" />
      </svg>
    );
  }
  if (sceneKey === 'dutch-square') {
    return (
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Silk flower leaves slightly overlapping Trishaw Pinwheel (348, 284) */}
        <circle cx="340" cy="288" r="5" fill="#ff6ea5" opacity="0.82" />
        <circle cx="358" cy="291" r="4.5" fill="#f6d13c" opacity="0.82" />
        {/* Water splash shimmer right in front of Copper Fountain Coin (800, 279) */}
        <path d="M 786 286 Q 800 280 814 286" fill="none" stroke="#e4f7ff" strokeWidth="2" opacity="0.8" />
      </svg>
    );
  }
  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Stall lip slightly cradling Bowl of Cendol (391, 284) */}
      <rect x="374" y="290" width="34" height="5" rx="1" fill="#d9c39b" opacity="0.72" />
      {/* Bridge underside shadow near Melaka River Sampan (1316, 274) */}
      <path d="M 1296 280 Q 1316 276 1336 280" fill="none" stroke="#1e3150" strokeWidth="2.5" opacity="0.75" />
    </svg>
  );
};

/* Compact crisp postcard illustration for the Results Modal & Passport Souvenirs section */
export const MelakaSouvenirIllustration: React.FC<{
  sceneKey: MelakaSceneKey | null;
  attractionName: string;
}> = ({ sceneKey, attractionName }) => {
  if (sceneKey === 'a-famosa') {
    return (
      <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
        <rect width="240" height="120" fill="#7ec8ed" />
        <circle cx="198" cy="26" r="14" fill="#ffe17d" />
        <path d="M 0 82 Q 60 54 120 68 Q 180 48 240 76 L 240 120 L 0 120 Z" fill="#5da65e" />
        <path d="M 78 96 L 78 38 L 96 34 L 112 24 L 130 24 L 146 34 L 162 38 L 162 96 Z" fill="#9c4f35" stroke="#1d2433" strokeWidth="2" />
        <path d="M 100 96 L 100 66 A 20 20 0 0 1 140 66 L 140 96 Z" fill="#3a2a24" stroke="#1d2433" strokeWidth="1.8" />
        <path d="M 0 94 Q 120 84 240 98 L 240 120 L 0 120 Z" fill="#76b860" />
        <rect x="44" y="88" width="24" height="8" rx="3" fill="#3a3d42" stroke="#1d2433" strokeWidth="1.2" transform="rotate(-10 56 92)" />
        <circle cx="52" cy="99" r="5" fill="#5c3e24" stroke="#1d2433" strokeWidth="1.2" />
      </svg>
    );
  }
  if (sceneKey === 'dutch-square') {
    return (
      <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
        <defs>
          <linearGradient id="msDsSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6f90c7" />
            <stop offset="100%" stopColor="#f5c68a" />
          </linearGradient>
        </defs>
        <rect width="240" height="120" fill="url(#msDsSky)" />
        {/* Red Christ Church with white cross */}
        <rect x="34" y="52" width="114" height="44" fill="#a93625" stroke="#1d2433" strokeWidth="1.8" />
        <polygon points="56,52 91,28 126,52" fill="#a93625" stroke="#1d2433" strokeWidth="1.8" />
        <polyline points="56,52 91,28 126,52" fill="none" stroke="#fbf4e4" strokeWidth="2.8" />
        <rect x="89" y="10" width="4" height="16" fill="#fff" stroke="#1d2433" strokeWidth="0.9" />
        <rect x="85" y="14" width="12" height="4" fill="#fff" stroke="#1d2433" strokeWidth="0.9" />
        <path d="M 80 96 L 80 72 A 11 11 0 0 1 102 72 L 102 96 Z" fill="#5e1f17" stroke="#fbf4e4" strokeWidth="2.2" />
        {/* Red clock tower */}
        <rect x="164" y="34" width="40" height="62" fill="#a93625" stroke="#1d2433" strokeWidth="1.8" />
        <polygon points="160,34 184,18 208,34" fill="#6f2017" stroke="#1d2433" strokeWidth="1.6" />
        <circle cx="184" cy="48" r="7" fill="#fff" stroke="#1d2433" strokeWidth="1.2" />
        {/* Red plaza + white fountain */}
        <rect x="0" y="96" width="240" height="24" fill="#bc6d56" />
        <ellipse cx="122" cy="100" rx="22" ry="6" fill="#f2ece0" stroke="#1d2433" strokeWidth="1.2" />
        <rect x="118" y="84" width="8" height="16" fill="#f7f3eb" stroke="#1d2433" strokeWidth="1" />
        <circle cx="52" cy="96" r="7" fill="#e25596" stroke="#1d2433" strokeWidth="1" />
      </svg>
    );
  }
  if (sceneKey === 'jonker-walk') {
    return (
      <svg viewBox="0 0 240 120" className="w-full h-full block" role="img" aria-label={attractionName}>
        <rect width="240" height="120" fill="#232c52" />
        <circle cx="204" cy="22" r="9" fill="#ffe699" />
        <circle cx="208" cy="19" r="8" fill="#232c52" />
        {/* Colourful shophouses */}
        <rect x="0" y="42" width="46" height="54" fill="#4a9b8e" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="46" y="46" width="46" height="50" fill="#d9767a" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="92" y="40" width="48" height="56" fill="#ebd384" stroke="#1d2433" strokeWidth="1.4" />
        <rect x="140" y="46" width="42" height="50" fill="#6687b5" stroke="#1d2433" strokeWidth="1.4" />
        {/* Glowing windows */}
        {[14, 60, 108, 152].map((wx, i) => (
          <rect key={i} x={wx} y="56" width="16" height="16" fill="#ffd46e" stroke="#1d2433" strokeWidth="1" />
        ))}
        {/* Melaka River & bridge on right */}
        <rect x="182" y="86" width="58" height="34" fill="#1b3052" />
        <path d="M 182 86 Q 210 68 240 86" fill="none" stroke="#c94b3b" strokeWidth="4" />
        {/* Red lantern string */}
        <path d="M 0 36 Q 90 58 182 40" fill="none" stroke="#1d2433" strokeWidth="1.4" />
        {[24, 58, 92, 126, 160].map((lx, i) => (
          <circle key={i} cx={lx} cy={46 + (i === 2 ? 4 : 0)} r="5" fill="#d83c2b" stroke="#f6b24d" strokeWidth="1" />
        ))}
        {/* Street & stall */}
        <rect x="0" y="96" width="182" height="24" fill="#473b42" />
        <rect x="26" y="78" width="54" height="18" fill="#7d4f2b" stroke="#1d2433" strokeWidth="1.2" />
        <rect x="22" y="74" width="62" height="6" fill="#e2552d" stroke="#1d2433" strokeWidth="1" />
      </svg>
    );
  }
  return null;
};

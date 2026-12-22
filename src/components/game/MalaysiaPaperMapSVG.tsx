import React from 'react';
import type { JourneyDestinationDTO } from '../../types/journey';

interface MalaysiaPaperMapSVGProps {
  destinations: JourneyDestinationDTO[];
}

export function getSegmentControlPoint(a: JourneyDestinationDTO, b: JourneyDestinationDTO) {
  const mx = (a.mapX + b.mapX) / 2;
  const my = (a.mapY + b.mapY) / 2;
  const curveOffset = a.order % 2 === 0 ? 28 : -28;
  return { cx: mx + curveOffset, cy: my - 8 };
}

export function sampleQuadBezier(
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  bx: number,
  by: number,
  t: number
) {
  const inv = 1 - t;
  return {
    x: inv * inv * ax + 2 * inv * t * cx + t * t * bx,
    y: inv * inv * ay + 2 * inv * t * cy + t * t * by,
  };
}

export const MalaysiaPaperMapSVG: React.FC<MalaysiaPaperMapSVGProps> = ({ destinations }) => {
  return (
    <svg
      viewBox="0 0 1200 700"
      className="w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="paperDots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="5" r="0.9" fill="#1d2433" opacity="0.06" />
          <circle cx="16" cy="18" r="1.1" fill="#e8a317" opacity="0.08" />
        </pattern>
      </defs>

      {/* Sea Wash (Straits of Melaka & South China Sea) */}
      <rect x="0" y="0" width="1200" height="700" fill="#b7e5f7" />
      <rect x="0" y="0" width="1200" height="700" fill="url(#paperDots)" />

      {/* Calm Hand-Drawn Water Waves */}
      <g stroke="#0f7c8c" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.35">
        <path d="M55 480 Q80 470 105 480 T155 480" />
        <path d="M525 180 Q555 168 585 180 T645 180" />
        <path d="M550 385 Q585 373 620 385 T690 385" />
        <path d="M540 560 Q575 548 610 560 T680 560" />
        <path d="M1040 570 Q1075 558 1110 570 T1175 570" />
      </g>

      {/* Cartographic Compass Rose in South China Sea */}
      <g transform="translate(615, 275)" opacity="0.72">
        <circle cx="0" cy="0" r="34" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.2" />
        <circle cx="0" cy="0" r="26" fill="none" stroke="#0f7c8c" strokeWidth="1.4" strokeDasharray="3 3" />
        <path d="M0 -28 L7 -7 L28 0 L7 7 L0 28 L-7 7 L-28 0 L-7 -7 Z" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
        <path d="M0 -28 L0 0 L-7 -7 Z" fill="#e2552d" />
        <text x="0" y="-38" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="13" fill="#1d2433">
          N
        </text>
      </g>

      {/* Sea Label */}
      <text
        x="615"
        y="468"
        textAnchor="middle"
        fontFamily="Baloo 2, sans-serif"
        fontWeight="700"
        fontSize="16"
        letterSpacing="2"
        fill="#0f7c8c"
        opacity="0.65"
      >
        SOUTH CHINA SEA
      </text>
      <text
        x="150"
        y="595"
        textAnchor="middle"
        fontFamily="Baloo 2, sans-serif"
        fontWeight="700"
        fontSize="14"
        letterSpacing="1.5"
        fill="#0f7c8c"
        opacity="0.7"
        transform="rotate(-35 150 595)"
      >
        STRAITS OF MELAKA
      </text>

      {/* PENINSULAR MALAYSIA (Hand-Drawn Cream & Soft Green Parchment) */}
      <g>
        <path
          d="M175 78
             Q245 64 318 106
             Q378 142 396 218
             Q415 288 446 356
             Q482 435 504 512
             Q520 578 486 632
             Q456 664 414 636
             Q368 588 320 526
             Q268 465 245 398
             Q206 318 175 245
             Q145 178 164 112 Z"
          fill="#fbf4e4"
          stroke="#1d2433"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Soft inland green tint */}
        <path
          d="M210 112 Q285 110 345 175 Q388 265 426 390 Q462 505 442 595 Q385 555 325 480 Q250 375 210 245 Z"
          fill="#cfe8bc"
          opacity="0.7"
        />
        {/* Penang Island */}
        <ellipse cx="152" cy="212" rx="22" ry="26" fill="#d9ecc7" stroke="#1d2433" strokeWidth="2.8" />

        {/* Titiwangsa Mountain Range */}
        <g stroke="#1d2433" strokeWidth="2.2" fill="#90c286" strokeLinejoin="round">
          <path d="M250 185 L270 148 L290 185 Z" />
          <path d="M278 215 L302 168 L326 215 Z" />
          <path d="M310 285 L334 242 L358 285 Z" />
          <path d="M335 345 L356 306 L378 345 Z" />
        </g>

        {/* Hand-drawn Rivers (Sungai Perak & Sungai Pahang) */}
        <path
          d="M280 188 Q255 245 270 295 Q245 335 224 358"
          fill="none"
          stroke="#6cc3e0"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M342 292 Q382 325 414 338 Q442 355 462 368"
          fill="none"
          stroke="#6cc3e0"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>

      {/* MALAYSIAN BORNEO (Sarawak & Sabah) */}
      <g>
        <path
          d="M675 452
             Q712 412 778 408
             Q848 395 904 340
             Q958 285 995 215
             Q1042 135 1106 118
             Q1155 124 1172 175
             Q1188 228 1162 278
             Q1125 335 1072 372
             Q1005 422 945 485
             Q875 548 795 572
             Q715 582 678 532
             Q655 495 675 452 Z"
          fill="#fbf4e4"
          stroke="#1d2433"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M718 456 Q815 430 925 365 Q1025 268 1095 162 Q1142 185 1126 262 Q1058 348 948 442 Q842 528 730 532 Z"
          fill="#cfe8bc"
          opacity="0.7"
        />

        {/* Mount Kinabalu & Crocker Range */}
        <g stroke="#1d2433" strokeWidth="2.3" fill="#77b57a" strokeLinejoin="round">
          <path d="M1045 210 L1076 154 L1106 210 Z" />
          <path d="M1076 154 L1065 174 L1087 174 Z" fill="#fbf4e4" />
          <path d="M980 290 L1006 244 L1032 290 Z" />
          <path d="M895 405 L922 360 L950 405 Z" />
        </g>

        {/* Rajang & Kinabatangan Rivers */}
        <path
          d="M890 412 Q842 435 805 420 Q768 415 742 432"
          fill="none"
          stroke="#6cc3e0"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M1085 212 Q1124 226 1158 222"
          fill="none"
          stroke="#6cc3e0"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Borneo Signpost */}
        <g transform="translate(882, 310)">
          <rect x="0" y="0" width="166" height="44" rx="12" fill="#e9c893" stroke="#1d2433" strokeWidth="2.4" />
          <text x="83" y="19" textAnchor="middle" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="13" fill="#1d2433">
            Sabah &amp; Sarawak
          </text>
          <text x="83" y="34" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="11" fill="#e2552d">
            New Quests Coming Soon
          </text>
        </g>
      </g>

      {/* Small Hand-Drawn Trees across Peninsula & Borneo */}
      {[
        { x: 245, y: 125 },
        { x: 350, y: 215 },
        { x: 395, y: 325 },
        { x: 280, y: 425 },
        { x: 365, y: 505 },
        { x: 755, y: 475 },
        { x: 845, y: 495 },
        { x: 965, y: 375 },
        { x: 1110, y: 270 },
      ].map((t, idx) => (
        <g key={idx} transform={`translate(${t.x}, ${t.y})`}>
          <line x1="0" y1="6" x2="0" y2="16" stroke="#5a3d28" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="10" fill={idx % 2 === 0 ? '#2f8f4e' : '#47aa65'} stroke="#1d2433" strokeWidth="2" />
        </g>
      ))}

      {/* Dotted Footprint Trails Connecting Destinations */}
      {destinations.map((dest, idx) => {
        if (idx === destinations.length - 1) return null;
        const next = destinations[idx + 1];
        const { cx, cy } = getSegmentControlPoint(dest, next);
        const d = `M ${dest.mapX} ${dest.mapY} Q ${cx} ${cy} ${next.mapX} ${next.mapY}`;
        const segmentFilled = dest.completed || (dest.visited && next.visited);

        // Sample 4 footprint pairs along curve
        const steps = [0.22, 0.42, 0.62, 0.8].map((t) =>
          sampleQuadBezier(dest.mapX, dest.mapY, cx, cy, next.mapX, next.mapY, t)
        );

        return (
          <g key={`${dest.id}-${next.id}`}>
            <path
              d={d}
              fill="none"
              stroke="#fbf4e4"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d={d}
              fill="none"
              stroke={segmentFilled ? '#2f8f4e' : '#9c9482'}
              strokeWidth="4.5"
              strokeDasharray="6 10"
              strokeLinecap="round"
            />
            {steps.map((pt, sIdx) => (
              <g key={sIdx} transform={`translate(${pt.x}, ${pt.y})`}>
                <ellipse
                  cx="-3"
                  cy="-2"
                  rx="2.6"
                  ry="4"
                  fill={segmentFilled ? '#e2552d' : '#857d6e'}
                  stroke="#1d2433"
                  strokeWidth="1"
                />
                <ellipse
                  cx="3"
                  cy="2"
                  rx="2.6"
                  ry="4"
                  fill={segmentFilled ? '#e2552d' : '#857d6e'}
                  stroke="#1d2433"
                  strokeWidth="1"
                />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
};

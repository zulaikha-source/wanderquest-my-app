import React, { useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Sparkles, Check } from 'lucide-react';
import type { JourneyDestinationDTO } from '../../types/journey';
import type { LandmarkId } from '../../data/travelData';
import type { MalaysiaSkyInfo } from '../../utils/malaysiaTime';
import { LandmarkIllustration } from '../art';
import { ChunkyButton } from '../ui';
import { audioEngine } from '../../utils/audio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface VintageViewfinderProps {
  destination: JourneyDestinationDTO;
  sky: MalaysiaSkyInfo;
  onCollectObject: (destinationId: string, objectId: string) => Promise<void>;
  onSpotMessage: (label: string) => void;
}

export const VintageViewfinder: React.FC<VintageViewfinderProps> = ({
  destination,
  sky,
  onCollectObject,
  onSpotMessage,
}) => {
  const reducedMotion = useReducedMotion();
  // 0..100 horizontal panorama offset representing 0..360 degrees
  const [angleDeg, setAngleDeg] = useState(180);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; startAngle: number } | null>(null);

  const rotateBy = (delta: number) => {
    audioEngine.playClick();
    setAngleDeg((prev) => (prev + delta + 360) % 360);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, startAngle: angleDeg };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const next = (dragStartRef.current.startAngle - dx * 0.28 + 3600) % 360;
    setAngleDeg(next);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  // Panning offset shifts the wide 200% panoramic inner canvas smoothly
  const panPercent = (angleDeg / 360) * 50;

  return (
    <div className="rounded-[28px] border border-[#1d2433]/15 bg-[#2a3242] p-3.5 sm:p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] space-y-3">
      {/* Vintage Camera Top Housing: Film Counter, Brand Plate & Shutter Dial */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#e8a317] flex items-center justify-center shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
            <Camera className="w-4 h-4 text-[#1d2433]" />
          </div>
          <div>
            <p className="font-display font-extrabold text-sm sm:text-base text-[#fbf4e4] leading-none">
              360° Vintage Viewfinder · {destination.name}
            </p>
            <p className="text-[11px] font-bold text-[#8fd3f4] mt-0.5 tabular-nums">
              Drag panorama or turn dial · Heading {Math.round(angleDeg)}°
            </p>
          </div>
        </div>

        {/* Found Objects Checklist */}
        <div className="flex flex-wrap items-center gap-1.5">
          {destination.hiddenObjects.map((obj) => (
            <span
              key={obj.id}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[#1d2433]/15 font-display font-bold text-xs ${
                obj.found
                  ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                  : 'bg-[#fbf4e4] text-[#1d2433]'
              }`}
            >
              {obj.found ? <Check className="w-3 h-3" /> : <Sparkles className="w-3 h-3 text-[#e8a317]" />}
              <span>{obj.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Viewfinder Glass Frame */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative h-[340px] sm:h-[390px] rounded-2xl border border-[#1d2433]/15 overflow-hidden bg-gradient-to-b ${sky.skyGradient} touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* 360° Seamless Panoramic Scene */}
        <div
          style={{
            width: '200%',
            transform: `translate3d(-${panPercent}%, 0, 0)`,
            transition: isDragging ? 'none' : 'transform 180ms ease-out',
          }}
          className="relative h-full select-none"
        >
          {/* Sky Details (Stars/Moon at night, Sun/Clouds by day) */}
          {sky.isNight ? (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="absolute top-6 left-[18%] w-10 h-10 rounded-full bg-[#fbf4e4] shadow-[0_0_16px_rgba(251,244,228,0.65)]" />
              <div className="absolute top-5 left-[19.3%] w-8 h-8 rounded-full bg-[#172030]" />
              {[10, 26, 39, 54, 67, 81, 92].map((leftPct, i) => (
                <span
                  key={leftPct}
                  style={{ left: `${leftPct}%`, top: `${12 + (i % 3) * 10}%` }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-[#fbf4e4] opacity-80"
                />
              ))}
            </div>
          ) : (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="absolute top-6 left-[38%] w-14 h-14 rounded-full bg-[#e8a317] border border-[#1d2433]/15 opacity-90" />
            </div>
          )}

          {/* Panoramic Illustrated Hills, Water & Trees */}
          <svg
            viewBox="0 0 1800 360"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0 210 Q180 140 380 195 T780 180 T1180 205 T1600 175 L1800 195 L1800 360 L0 360 Z"
              fill={sky.isNight ? '#1f4f42' : '#58b371'}
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            <path
              d="M0 255 Q240 215 490 265 T1020 245 T1520 265 L1800 250 L1800 360 L0 360 Z"
              fill={sky.isNight ? '#1c5a37' : '#2f8f4e'}
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            <path
              d="M0 305 Q320 280 680 315 T1360 295 L1800 310 L1800 360 L0 360 Z"
              fill="#0f7c8c"
              stroke="#1d2433"
              strokeWidth="2.2"
            />
          </svg>

          {/* Primary Landmark Illustration Centered in Panorama */}
          <div className="absolute left-[46%] bottom-16 -translate-x-1/2 pointer-events-none">
            <LandmarkIllustration id={destination.id as LandmarkId} size={185} />
          </div>

          {/* Repeat Secondary Landmark Silhouette near edges for 360° wrap feel */}
          <div className="absolute left-[8%] bottom-14 opacity-75 pointer-events-none">
            <LandmarkIllustration id={destination.id as LandmarkId} size={115} />
          </div>
          <div className="absolute left-[88%] bottom-14 opacity-75 pointer-events-none">
            <LandmarkIllustration id={destination.id as LandmarkId} size={115} />
          </div>

          {/* Hidden-Object Hotspots (Sparkling Faintly) */}
          {destination.hiddenObjects.map((obj) => (
            <button
              key={obj.id}
              type="button"
              disabled={obj.found}
              onClick={() => {
                audioEngine.playCoin();
                onSpotMessage(obj.label);
                void onCollectObject(destination.id, obj.id);
              }}
              style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
              aria-label={obj.found ? `${obj.label} found` : `Spot hidden ${obj.label}`}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a317] ${
                obj.found ? 'cursor-default' : 'cursor-pointer hover:scale-110'
              }`}
            >
              {/* Faint Sparkle Halo for uncollected hotspots */}
              {!obj.found && (
                <span
                  aria-hidden="true"
                  className={`absolute -inset-2 rounded-full bg-[#e8a317]/35 border border-[#fbf4e4]/70 pointer-events-none ${
                    !reducedMotion ? 'animate-hotspot-sparkle' : ''
                  }`}
                />
              )}

              <span
                className={`relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border border-[#1d2433]/15 font-display font-extrabold text-xs shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] ${
                  obj.found
                    ? 'bg-[#2f8f4e] text-[#fbf4e4] opacity-90'
                    : 'bg-[#fbf4e4]/90 text-[#1d2433]'
                }`}
              >
                {obj.found ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#e8a317]" />
                )}
                <span>{obj.found ? obj.label : 'Sparkle?'}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Camera Viewfinder Overlay Brackets & Center Reticle */}
        <div className="pointer-events-none absolute inset-4" aria-hidden="true">
          <span className="absolute top-0 left-0 w-7 h-7 border-t-[3px] border-l-[3px] border-[#fbf4e4]/85 rounded-tl-md" />
          <span className="absolute top-0 right-0 w-7 h-7 border-t-[3px] border-r-[3px] border-[#fbf4e4]/85 rounded-tr-md" />
          <span className="absolute bottom-0 left-0 w-7 h-7 border-b-[3px] border-l-[3px] border-[#fbf4e4]/85 rounded-bl-md" />
          <span className="absolute bottom-0 right-0 w-7 h-7 border-b-[3px] border-r-[3px] border-[#fbf4e4]/85 rounded-br-md" />

          {/* Center Crosshair */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 opacity-65">
            <span className="absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[#fbf4e4]" />
            <span className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 bg-[#fbf4e4]" />
          </div>
        </div>

        {/* Bottom Compass Strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
          <div className="px-4 py-1 rounded-full bg-[#1d2433]/75 text-[#fbf4e4] text-[11px] font-bold tabular-nums flex items-center gap-3">
            <span>N 0°</span>
            <span>·</span>
            <span>E 90°</span>
            <span>·</span>
            <span className="text-[#e8a317]">CAM {Math.round(angleDeg)}°</span>
            <span>·</span>
            <span>S 180°</span>
            <span>·</span>
            <span>W 270°</span>
          </div>
        </div>
      </div>

      {/* Camera Bottom Pan Dial Controls */}
      <div className="flex items-center justify-between gap-3">
        <ChunkyButton
          size="sm"
          variant="cream"
          icon={<ChevronLeft className="w-4 h-4" />}
          onClick={() => rotateBy(-45)}
        >
          Pan Left
        </ChunkyButton>

        <span className="text-xs font-bold text-[#fbf4e4]/80 text-center">
          Tap faint sparkles in the viewfinder (+20 pts each)
        </span>

        <ChunkyButton
          size="sm"
          variant="cream"
          icon={<ChevronRight className="w-4 h-4" />}
          onClick={() => rotateBy(45)}
        >
          Pan Right
        </ChunkyButton>
      </div>
    </div>
  );
};

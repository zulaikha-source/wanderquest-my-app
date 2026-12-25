import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import type { PlacePhoto } from '../../hooks/usePlacePhotos';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { PhotoCredit } from '../ui';
import { KancilMascot } from '../art';

export interface HeroPhotoSlide {
  key: string;
  name: string;
  state: string;
  photo: PlacePhoto;
}

interface LandingHeroPhotosProps {
  slides: HeroPhotoSlide[];
  onKancilClick?: () => void;
}

const SLIDE_MS = 7000;

/**
 * Real-photo hero: a slow cross-fading slideshow of the destinations (Wikimedia
 * Commons, credited), with Sang Kancil still waving in the corner. Slides that
 * fail to load are skipped; if none load, the parent keeps the illustration.
 */
export const LandingHeroPhotos: React.FC<LandingHeroPhotosProps> = ({
  slides,
  onKancilClick,
}) => {
  const reducedMotion = useReducedMotion();
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const usable = slides.filter((s) => !failed[s.key]);
  const [index, setIndex] = useState(0);
  const active = usable.length > 0 ? index % usable.length : 0;

  useEffect(() => {
    if (reducedMotion || usable.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => i + 1), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, usable.length]);

  if (usable.length === 0) return null;
  const current = usable[active];

  return (
    <div className="absolute inset-0 z-10 overflow-hidden bg-[#1d2433]">
      {usable.map((slide, i) => {
        const isActive = i === active;
        return (
          <img
            key={slide.key}
            src={slide.photo.url}
            alt=""
            aria-hidden="true"
            loading={i === 0 ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setFailed((prev) => ({ ...prev, [slide.key]: true }))}
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              opacity: isActive ? 1 : 0,
              transform: !reducedMotion && isActive ? 'scale(1.08)' : 'scale(1)',
              transition: reducedMotion
                ? 'opacity 400ms ease'
                : `opacity 1400ms ease, transform ${SLIDE_MS + 1500}ms linear`,
            }}
          />
        );
      })}

      {/* Soft shading so the cream search card and captions stay readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1d2433]/35 via-[#1d2433]/10 to-[#1d2433]/55" />

      {/* Caption + credit */}
      <div className="absolute left-4 sm:left-6 bottom-4 sm:bottom-6 z-20 flex flex-col items-start gap-2">
        <p
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1d2433]/70 backdrop-blur px-3 py-1.5 text-xs sm:text-sm font-bold text-white"
          aria-live="polite"
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          {current.name}, {current.state}
        </p>
        <PhotoCredit photo={current.photo} className="max-w-xs!" />
      </div>

      {/* Slide dots */}
      {usable.length > 1 && (
        <div className="absolute right-4 sm:right-6 top-4 z-20 flex gap-1.5" role="group" aria-label="Choose a destination photo">
          {usable.map((slide, i) => (
            <button
              key={slide.key}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${slide.name}`}
              aria-pressed={i === active}
              className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                i === active ? 'w-6 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}

      {/* Sang Kancil stays: the mascot greets visitors on top of the real photo */}
      <button
        type="button"
        onClick={onKancilClick}
        aria-label="Say hello to Sang Kancil"
        className="hidden sm:block absolute right-[8%] bottom-4 z-20 drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-2xl"
      >
        <KancilMascot pose="waving" size={120} />
      </button>
    </div>
  );
};

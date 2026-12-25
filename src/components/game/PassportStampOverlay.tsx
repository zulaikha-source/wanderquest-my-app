import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { JourneyDestinationDTO } from '../../types/journey';
import type { LandmarkId } from '../../data/travelData';
import { ChunkyButton } from '../ui';
import { LandmarkIllustration, PlayerAvatar } from '../art';
import { audioEngine } from '../../utils/audio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface PassportStampOverlayProps {
  destination: JourneyDestinationDTO;
  travellerName: string;
  hatColor: string;
  shirtColor: string;
  equippedHat?: string | null;
  equippedOutfit?: string | null;
  equippedCover?: string | null;
  onClose: () => void;
}

const INK_DROPLETS = [
  { x: -64, y: -48, r: 6 },
  { x: 68, y: -42, r: 5 },
  { x: -74, y: 26, r: 4.5 },
  { x: 72, y: 34, r: 6 },
  { x: -12, y: -74, r: 4 },
  { x: 18, y: 74, r: 5 },
];

export const PassportStampOverlay: React.FC<PassportStampOverlayProps> = ({
  destination,
  travellerName,
  hatColor,
  shirtColor,
  equippedHat = null,
  equippedOutfit = null,
  equippedCover = null,
  onClose,
}) => {
  const reducedMotion = useReducedMotion();
  const [stamped, setStamped] = useState(reducedMotion);

  const coverBg =
    equippedCover === 'wau-bulan-cover'
      ? 'bg-[#e2552d]'
      : equippedCover === 'rainforest-cover'
      ? 'bg-[#2f8f4e]'
      : 'bg-[#0f7c8c]';

  useEffect(() => {
    if (reducedMotion) {
      audioEngine.playThud();
      setStamped(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setStamped(true);
      audioEngine.playThud();
    }, 340);

    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="passport-stamp-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.25 }}
        className={`w-full max-w-2xl rounded-[32px] border border-[#1d2433]/15 ${coverBg} p-4 sm:p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]`}
      >
        {/* Two-Page Open Passport Book */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 rounded-3xl border border-[#1d2433]/15 paper-grain overflow-hidden shadow-inner">
          {/* Center Passport Spine Shadow */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-[#1d2433]/10 via-[#1d2433]/25 to-[#1d2433]/10 z-10 pointer-events-none"
          />

          {/* Left Page: Traveller Passport Info */}
          <div className="p-6 flex flex-col items-center justify-center text-center border-b-2 sm:border-b-0 sm:border-r-2 border-[#1d2433]/20 space-y-3">
            <p className="text-[11px] font-extrabold tracking-widest text-[#0f7c8c]">
              WANDERQUEST MY · PASSPORT
            </p>
            <div className="rounded-2xl border border-[#1d2433]/15 bg-[#8fd3f4]/30 p-2.5">
              <PlayerAvatar
                hatColor={hatColor}
                shirtColor={shirtColor}
                equippedHat={equippedHat}
                equippedOutfit={equippedOutfit}
                size={88}
              />
            </div>
            <div>
              <p className="font-display font-extrabold text-xl text-[#1d2433]">
                {travellerName}
              </p>
              <p className="text-xs font-bold text-[#1d2433]/70 mt-0.5">
                {destination.state} · Stop #{destination.order}
              </p>
            </div>
          </div>

          {/* Right Page: Ink Stamp Slam Zone */}
          <div className="relative p-6 min-h-[260px] flex flex-col items-center justify-center text-center overflow-hidden">
            <p
              id="passport-stamp-heading"
              className="font-display font-extrabold text-sm text-[#1d2433]/65 mb-2"
            >
              Official Destination Stamp
            </p>

            {/* Stamp Target Box */}
            <div className="relative w-44 h-44 rounded-full border-2 border-dashed border-[#1d2433]/30 flex items-center justify-center">
              {/* Ink Splash Ring & Droplets on Impact */}
              {stamped && (
                <>
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0.9 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border-4 border-[#2f8f4e]"
                  />
                  {INK_DROPLETS.map((drop, i) => (
                    <motion.span
                      key={i}
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                      animate={{ x: drop.x, y: drop.y, scale: 1, opacity: 0.8 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      style={{ width: drop.r * 2, height: drop.r * 2 }}
                      aria-hidden="true"
                      className="absolute rounded-full bg-[#2f8f4e]"
                    />
                  ))}
                </>
              )}

              {/* Slamming Ink Stamp */}
              {stamped && (
                <motion.div
                  initial={reducedMotion ? { scale: 1, opacity: 1 } : { scale: 2.35, opacity: 0.2, rotate: -18 }}
                  animate={{ scale: 1, opacity: 1, rotate: -8 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  className="w-40 h-40 rounded-full border-[4px] border-[#2f8f4e] bg-[#fbf4e4]/95 shadow-[0_4px_0_rgba(47,143,78,0.28)] flex flex-col items-center justify-center p-2"
                >
                  <div className="w-34 h-34 rounded-full border-2 border-dashed border-[#2f8f4e] flex flex-col items-center justify-center px-2">
                    <LandmarkIllustration id={destination.id as LandmarkId} size={50} />
                    <span className="font-display font-extrabold text-xs text-[#2f8f4e] leading-tight mt-1">
                      {destination.stampTitle}
                    </span>
                    <span className="text-[10px] font-extrabold text-[#e2552d]">
                      VERIFIED · 100%
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[#fbf4e4]">
          <p className="font-display font-bold text-base text-center sm:text-left">
            Unlocked badge <span className="text-[#e8a317]">{destination.badgeTitle}</span>!
          </p>
          <ChunkyButton variant="gold" onClick={onClose}>
            Continue Exploring
          </ChunkyButton>
        </div>
      </motion.div>
    </div>
  );
};

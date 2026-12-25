import React from 'react';
import { X, CheckCircle2, Sparkles, Compass, Search } from 'lucide-react';
import { motion } from 'motion/react';
import type { JourneyDestinationDTO } from '../../types/journey';
import type { LandmarkId } from '../../data/travelData';
import { ChunkyButton } from '../ui';
import { LandmarkIllustration } from '../art';
import { audioEngine } from '../../utils/audio';

interface DestinationDetailDrawerProps {
  destination: JourneyDestinationDTO;
  onClose: () => void;
  onTeleport: (destination: JourneyDestinationDTO) => void;
}

export const DestinationDetailDrawer: React.FC<DestinationDetailDrawerProps> = ({
  destination,
  onClose,
  onTeleport,
}) => {
  const awningClass =
    destination.awningVariant === 'orange'
      ? 'awning-stripes-orange'
      : destination.awningVariant === 'jungle'
      ? 'awning-stripes-jungle'
      : 'awning-stripes-teal';

  return (
    <motion.aside
      initial={{ x: '100%', opacity: 0.4 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      aria-label={`${destination.name} details`}
      className="fixed top-20 right-3 sm:right-5 bottom-4 w-[calc(100vw-1.5rem)] sm:w-[390px] z-40 paper-grain rounded-3xl border border-[#1d2433]/15 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex flex-col overflow-hidden"
    >
      {/* Shop Front Striped Awning Header */}
      <div className="relative border-b border-[#1d2433]/10 shrink-0">
        <div className={`h-6 w-full ${awningClass}`} />
        {/* Scalloped awning valance */}
        <div className="h-2.5 bg-[#fbf4e4] border-t-2 border-[#1d2433]/20 flex justify-around items-center px-2" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="w-5 h-2 rounded-b-full border-b-2 border-x border-[#1d2433]/25 bg-[#fbf4e4]"
            />
          ))}
        </div>

        <div className="bg-[#fbf4e4] px-5 pt-2 pb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#0f7c8c]">
              Stop #{destination.order} · {destination.state}
            </p>
            <h2 className="font-display font-extrabold text-xl text-[#1d2433] truncate">
              {destination.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            aria-label="Close destination card"
            className="w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Shop Card Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Landmark Illustration Showcase */}
        <div className="relative h-32 rounded-2xl border border-[#1d2433]/15 bg-gradient-to-b from-[#8fd3f4]/40 to-[#d9ecc7]/65 flex items-center justify-center overflow-hidden">
          <LandmarkIllustration id={destination.id as LandmarkId} size={96} />
          <span
            className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full border border-[#1d2433]/15 font-display font-extrabold text-xs tabular-nums ${
              destination.completed
                ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                : destination.visited
                ? 'bg-[#e8a317] text-[#1d2433]'
                : 'bg-[#d8d1c2] text-[#1d2433]'
            }`}
          >
            {destination.completed
              ? 'Completed ✓'
              : destination.visited
              ? `${destination.completionPercent}%`
              : 'Belum sampai'}
          </span>
        </div>

        <p className="text-sm font-semibold text-[#1d2433]/85 leading-relaxed">
          {destination.tagline}
        </p>

        {/* Quest Progress List */}
        <div className="rounded-2xl border border-[#1d2433]/15 bg-[#ffffff]/75 p-3.5 space-y-3">
          <p className="font-display font-extrabold text-sm text-[#1d2433]">
            Destination Quests
          </p>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1d2433]">
              <Compass className="w-4 h-4 text-[#e2552d] shrink-0" />
              <span>
                Solve challenges{' '}
                <span className="tabular-nums text-[#0f7c8c]">
                  {destination.challengesSolved}/{destination.challengesTotal}
                </span>
              </span>
            </div>
            {destination.challengesSolved >= destination.challengesTotal && (
              <CheckCircle2 className="w-4 h-4 text-[#2f8f4e] shrink-0" />
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1d2433]">
              <Search className="w-4 h-4 text-[#2f8f4e] shrink-0" />
              <span>
                Find hidden objects{' '}
                <span className="tabular-nums text-[#0f7c8c]">
                  {destination.hiddenObjectsFound}/{destination.hiddenObjectsTotal}
                </span>
              </span>
            </div>
            {destination.hiddenObjectsFound >= destination.hiddenObjectsTotal && (
              <CheckCircle2 className="w-4 h-4 text-[#2f8f4e] shrink-0" />
            )}
          </div>
        </div>

        {/* Reward Preview */}
        <div className="rounded-2xl border border-[#1d2433]/15 bg-[#e8a317]/20 p-3.5 space-y-2">
          <p className="font-display font-extrabold text-xs text-[#1d2433]/80">
            Reward Preview
          </p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] p-2">
              <p className="text-[10px] font-extrabold text-[#0f7c8c]">Stamp</p>
              <p className="font-display font-bold text-xs text-[#1d2433] leading-tight mt-0.5">
                {destination.stampTitle}
              </p>
            </div>
            <div className="rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] p-2">
              <p className="text-[10px] font-extrabold text-[#e2552d]">Badge</p>
              <p className="font-display font-bold text-xs text-[#1d2433] leading-tight mt-0.5">
                {destination.badgeTitle}
              </p>
            </div>
            <div className="rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] p-2">
              <p className="text-[10px] font-extrabold text-[#2f8f4e]">Points</p>
              <p className="font-display font-extrabold text-sm text-[#1d2433] tabular-nums mt-0.5">
                +{destination.rewardPoints}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Big Teleport Now! CTA */}
      <div className="p-4 border-t border-[#1d2433]/10 bg-[#fbf4e4] shrink-0">
        <ChunkyButton
          size="lg"
          variant="orange"
          className="w-full"
          icon={<Sparkles className="w-5 h-5" />}
          onClick={() => onTeleport(destination)}
        >
          Teleport now!
        </ChunkyButton>
      </div>
    </motion.aside>
  );
};

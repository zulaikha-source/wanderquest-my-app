import React, { useMemo, useState } from 'react';
import { Check, Compass } from 'lucide-react';
import type { JourneyDestinationDTO } from '../../types/journey';
import type { LandmarkId } from '../../data/travelData';
import {
  ChunkyButton,
  PaperCard,
  ProgressRing,
  RibbonHeader,
} from '../ui';
import { LandmarkIllustration } from '../art';
import { audioEngine } from '../../utils/audio';

interface QuestsViewProps {
  destinations: JourneyDestinationDTO[];
  totalPercentExplored: number;
  completedCount: number;
  onOpenDestination: (dest: JourneyDestinationDTO) => void;
}

type QuestFilter = 'all' | 'remaining' | 'completed';

export const QuestsView: React.FC<QuestsViewProps> = ({
  destinations,
  totalPercentExplored,
  completedCount,
  onOpenDestination,
}) => {
  const [filter, setFilter] = useState<QuestFilter>('all');

  const filteredStops = useMemo(() => {
    return destinations.filter((dest) => {
      if (filter === 'remaining') return !dest.completed;
      if (filter === 'completed') return dest.completed;
      return true;
    });
  }, [destinations, filter]);

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col items-center text-center gap-4">
        <RibbonHeader
          title="Malaysia Trail Quests"
          subtitle="Visit all eight landmarks, solve challenges, and spot hidden travel treasures."
          tone="jungle"
        />

        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
            {(
              [
                { id: 'all', label: `All Stops (${destinations.length})` },
                { id: 'remaining', label: `To Visit (${destinations.length - completedCount})` },
                { id: 'completed', label: `Stamped (${completedCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFilter(tab.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#e8a317] text-[#1d2433] border border-[#1d2433]/15'
                      : 'text-[#1d2433]/75 hover:text-[#1d2433]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <ProgressRing percent={totalPercentExplored} size={58} strokeWidth={6} label="Trail Progress" />
        </div>
      </div>

      {filteredStops.length === 0 ? (
        <PaperCard className="max-w-md mx-auto text-center">
          <p className="font-display font-extrabold text-lg text-[#1d2433]">
            Nothing in this view yet!
          </p>
          <p className="text-sm text-[#1d2433]/75 mt-1">
            Switch filters or hop back to the Journey Map to explore another stop.
          </p>
        </PaperCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStops.map((dest) => (
            <PaperCard
              key={dest.id}
              awningVariant={dest.awningVariant}
              awningLabel={`Stop #${dest.order} · ${dest.state}`}
              interactive
              className="flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-[#8fd3f4]/25 border border-[#1d2433]/15 flex items-center justify-center shrink-0">
                    <LandmarkIllustration id={dest.id as LandmarkId} size={64} />
                  </div>
                  <ProgressRing
                    percent={dest.completionPercent}
                    size={52}
                    strokeWidth={6}
                    color={dest.completed ? '#2f8f4e' : '#e8a317'}
                  />
                </div>

                <h3 className="font-display font-extrabold text-xl text-[#1d2433] mt-3 leading-snug">
                  {dest.name}
                </h3>
                <p className="text-sm font-bold text-[#0f7c8c] mt-0.5 tabular-nums">
                  Challenges {dest.challengesSolved}/{dest.challengesTotal} · Objects {dest.hiddenObjectsFound}/{dest.hiddenObjectsTotal}
                </p>
                <p className="text-sm text-[#1d2433]/80 mt-2 leading-relaxed">
                  {dest.story}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t-2 border-[#1d2433]/10 flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold text-[#1d2433]/75 tabular-nums">
                  +{dest.rewardPoints} Points
                </span>

                <ChunkyButton
                  size="sm"
                  variant={dest.completed ? 'cream' : 'orange'}
                  icon={dest.completed ? <Check className="w-4 h-4 text-[#2f8f4e]" /> : <Compass className="w-4 h-4" />}
                  onClick={() => {
                    audioEngine.playOpen();
                    onOpenDestination(dest);
                  }}
                >
                  {dest.completed ? 'Replay Stop' : 'Teleport now!'}
                </ChunkyButton>
              </div>
            </PaperCard>
          ))}
        </div>
      )}
    </div>
  );
};

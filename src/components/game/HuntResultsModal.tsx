import React, { useMemo } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  HelpCircle,
  MapPin,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { EarnedBadgeDTO, HuntCompletionSummaryDTO } from '../../utils/authApi';
import type { LandmarkId } from '../../data/travelData';
import { KancilMascot, LandmarkIllustration } from '../art';
import { BadgeMedal, ChunkyButton } from '../ui';
import { getBadgeAccentColor, getBadgeIconNode } from './BadgeIcon';
import { MelakaSouvenirIllustration, resolveMelakaSceneKey } from './MelakaScenes';
import { ExtraSouvenirIllustration, resolveExtraSceneKey } from './CityScenes';
import { NewCitySouvenirIllustration, resolveNewCitySceneKey } from './NewCityScenes';
import {
  EastCoastBorneoSouvenirIllustration,
  resolveEastCoastBorneoSceneKey,
} from './EastCoastBorneoScenes';

interface HuntResultsModalProps {
  open: boolean;
  summary: HuntCompletionSummaryDTO | null;
  pointsAwarded: number;
  speedBonusAwarded: boolean;
  speedBonusPoints: number;
  newlyEarnedBadges: EarnedBadgeDTO[];
  fallbackLandmarkId: LandmarkId;
  hasNextAttraction: boolean;
  nextAttractionName?: string;
  onClose: () => void;
  onNextAttraction: () => void;
  onAnswerQuiz: () => void;
  onBackToMap: () => void;
  onReplay: () => void;
}

const CONFETTI_COLORS = ['#e8a317', '#e2552d', '#2f8f4e', '#0f7c8c', '#8fd3f4', '#f67ca3'];

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export const HuntResultsModal: React.FC<HuntResultsModalProps> = ({
  open,
  summary,
  pointsAwarded,
  speedBonusAwarded,
  speedBonusPoints,
  newlyEarnedBadges,
  fallbackLandmarkId,
  hasNextAttraction,
  nextAttractionName,
  onClose,
  onNextAttraction,
  onAnswerQuiz,
  onBackToMap,
  onReplay,
}) => {
  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        left: `${(i * 3.7 + (i % 5) * 4) % 98}%`,
        delay: `${(i % 7) * 0.14}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotate: (i * 37) % 360,
        size: i % 3 === 0 ? 10 : 8,
      })),
    []
  );

  if (!open || !summary) return null;

  const sceneKey = resolveMelakaSceneKey(summary.souvenir.attractionName);
  const extraSceneKey = sceneKey
    ? null
    : resolveExtraSceneKey(summary.souvenir.attractionName);
  const newCitySceneKey =
    sceneKey || extraSceneKey
      ? null
      : resolveNewCitySceneKey(summary.souvenir.attractionName);
  const borneoSceneKey =
    sceneKey || extraSceneKey || newCitySceneKey
      ? null
      : resolveEastCoastBorneoSceneKey(summary.souvenir.attractionName);
  const cityShortName = summary.destinationProgress.destinationName.replace(/\s+City$/i, '');
  const progressPct = Math.round(
    (summary.destinationProgress.exploredCount /
      Math.max(1, summary.destinationProgress.totalAttractions)) *
      100
  );
  const speechText = summary.isReplay
    ? summary.isNewBestTime
      ? 'Mantap! New personal best time, lah!'
      : 'Bagus! Sharp eyes as always!'
    : 'Wah, mata helang! You found everything!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hunt-results-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/65 backdrop-blur-[2px] overflow-y-auto"
    >
      {/* Falling confetti celebration overlay */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="absolute -top-4 rounded-[2px] animate-wq-confetti"
            style={{
              left: piece.left,
              width: `${piece.size}px`,
              height: `${Math.round(piece.size * 0.6)}px`,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              transform: `rotate(${piece.rotate}deg)`,
            }}
          />
        ))}
      </div>

      {/* Results Modal Card */}
      <div className="relative z-10 w-full max-w-[560px] rounded-[28px] border border-[#1d2433]/15 bg-[#fbf4e4] p-5 sm:p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] my-auto space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close results"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#fffdf7] hover:bg-[#e8a317]/30 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4 text-[#1d2433]" aria-hidden="true" />
        </button>

        {/* Dancing Kancil + Speech Bubble */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <div className="shrink-0 animate-wq-kancil-dance">
            <KancilMascot pose="cheering" size={88} />
          </div>
          <div className="relative rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] px-4 py-2.5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] text-center sm:text-left">
            <p className="font-display font-extrabold text-lg sm:text-xl text-[#1d2433] leading-tight" id="hunt-results-title">
              {speechText}
            </p>
            <p className="text-xs font-bold text-[#0f7c8c] mt-0.5">
              {summary.isReplay
                ? `Replay #${summary.completedCount} · ${summary.souvenir.attractionName}`
                : `${summary.souvenir.attractionName} Hunt Complete!`}
            </p>
          </div>
        </div>

        {/* 1-3 Star Rating Display */}
        <div className="flex items-center justify-center gap-2.5" aria-label={`Rated ${summary.starsEarned} out of 3 stars`}>
          {[1, 2, 3].map((n) => {
            const filled = n <= summary.starsEarned;
            return (
              <div
                key={n}
                className={`w-12 h-12 rounded-2xl border border-[#1d2433]/15 flex items-center justify-center shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] ${
                  filled ? 'bg-[#e8a317]' : 'bg-[#e9dcc0]/75'
                }`}
              >
                <Star
                  className={`w-7 h-7 ${
                    filled ? 'fill-[#fffdf7] text-[#1d2433]' : 'text-[#1d2433]/30'
                  }`}
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </div>

        {/* Time & Points Breakdown */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-2.5">
            <p className="text-[11px] font-extrabold text-[#1d2433]/65 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#0f7c8c]" aria-hidden="true" />
              Time
            </p>
            <p className="font-display font-extrabold text-xl text-[#1d2433] tabular-nums mt-0.5">
              {formatSeconds(summary.timeTakenSec)}
            </p>
            {summary.isReplay && (
              <p className="text-[10px] font-bold text-[#0f7c8c]">
                Best {formatSeconds(summary.bestTimeSec)}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-2.5">
            <p className="text-[11px] font-extrabold text-[#1d2433]/65 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#e8a317]" aria-hidden="true" />
              Points
            </p>
            <p className="font-display font-extrabold text-xl text-[#2f8f4e] tabular-nums mt-0.5">
              {summary.isReplay ? '0' : `+${pointsAwarded}`}
            </p>
            <p className="text-[10px] font-bold text-[#1d2433]/65">
              {summary.isReplay
                ? 'Replay (already earned)'
                : speedBonusAwarded
                  ? `+15 & +${speedBonusPoints} speed!`
                  : '+15 hunt reward'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-2.5">
            <p className="text-[11px] font-extrabold text-[#1d2433]/65">
              Decoys Hit
            </p>
            <p className="font-display font-extrabold text-xl text-[#1d2433] tabular-nums mt-0.5">
              {summary.decoysClicked}
            </p>
            <p className="text-[10px] font-bold text-[#1d2433]/65">
              {summary.decoysClicked === 0 ? 'Flawless!' : `+${summary.decoysClicked * 5}s penalty`}
            </p>
          </div>
        </div>

        {/* Collectible Souvenir Card Unlocked */}
        <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-3.5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex flex-col sm:flex-row items-center gap-3.5">
          <div className="w-full sm:w-36 h-20 rounded-xl border border-[#1d2433]/15 overflow-hidden shrink-0 bg-[#e9dcc0] flex items-center justify-center">
            {sceneKey ? (
              <MelakaSouvenirIllustration
                sceneKey={sceneKey}
                attractionName={summary.souvenir.attractionName}
              />
            ) : extraSceneKey ? (
              <ExtraSouvenirIllustration
                sceneKey={extraSceneKey}
                attractionName={summary.souvenir.attractionName}
              />
            ) : newCitySceneKey ? (
              <NewCitySouvenirIllustration
                sceneKey={newCitySceneKey}
                attractionName={summary.souvenir.attractionName}
              />
            ) : borneoSceneKey ? (
              <EastCoastBorneoSouvenirIllustration
                sceneKey={borneoSceneKey}
                attractionName={summary.souvenir.attractionName}
              />
            ) : (
              <LandmarkIllustration id={fallbackLandmarkId} size={64} />
            )}
          </div>
          <div className="min-w-0 text-center sm:text-left">
            <span className="inline-block text-[10px] font-extrabold tracking-wider uppercase text-[#e2552d]">
              {summary.souvenir.newlyUnlocked
                ? 'Souvenir Card Unlocked!'
                : 'Souvenir Card Collected'}
            </span>
            <p className="font-display font-extrabold text-base text-[#1d2433] leading-tight mt-0.5">
              {summary.souvenir.attractionName}
            </p>
            <p className="text-xs font-semibold text-[#1d2433]/75 leading-snug mt-1">
              {summary.souvenir.funFact}
            </p>
          </div>
        </div>

        {/* Destination Exploration Progress */}
        <div className="rounded-xl border-2 border-[#0f7c8c]/40 bg-[#8fd3f4]/18 px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#1d2433]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0f7c8c]" aria-hidden="true" />
              {cityShortName}: {summary.destinationProgress.exploredCount} of{' '}
              {summary.destinationProgress.totalAttractions} attractions explored
            </span>
            <span className="tabular-nums text-[#0f7c8c]">{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full border border-[#1d2433] bg-[#fbf4e4] overflow-hidden">
            <div
              className="h-full bg-[#2f8f4e] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Newly Earned Badge Highlight (e.g., Mata Helang) */}
        {newlyEarnedBadges.length > 0 && (
          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#e8a317]/20 p-3 flex flex-wrap items-center justify-center gap-3">
            {newlyEarnedBadges.map((badge) => (
              <div key={badge.id} className="flex items-center gap-2.5">
                <BadgeMedal
                  title={badge.name}
                  unlocked
                  compact
                  accentColor={getBadgeAccentColor(badge.icon)}
                  icon={getBadgeIconNode(badge.icon, 'w-5 h-5')}
                />
                <div className="text-left">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#b36b00]">
                    Badge Unlocked!
                  </p>
                  <p className="font-display font-extrabold text-sm text-[#1d2433] leading-tight">
                    {badge.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Next Step Actions */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 pt-1">
          {hasNextAttraction && (
            <ChunkyButton
              size="sm"
              variant="jungle"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={onNextAttraction}
            >
              {nextAttractionName ? 'Next attraction' : 'Next attraction'}
            </ChunkyButton>
          )}
          <ChunkyButton
            size="sm"
            variant="teal"
            icon={<HelpCircle className="w-4 h-4" />}
            onClick={onAnswerQuiz}
          >
            Answer this place&apos;s quiz
          </ChunkyButton>
          <ChunkyButton
            size="sm"
            variant="cream"
            icon={<Compass className="w-4 h-4" />}
            onClick={onBackToMap}
          >
            Back to map
          </ChunkyButton>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0f7c8c] hover:text-[#1d2433] underline-offset-2 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Play again to beat your best time</span>
          </button>
        </div>
      </div>
    </div>
  );
};

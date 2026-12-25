import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, Lock, Plane, Sparkles } from 'lucide-react';
import { BadgeMedal, ChunkyButton } from '../ui';
import { LandmarkIllustration, PlayerAvatar } from '../art';
import type { LandmarkId } from '../../data/travelData';
import type {
  EarnedBadgeDTO,
  StampProgressionDTO,
} from '../../utils/authApi';
import { getBadgeAccentColor, getBadgeIconNode } from './BadgeIcon';
import { MelakaSouvenirIllustration, resolveMelakaSceneKey } from './MelakaScenes';
import { ExtraSouvenirIllustration, resolveExtraSceneKey } from './CityScenes';
import {
  NewCitySouvenirIllustration,
  resolveDestinationCardSceneKey,
  resolveNewCitySceneKey,
} from './NewCityScenes';
import {
  EastCoastBorneoSouvenirIllustration,
  resolveEastCoastBorneoCardKey,
  resolveEastCoastBorneoSceneKey,
} from './EastCoastBorneoScenes';
import { audioEngine } from '../../utils/audio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface SouvenirPreviewInfo {
  attractionName: string;
  funFact: string;
}

interface DestinationStampModalProps {
  destinationName: string;
  state: string;
  travellerName: string;
  newlyEarnedBadges?: EarnedBadgeDTO[];
  souvenirCard?: SouvenirPreviewInfo | null;
  stampProgression?: StampProgressionDTO | null;
  onFlyToDestination?: (destinationId: number) => void;
  onBackToMap?: (recommendedDestinationId: number | null) => void;
  onCreatePostcard?: () => void;
  onOpenStorybook?: () => void;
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

const CONFETTI_PIECES = [
  { left: '8%', delay: '0s', color: '#2f8f4e' },
  { left: '16%', delay: '0.18s', color: '#e8a317' },
  { left: '25%', delay: '0.09s', color: '#0f7c8c' },
  { left: '34%', delay: '0.28s', color: '#e2552d' },
  { left: '43%', delay: '0.05s', color: '#8fd3f4' },
  { left: '52%', delay: '0.22s', color: '#e8a317' },
  { left: '61%', delay: '0.12s', color: '#2f8f4e' },
  { left: '70%', delay: '0.32s', color: '#e2552d' },
  { left: '79%', delay: '0.15s', color: '#0f7c8c' },
  { left: '88%', delay: '0.25s', color: '#e8a317' },
  { left: '94%', delay: '0.08s', color: '#2f8f4e' },
];

function resolveStampArtwork(name: string): LandmarkId {
  const lower = name.toLowerCase();
  if (lower.includes('george town') || lower.includes('penang')) {
    return 'penang-shophouses';
  }
  if (lower.includes('melaka')) {
    return 'a-famosa';
  }
  return 'petronas-towers';
}

export const DestinationStampModal: React.FC<DestinationStampModalProps> = ({
  destinationName,
  state,
  travellerName,
  newlyEarnedBadges = [],
  souvenirCard = null,
  stampProgression = null,
  onFlyToDestination,
  onBackToMap,
  onCreatePostcard,
  onOpenStorybook,
  onClose,
}) => {
  const reducedMotion = useReducedMotion();
  const [stamped, setStamped] = useState(reducedMotion);
  const [showWhereNext, setShowWhereNext] = useState(reducedMotion);
  const artworkId = resolveStampArtwork(destinationName);
  const destSceneKey = resolveDestinationCardSceneKey(destinationName);
  const destBorneoKey = destSceneKey
    ? null
    : resolveEastCoastBorneoCardKey(destinationName);

  useEffect(() => {
    if (reducedMotion) {
      audioEngine.playThud();
      setStamped(true);
      setShowWhereNext(true);
      return;
    }

    const stampTimer = window.setTimeout(() => {
      setStamped(true);
      audioEngine.playThud();
    }, 360);

    const nextTimer = window.setTimeout(() => {
      setShowWhereNext(true);
    }, 1050);

    return () => {
      window.clearTimeout(stampTimer);
      window.clearTimeout(nextTimer);
    };
  }, [reducedMotion]);

  const souvenirMelakaKey = souvenirCard
    ? resolveMelakaSceneKey(souvenirCard.attractionName)
    : null;
  const souvenirExtraKey =
    souvenirCard && !souvenirMelakaKey
      ? resolveExtraSceneKey(souvenirCard.attractionName)
      : null;
  const souvenirNewKey =
    souvenirCard && !souvenirMelakaKey && !souvenirExtraKey
      ? resolveNewCitySceneKey(souvenirCard.attractionName)
      : null;
  const souvenirBorneoKey =
    souvenirCard && !souvenirMelakaKey && !souvenirExtraKey && !souvenirNewKey
      ? resolveEastCoastBorneoSceneKey(souvenirCard.attractionName)
      : null;

  const hasProgression = Boolean(stampProgression);
  const nextDestinations = stampProgression?.nextDestinations ?? [];
  const allUnlockedCompleted = stampProgression?.allUnlockedCompleted ?? false;
  const recommendedId = stampProgression?.recommendedNextDestinationId ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="destination-stamp-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/80 backdrop-blur-md overflow-y-auto"
    >
      {/* Confetti celebration shower */}
      {!reducedMotion && stamped && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              style={{
                left: piece.left,
                top: '-18px',
                backgroundColor: piece.color,
                animationDelay: piece.delay,
              }}
              className="absolute w-3 h-4 rounded-sm border border-[#1d2433]/35 animate-wq-confetti"
            />
          ))}
        </div>
      )}

      <motion.div
        initial={reducedMotion ? undefined : { opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative w-full max-w-2xl rounded-[32px] border border-[#1d2433]/15 bg-[#0f7c8c] p-4 sm:p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] my-auto space-y-4"
      >
        {/* Opening Passport Spread */}
        <motion.div
          initial={reducedMotion ? undefined : { scaleX: 0.72, opacity: 0.6 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="relative grid grid-cols-1 sm:grid-cols-2 rounded-3xl border border-[#1d2433]/15 paper-grain overflow-hidden shadow-inner"
        >
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-[#1d2433]/10 via-[#1d2433]/25 to-[#1d2433]/10 z-10 pointer-events-none"
          />

          {/* Left Page: Traveller Passport Info */}
          <div className="p-5 flex flex-col items-center justify-center text-center border-b-2 sm:border-b-0 sm:border-r-2 border-[#1d2433]/20 space-y-2.5">
            <p className="text-[11px] font-extrabold tracking-widest text-[#0f7c8c]">
              WANDERQUEST MY · PASSPORT
            </p>
            <div className="rounded-2xl border border-[#1d2433]/15 bg-[#8fd3f4]/30 p-2">
              <PlayerAvatar
                hatColor="#e8a317"
                shirtColor="#0f7c8c"
                size={80}
              />
            </div>
            <div>
              <p className="font-display font-extrabold text-xl text-[#1d2433]">
                {travellerName}
              </p>
              <p className="text-xs font-bold text-[#1d2433]/70 mt-0.5">
                {destinationName}, {state}
              </p>
            </div>
          </div>

          {/* Right Page: Ink Stamp Impact Zone */}
          <div className="relative p-5 min-h-[228px] flex flex-col items-center justify-center text-center overflow-hidden">
            <p
              id="destination-stamp-heading"
              className="font-display font-extrabold text-sm text-[#1d2433]/65 mb-2"
            >
              Official Destination Stamp
            </p>

            <div className="relative w-40 h-40 rounded-full border-2 border-dashed border-[#1d2433]/30 flex items-center justify-center">
              {stamped && !reducedMotion && (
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
                      animate={{ x: drop.x, y: drop.y, scale: 1, opacity: 0.85 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      style={{ width: drop.r * 2, height: drop.r * 2 }}
                      aria-hidden="true"
                      className="absolute rounded-full bg-[#2f8f4e]"
                    />
                  ))}
                </>
              )}

              {stamped && (
                <motion.div
                  initial={
                    reducedMotion
                      ? { scale: 1, opacity: 1, rotate: -7 }
                      : { scale: 2.35, opacity: 0.25, rotate: -20 }
                  }
                  animate={{ scale: 1, opacity: 1, rotate: -7 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  className="w-38 h-38 rounded-full border-[4px] border-[#2f8f4e] bg-[#fbf4e4]/95 shadow-[0_4px_0_rgba(47,143,78,0.28)] flex flex-col items-center justify-center p-2"
                >
                  <div className="w-32 h-32 rounded-full border-2 border-dashed border-[#2f8f4e] flex flex-col items-center justify-center px-2">
                    <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center">
                      {destSceneKey ? (
                        <NewCitySouvenirIllustration
                          sceneKey={destSceneKey}
                          attractionName={destinationName}
                        />
                      ) : destBorneoKey ? (
                        <EastCoastBorneoSouvenirIllustration
                          sceneKey={destBorneoKey}
                          attractionName={destinationName}
                        />
                      ) : (
                        <LandmarkIllustration id={artworkId} size={44} />
                      )}
                    </div>
                    <span className="font-display font-extrabold text-[11px] text-[#2f8f4e] leading-tight mt-1">
                      {destinationName}
                    </span>
                    <span className="text-[9px] font-extrabold text-[#e2552d]">
                      STAMPED · 100%
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Badges or Souvenir Earned */}
        {(newlyEarnedBadges.length > 0 || souvenirCard) && (
          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] p-3.5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] space-y-3">
            {newlyEarnedBadges.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3">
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
                        Badge Earned!
                      </p>
                      <p className="font-display font-extrabold text-sm text-[#1d2433] leading-tight">
                        {badge.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {souvenirCard && (
              <div className="flex items-center gap-3 rounded-xl border-2 border-[#1d2433]/20 bg-[#fffdf7] p-2.5">
                <div className="w-20 h-14 rounded-lg border border-[#1d2433]/15 overflow-hidden shrink-0 bg-[#e9dcc0] flex items-center justify-center">
                  {souvenirMelakaKey ? (
                    <MelakaSouvenirIllustration
                      sceneKey={souvenirMelakaKey}
                      attractionName={souvenirCard.attractionName}
                    />
                  ) : souvenirExtraKey ? (
                    <ExtraSouvenirIllustration
                      sceneKey={souvenirExtraKey}
                      attractionName={souvenirCard.attractionName}
                    />
                  ) : souvenirNewKey ? (
                    <NewCitySouvenirIllustration
                      sceneKey={souvenirNewKey}
                      attractionName={souvenirCard.attractionName}
                    />
                  ) : souvenirBorneoKey ? (
                    <EastCoastBorneoSouvenirIllustration
                      sceneKey={souvenirBorneoKey}
                      attractionName={souvenirCard.attractionName}
                    />
                  ) : (
                    <LandmarkIllustration id={artworkId} size={42} />
                  )}
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#e2552d]">
                    Souvenir Collected
                  </p>
                  <p className="font-display font-extrabold text-sm text-[#1d2433] leading-tight">
                    {souvenirCard.attractionName}
                  </p>
                  <p className="text-[11px] font-semibold text-[#1d2433]/75 line-clamp-2 leading-snug">
                    {souvenirCard.funFact}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Where Next? Section */}
        {showWhereNext && hasProgression && (
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] p-4 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] space-y-3"
          >
            {allUnlockedCompleted ? (
              <div className="text-center space-y-3 py-2">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1d2433]/15 bg-[#e8a317] px-3 py-1 text-xs font-extrabold text-[#1d2433]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {stampProgression?.userStampCount ?? 0} /{' '}
                    {stampProgression?.totalDestinations ?? 0} stamps collected
                  </span>
                </div>
                <p className="font-display font-extrabold text-lg sm:text-xl text-[#1d2433] leading-snug">
                  Semua dah siap! More destinations unlock as you collect stamps
                </p>
                {stampProgression && stampProgression.lockedRemainingCount > 0 && (
                  <p className="text-xs font-bold text-[#4b5563] inline-flex items-center justify-center gap-1">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    {stampProgression.lockedRemainingCount} locked destination
                    {stampProgression.lockedRemainingCount === 1 ? '' : 's'} left on the map
                  </p>
                )}
                <div>
                  <ChunkyButton
                    size="sm"
                    variant="teal"
                    icon={<Compass className="w-4 h-4" />}
                    onClick={() =>
                      onBackToMap ? onBackToMap(null) : onClose()
                    }
                  >
                    Back to Map
                  </ChunkyButton>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-extrabold text-lg text-[#1d2433]">
                    Where next?
                  </h3>
                  <span className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
                    {stampProgression?.userStampCount ?? 0} /{' '}
                    {stampProgression?.totalDestinations ?? 0} stamped
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {nextDestinations.slice(0, 4).map((dest) => {
                    const cardScene = resolveDestinationCardSceneKey(dest.name);
                    const cardBorneo = cardScene
                      ? null
                      : resolveEastCoastBorneoCardKey(dest.name);
                    const cardLandmark = resolveStampArtwork(dest.name);
                    return (
                      <div
                        key={dest.id}
                        className={`rounded-2xl border border-[#1d2433]/15 p-3 flex flex-col justify-between gap-2.5 ${
                          dest.justUnlocked ? 'bg-[#fff7db]' : 'bg-[#fffdf7]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-12 h-12 rounded-xl border border-[#1d2433]/15 overflow-hidden shrink-0 bg-[#8fd3f4]/25 flex items-center justify-center">
                            {cardScene ? (
                              <NewCitySouvenirIllustration
                                sceneKey={cardScene}
                                attractionName={dest.name}
                              />
                            ) : cardBorneo ? (
                              <EastCoastBorneoSouvenirIllustration
                                sceneKey={cardBorneo}
                                attractionName={dest.name}
                              />
                            ) : (
                              <LandmarkIllustration id={cardLandmark} size={40} />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            {dest.justUnlocked && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-[#1d2433] bg-[#e8a317] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#1d2433] mb-0.5">
                                <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                                Just unlocked!
                              </span>
                            )}
                            <p className="font-display font-extrabold text-sm text-[#1d2433] leading-tight">
                              {dest.name}
                            </p>
                            <p className="text-[11px] font-bold text-[#0f7c8c]">
                              {dest.state} · {dest.challengesSolved}/{dest.challengesTotal} solved
                            </p>
                          </div>
                        </div>

                        <ChunkyButton
                          size="sm"
                          variant={dest.justUnlocked ? 'orange' : 'jungle'}
                          className="w-full"
                          icon={<Plane className="w-4 h-4" />}
                          onClick={() =>
                            onFlyToDestination
                              ? onFlyToDestination(dest.id)
                              : onBackToMap
                                ? onBackToMap(dest.id)
                                : onClose()
                          }
                        >
                          Fly there
                        </ChunkyButton>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[#fbf4e4]">
          <p className="font-display font-bold text-sm sm:text-base text-center sm:text-left">
            Tahniah! You stamped{' '}
            <span className="text-[#e8a317]">{destinationName}</span>!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            {onCreatePostcard && (
              <ChunkyButton size="sm" variant="orange" onClick={onCreatePostcard}>
                AI Postcard
              </ChunkyButton>
            )}
            {onOpenStorybook && (
              <ChunkyButton size="sm" variant="jungle" onClick={onOpenStorybook}>
                Read Chapter
              </ChunkyButton>
            )}
            {onBackToMap && !allUnlockedCompleted && (
              <ChunkyButton
                size="sm"
                variant="cream"
                icon={<ArrowRight className="w-4 h-4" />}
                onClick={() => onBackToMap(recommendedId)}
              >
                View Map
              </ChunkyButton>
            )}
            <ChunkyButton size="sm" variant="gold" onClick={onClose}>
              Keep Exploring
            </ChunkyButton>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

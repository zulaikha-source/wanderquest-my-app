import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Compass, Lock, MapPin, Plane, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LandmarkId } from '../../data/travelData';
import { LandmarkIllustration } from '../art';
import { PaperCard, PlacePhotoImage, RibbonHeader } from '../ui';
import { usePlacePhotos } from '../../hooks/usePlacePhotos';
import { RealLeafletMap } from './RealLeafletMap';
import {
  NewCitySouvenirIllustration,
  resolveDestinationCardSceneKey,
} from './NewCityScenes';
import {
  EastCoastBorneoSouvenirIllustration,
  resolveEastCoastBorneoCardKey,
} from './EastCoastBorneoScenes';
import {
  fetchDestinationById,
  fetchDestinationsWithProgress,
  type AuthUserDTO,
  type DestinationDetailDTO,
  type DestinationWithProgressDTO,
} from '../../utils/authApi';
import { audioEngine } from '../../utils/audio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface MapExplorerPageProps {
  user: AuthUserDTO;
  autoFlyDestinationId?: number | null;
  highlightDestinationId?: number | null;
  onAutoFlyConsumed?: () => void;
  onOpenDestination: (destination: DestinationDetailDTO) => void;
  onErrorToast: (title: string, message: string) => void;
}

function resolveLandmarkArtwork(name: string): LandmarkId {
  const lower = name.toLowerCase();
  if (lower.includes('george town') || lower.includes('penang')) return 'penang-shophouses';
  if (lower.includes('melaka')) return 'a-famosa';
  return 'petronas-towers';
}

export const MapExplorerPage: React.FC<MapExplorerPageProps> = ({
  user,
  autoFlyDestinationId = null,
  highlightDestinationId = null,
  onAutoFlyConsumed,
  onOpenDestination,
  onErrorToast,
}) => {
  const reducedMotion = useReducedMotion();
  const placePhotos = usePlacePhotos();
  const [destinations, setDestinations] = useState<DestinationWithProgressDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [flyToDestination, setFlyToDestination] =
    useState<DestinationWithProgressDTO | null>(null);
  const [travellingDest, setTravellingDest] =
    useState<DestinationWithProgressDTO | null>(null);
  const [pulseActive, setPulseActive] = useState(true);
  const busyRef = useRef(false);
  const autoFlyHandledRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void fetchDestinationsWithProgress()
      .then((list) => {
        if (active) setDestinations(list);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to load Malaysia map destinations.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stampedCount = useMemo(
    () => destinations.filter((d) => d.stamped).length,
    [destinations]
  );

  const handleTravelToDestination = useCallback(
    async (dest: DestinationWithProgressDTO) => {
      if (!dest.unlocked) {
        const noun = dest.requiredStamps === 1 ? 'stamp' : 'stamps';
        onErrorToast(
          `Belum sampai — ${dest.name}`,
          `Earn ${dest.requiredStamps} passport ${noun} to unlock ${dest.name}.`
        );
        return;
      }
      if (busyRef.current) return;
      busyRef.current = true;
      audioEngine.playOpen();

      setFlyToDestination(dest);
      setTravellingDest(dest);

      const isBorneo = dest.state === 'Sabah' || dest.state === 'Sarawak';
      const flightDurationMs = reducedMotion ? 260 : isBorneo ? 1450 : 1200;

      try {
        const [detail] = await Promise.all([
          fetchDestinationById(dest.id),
          new Promise<void>((resolve) => {
            window.setTimeout(resolve, flightDurationMs);
          }),
        ]);
        setTravellingDest(null);
        onOpenDestination(detail);
      } catch (err) {
        setTravellingDest(null);
        onErrorToast(
          'Could Not Open Destination',
          err instanceof Error ? err.message : 'Please try clicking that destination again.'
        );
      } finally {
        busyRef.current = false;
      }
    },
    [onErrorToast, onOpenDestination, reducedMotion]
  );

  const recommendedDestId = useMemo(() => {
    if (highlightDestinationId !== null) {
      const match = destinations.find(
        (d) => d.id === highlightDestinationId && d.unlocked && !d.stamped
      );
      if (match) return match.id;
    }
    const firstOpen = destinations.find((d) => d.unlocked && !d.stamped);
    return firstOpen?.id ?? null;
  }, [destinations, highlightDestinationId]);

  useEffect(() => {
    if (!recommendedDestId) return;
    setPulseActive(true);
    const timer = window.setTimeout(() => {
      setPulseActive(false);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [recommendedDestId]);

  useEffect(() => {
    if (
      loading ||
      !autoFlyDestinationId ||
      destinations.length === 0 ||
      autoFlyHandledRef.current === autoFlyDestinationId
    ) {
      return;
    }
    const target = destinations.find((d) => d.id === autoFlyDestinationId);
    autoFlyHandledRef.current = autoFlyDestinationId;
    onAutoFlyConsumed?.();
    if (target && target.unlocked) {
      void handleTravelToDestination(target);
    }
  }, [autoFlyDestinationId, destinations, handleTravelToDestination, loading, onAutoFlyConsumed]);

  return (
    <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6 overflow-x-clip">
      {/* Top Map Summary Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <RibbonHeader
          title="Malaysia Adventure Map"
          subtitle={`${user.displayName} · Level ${user.level} · ${user.totalPoints} pts`}
          tone="jungle"
        />

        <div className="flex items-center gap-3 text-sm font-extrabold text-[#1d2433]">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#0f7c8c]" aria-hidden="true" />
            <span className="tabular-nums">
              {stampedCount} / {destinations.length} destinations stamped
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#0f7c8c]">Click a pin or card to fly</span>
        </div>
      </div>

      {loading ? (
        <PaperCard>
          <p className="py-12 text-center font-display font-bold text-lg text-[#1d2433]/75">
            Unfolding Malaysia OpenStreetMap &amp; loading your progress...
          </p>
        </PaperCard>
      ) : loadError ? (
        <PaperCard>
          <p role="alert" className="py-6 text-center font-bold text-[#e2552d]">
            {loadError}
          </p>
        </PaperCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive OpenStreetMap of Malaysia (sticky so it stays in view while the cards scroll) */}
          <div className="lg:col-span-7 flex flex-col min-w-0 lg:sticky lg:top-24">
            <div className="flex-1 rounded-[26px] border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 border-b border-[#1d2433]/10 bg-[#e9c893]/45 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#1d2433]">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#e2552d]" aria-hidden="true" />
                  Interactive Malaysia Map (OpenStreetMap)
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#e2552d] border border-[#1d2433]" />
                    Unstamped
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#2f8f4e] border border-[#1d2433]" />
                    Stamped
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#6b7280] border border-[#1d2433]" />
                    Belum sampai
                  </span>
                </div>
              </div>

              <div className="h-[460px] lg:h-[min(640px,calc(100vh-170px))]">
                <RealLeafletMap
                  destinations={destinations}
                  selectedDestinationId={flyToDestination?.id ?? null}
                  highlightedDestinationId={pulseActive ? recommendedDestId : null}
                  flyToDestination={flyToDestination}
                  onSelectDestination={handleTravelToDestination}
                />
              </div>
            </div>
          </div>

          {/* Right: Destination Cards with User Progress Bars */}
          <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
            {destinations.map((dest, idx) => {
              const awning = idx % 3 === 0 ? 'teal' : idx % 3 === 1 ? 'orange' : 'jungle';
              const artworkId = resolveLandmarkArtwork(dest.name);
              const cardSceneKey = resolveDestinationCardSceneKey(dest.name);
              const borneoCardKey = resolveEastCoastBorneoCardKey(dest.name);
              const isLocked = !dest.unlocked;
              const progressPercent =
                dest.challengesTotal > 0
                  ? Math.min(100, Math.round((dest.challengesSolved / dest.challengesTotal) * 100))
                  : dest.stamped
                    ? 100
                    : 0;
              const stampNoun = dest.requiredStamps === 1 ? 'stamp' : 'stamps';

              const isRecommended = pulseActive && dest.id === recommendedDestId;

              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => void handleTravelToDestination(dest)}
                  aria-disabled={isLocked}
                  className={`text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-[24px] cursor-pointer group ${
                    isLocked ? 'opacity-80' : ''
                  } ${isRecommended ? 'ring-4 ring-[#e8a317] ring-offset-2 ring-offset-[#fbf4e4]' : ''}`}
                >
                  <PaperCard
                    awningVariant={awning}
                    awningLabel={
                      isLocked
                        ? `${dest.state} · Belum sampai`
                        : isRecommended
                          ? `${dest.state} · Next stop`
                          : dest.state
                    }
                    interactive={!isLocked}
                    className={`transition-transform duration-150 ${
                      isLocked ? 'grayscale-[0.55]' : 'group-hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative w-24 h-24 rounded-2xl border border-[#1d2433]/15 bg-[#8fd3f4]/25 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                        <PlacePhotoImage
                          photo={placePhotos.destinations[String(dest.id)]}
                          alt={`Photo of ${dest.name}, ${dest.state}`}
                          className="absolute inset-0"
                          fallback={
                            cardSceneKey ? (
                              <NewCitySouvenirIllustration
                                sceneKey={cardSceneKey}
                                attractionName={dest.name}
                              />
                            ) : borneoCardKey ? (
                              <EastCoastBorneoSouvenirIllustration
                                sceneKey={borneoCardKey}
                                attractionName={dest.name}
                              />
                            ) : (
                              <LandmarkIllustration id={artworkId} size={62} />
                            )
                          }
                        />
                        {isLocked && (
                          <div className="absolute inset-0 bg-[#1d2433]/40 flex items-center justify-center">
                            <span className="w-8 h-8 rounded-full border-2 border-[#fbf4e4] bg-[#1d2433]/80 flex items-center justify-center">
                              <Lock className="w-4 h-4 text-[#fbf4e4]" aria-hidden="true" />
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="font-display font-extrabold text-xl text-[#1d2433] leading-tight group-hover:text-[#0f7c8c] transition-colors">
                              {dest.name}
                            </h2>
                            <p className="text-xs font-bold text-[#0f7c8c]">
                              {dest.state} · {dest.attractionCount} attractions
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 text-xs font-extrabold whitespace-nowrap shrink-0 ${
                              isLocked
                                ? 'text-[#4b5563]'
                                : dest.stamped
                                  ? 'text-[#2f8f4e]'
                                  : 'text-[#1d2433]/65'
                            }`}
                          >
                            {isLocked ? (
                              <>
                                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Belum sampai</span>
                              </>
                            ) : dest.stamped ? (
                              <>
                                <Check className="w-4 h-4" aria-hidden="true" />
                                <span>Stamped</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5 text-[#e8a317]" aria-hidden="true" />
                                <span>Explore</span>
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-sm text-[#1d2433]/80 line-clamp-2 leading-snug">
                          {dest.description}
                        </p>

                        {/* Unlock requirement OR Challenges Solved Progress Bar */}
                        {isLocked ? (
                          <div className="pt-1.5 flex items-center justify-between gap-2 text-xs font-extrabold text-[#4b5563]">
                            <span className="inline-flex items-center gap-1">
                              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                              Unlock with {dest.requiredStamps} {stampNoun}
                            </span>
                            <span className="tabular-nums text-[#0f7c8c]">
                              {dest.userStampCount} / {dest.requiredStamps} stamps
                            </span>
                          </div>
                        ) : (
                          <div className="pt-1.5 space-y-1">
                            <div className="flex items-center justify-between text-xs font-extrabold text-[#1d2433]/80 tabular-nums">
                              <span>Challenges solved</span>
                              <span>
                                {dest.challengesSolved} / {dest.challengesTotal}
                              </span>
                            </div>
                            <div
                              role="progressbar"
                              aria-valuenow={dest.challengesSolved}
                              aria-valuemin={0}
                              aria-valuemax={Math.max(1, dest.challengesTotal)}
                              aria-label={`${dest.name} challenges solved: ${dest.challengesSolved} of ${dest.challengesTotal}`}
                              className="h-3 w-full rounded-full bg-[#e6dcc4] border border-[#1d2433]/15 overflow-hidden"
                            >
                              <div
                                style={{ width: `${progressPercent}%` }}
                                className={`h-full rounded-full transition-[width] duration-300 ${
                                  dest.stamped ? 'bg-[#2f8f4e]' : 'bg-[#e8a317]'
                                }`}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </PaperCard>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Travelling Flight Animation Overlay (Plane crossing the screen / South China Sea) */}
      <AnimatePresence>
        {travellingDest && (() => {
          const isBorneoFlight =
            travellingDest.state === 'Sabah' || travellingDest.state === 'Sarawak';
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              role="status"
              aria-live="polite"
              className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#0f7c8c]/85 backdrop-blur-sm px-4 overflow-hidden"
            >
              <div className="relative w-full max-w-2xl flex flex-col items-center gap-5">
                {/* Flight Track + Plane Crossing Screen */}
                <div className="relative w-full h-32 flex items-center justify-center overflow-hidden">
                  {isBorneoFlight ? (
                    <svg
                      viewBox="0 0 640 120"
                      className="w-full h-full"
                      aria-hidden="true"
                    >
                      <text
                        x="54"
                        y="108"
                        fill="#fbf4e4"
                        fontSize="13"
                        fontWeight="800"
                        textAnchor="middle"
                        fontFamily="Nunito, sans-serif"
                      >
                        Peninsula
                      </text>
                      <text
                        x="320"
                        y="108"
                        fill="#fff7db"
                        fontSize="12"
                        fontWeight="800"
                        textAnchor="middle"
                        opacity="0.92"
                        fontFamily="Nunito, sans-serif"
                      >
                        South China Sea
                      </text>
                      <text
                        x="586"
                        y="108"
                        fill="#fbf4e4"
                        fontSize="13"
                        fontWeight="800"
                        textAnchor="middle"
                        fontFamily="Nunito, sans-serif"
                      >
                        Borneo
                      </text>
                      <path
                        d="M 54 82 Q 320 -10 586 82"
                        fill="none"
                        stroke="#fbf4e4"
                        strokeWidth="4"
                        strokeDasharray="10 10"
                        strokeOpacity="0.85"
                      />
                      <path
                        d="M 150 92 Q 175 86 200 92 T 250 92 T 300 92 T 350 92 T 400 92 T 450 92 T 490 92"
                        fill="none"
                        stroke="#8fd3f4"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        opacity="0.8"
                      />
                    </svg>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-full border-t-[4px] border-dashed border-[#fbf4e4]/80"
                    />
                  )}
                  <motion.div
                    initial={
                      reducedMotion
                        ? { left: '50%', top: '42%', opacity: 1 }
                        : isBorneoFlight
                          ? { left: '6%', top: '64%', rotate: -22 }
                          : { x: '-15%', y: 12, rotate: -6 }
                    }
                    animate={
                      reducedMotion
                        ? { left: '50%', top: '42%', opacity: 1 }
                        : isBorneoFlight
                          ? {
                              left: ['6%', '50%', '92%'],
                              top: ['64%', '16%', '64%'],
                              rotate: [-22, 0, 22],
                            }
                          : { x: '112%', y: [-8, -14, -4], rotate: [2, -3, 3] }
                    }
                    transition={{
                      duration: reducedMotion ? 0.2 : isBorneoFlight ? 1.35 : 1.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`absolute flex items-center gap-2 ${
                      isBorneoFlight || reducedMotion
                        ? '-translate-x-1/2 -translate-y-1/2'
                        : 'left-0'
                    }`}
                  >
                    <div className="rounded-2xl border border-[#1d2433]/15 bg-[#e8a317] p-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] text-[#1d2433]">
                      <Plane className="w-7 h-7" aria-hidden="true" />
                    </div>
                  </motion.div>
                </div>

                <div className="rounded-3xl border border-[#1d2433]/15 bg-[#fbf4e4] px-7 py-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] text-center">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#0f7c8c]">
                    {isBorneoFlight
                      ? `Crossing the South China Sea · ${travellingDest.state}`
                      : `Now Departing · ${travellingDest.state}`}
                  </p>
                  <p className="font-display font-extrabold text-2xl text-[#1d2433]">
                    Travelling to {travellingDest.name}...
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </section>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import 'pannellum/build/pannellum.css';
import 'pannellum/build/pannellum.js';
import {
  Camera,
  Check,
  Clock,
  Compass,
  Eye,
  Lightbulb,
  Loader2,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import type { LandmarkId } from '../../data/travelData';
import {
  recordHotspotDecoy,
  requestHotspotHint,
  startHotspotHunt,
  type AttractionHotspotDTO,
  type AttractionHuntCompletionDTO,
} from '../../utils/authApi';
import { KancilMascot } from '../art';
import { getMalaysiaTimeInfo } from '../../utils/malaysiaTime';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { audioEngine } from '../../utils/audio';
import { HiddenObjectScene } from './HiddenObjectScene';
import type { PlacePhoto } from '../../hooks/usePlacePhotos';

interface PannellumViewerInstance {
  on(event: 'error' | 'load', listener: (msg?: string) => void): void;
  setYaw?(yaw: number, animated?: boolean | number): void;
  destroy(): void;
}

declare global {
  interface Window {
    pannellum?: {
      viewer(
        container: HTMLElement | string,
        config: Record<string, unknown>
      ): PannellumViewerInstance;
    };
  }
}

interface PannellumViewerProps {
  attractionId: number;
  attractionName: string;
  destinationName: string;
  panoramaUrl: string | null;
  /** Real photo of the attraction (Wikimedia Commons) used as the hunt backdrop. */
  scenePhoto?: PlacePhoto | null;
  hotspots?: AttractionHotspotDTO[];
  huntCompletion?: AttractionHuntCompletionDTO | null;
  replayMode?: boolean;
  replayFoundIds?: number[] | null;
  celebrating?: boolean;
  findingHotspotId?: number | null;
  onFindHotspot?: (hotspotId: number) => void;
  onStartReplay?: () => void;
  onUserStatsUpdated?: (stats: {
    totalPoints: number;
    xp: number;
    level: number;
    levelTitle?: string;
  }) => void;
  onErrorToast?: (title: string, message: string) => void;
}

function sanitizePanoramaUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function resolveIllustrationKey(attractionName: string, destinationName: string): LandmarkId {
  const combined = `${attractionName} ${destinationName}`.toLowerCase();
  if (combined.includes('kek lok si')) return 'kek-lok-si';
  if (combined.includes('penang hill')) return 'penang-hill';
  if (combined.includes('armenian') || combined.includes('shophouse') || combined.includes('george town')) {
    return 'penang-shophouses';
  }
  if (combined.includes('famosa')) return 'a-famosa';
  if (combined.includes('christ church') || combined.includes('dutch square') || combined.includes('jonker') || combined.includes('melaka')) {
    return 'christ-church';
  }
  if (combined.includes('merdeka') || combined.includes('abdul samad')) return 'merdeka-square';
  return 'petronas-towers';
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

const PANNELLUM_DECOYS = [
  { id: 'p-decoy-1', pitch: -14, yaw: -32 },
  { id: 'p-decoy-2', pitch: 9, yaw: -115 },
  { id: 'p-decoy-3', pitch: -10, yaw: 64 },
];

export const PannellumViewer: React.FC<PannellumViewerProps> = ({
  attractionId,
  attractionName,
  destinationName,
  panoramaUrl,
  scenePhoto = null,
  hotspots = [],
  huntCompletion = null,
  replayMode = false,
  replayFoundIds = null,
  celebrating = false,
  findingHotspotId = null,
  onFindHotspot,
  onStartReplay,
  onUserStatsUpdated,
  onErrorToast,
}) => {
  const reducedMotion = useReducedMotion();
  const sky = useMemo(() => getMalaysiaTimeInfo(), []);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<PannellumViewerInstance | null>(null);
  const hotspotDomRefs = useRef<Map<number, HTMLElement>>(new Map());
  const onFindRef = useRef(onFindHotspot);
  onFindRef.current = onFindHotspot;

  const [viewerError, setViewerError] = useState(false);
  const [isEquirectangularValid, setIsEquirectangularValid] = useState(false);
  const [remainingSec, setRemainingSec] = useState<number>(60);
  const [penaltySec, setPenaltySec] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [decoyBanner, setDecoyBanner] = useState<{ text: string; key: number } | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [kancilHint, setKancilHint] = useState<{
    direction: 'left' | 'centre' | 'right';
    message: string;
    pointsDeducted: number;
  } | null>(null);

  const safeUrl = useMemo(() => sanitizePanoramaUrl(panoramaUrl), [panoramaUrl]);
  const illustrationId = useMemo(
    () => resolveIllustrationKey(attractionName, destinationName),
    [attractionName, destinationName]
  );

  const effectiveHotspots = useMemo(() => {
    if (!replayFoundIds) return hotspots;
    const set = new Set(replayFoundIds);
    return hotspots.map((h) => ({ ...h, found: set.has(h.id) }));
  }, [hotspots, replayFoundIds]);

  const foundCount = effectiveHotspots.filter((h) => h.found).length;
  const allFound = effectiveHotspots.length > 0 && foundCount >= effectiveHotspots.length;
  const isPreviouslyCompleted = Boolean(huntCompletion?.completed);

  // Start / sync server-tracked 60-second speed bonus timer for this attraction
  useEffect(() => {
    setKancilHint(null);
    setDecoyBanner(null);

    if (effectiveHotspots.length === 0 || (allFound && !replayMode)) {
      setTimerActive(false);
      return;
    }

    let cancelled = false;
    void startHotspotHunt(attractionId, { replay: replayMode })
      .then((res) => {
        if (cancelled) return;
        setRemainingSec(res.remainingSec);
        setPenaltySec(res.penaltySec);
        setTimerActive(true);
      })
      .catch(() => {
        if (cancelled) return;
        setRemainingSec(60);
        setPenaltySec(0);
        setTimerActive(true);
      });

    return () => {
      cancelled = true;
    };
  }, [attractionId, allFound, effectiveHotspots.length, replayMode]);

  // Smooth local countdown synced with server penalty adjustments
  useEffect(() => {
    if (!timerActive || allFound || remainingSec <= 0) return;
    const timerId = window.setInterval(() => {
      setRemainingSec((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [timerActive, allFound, remainingSec]);

  // Auto-hide decoy banner after a moment
  useEffect(() => {
    if (!decoyBanner) return;
    const id = window.setTimeout(() => setDecoyBanner(null), 2600);
    return () => window.clearTimeout(id);
  }, [decoyBanner]);

  const handleDecoyClick = useCallback(async () => {
    audioEngine.playWrong();
    setDecoyBanner({
      text: 'Bukan ni! Try again (+5s penalty)',
      key: Date.now(),
    });
    try {
      const res = await recordHotspotDecoy(attractionId);
      setRemainingSec(res.remainingSec);
      setPenaltySec(res.penaltySec);
    } catch {
      setRemainingSec((prev) => Math.max(0, prev - 5));
      setPenaltySec((prev) => prev + 5);
    }
  }, [attractionId]);

  const handleDecoyRef = useRef(handleDecoyClick);
  handleDecoyRef.current = handleDecoyClick;

  const handleAskHuntHint = async () => {
    if (hintLoading || allFound || hotspots.length === 0) return;
    setHintLoading(true);
    audioEngine.playClick();
    try {
      const res = await requestHotspotHint(attractionId, { replay: replayMode });
      setKancilHint({
        direction: res.direction,
        message: res.hintMessage,
        pointsDeducted: res.pointsDeducted,
      });
      onUserStatsUpdated?.(res.userStats);

      // Roughly rotate Pannellum 360° viewer towards the hinted area when active
      if (viewerRef.current?.setYaw) {
        const targetYaw =
          res.direction === 'left' ? -75 : res.direction === 'right' ? 75 : 0;
        viewerRef.current.setYaw(targetYaw, 800);
      }
      audioEngine.playOpen();
    } catch (err) {
      onErrorToast?.(
        'Hunt Hint',
        err instanceof Error ? err.message : 'Unable to get a hint right now.'
      );
    } finally {
      setHintLoading(false);
    }
  };

  // Check panorama image aspect ratio — only use 360° viewer for true 2:1 equirectangular images
  useEffect(() => {
    setIsEquirectangularValid(false);
    setViewerError(false);

    if (!safeUrl || typeof window === 'undefined') {
      return;
    }

    let cancelled = false;
    const probe = new Image();
    probe.onload = () => {
      if (cancelled) return;
      const w = probe.naturalWidth;
      const h = probe.naturalHeight;
      if (w > 0 && h > 0) {
        const ratio = w / h;
        const isTwoToOne = Math.abs(ratio - 2) <= 0.04;
        setIsEquirectangularValid(isTwoToOne);
      } else {
        setIsEquirectangularValid(false);
      }
    };
    probe.onerror = () => {
      if (!cancelled) setIsEquirectangularValid(false);
    };
    probe.src = safeUrl;

    return () => {
      cancelled = true;
    };
  }, [safeUrl]);

  // Initialize Pannellum 360° viewer with camouflaged 28px dots + decoys
  useEffect(() => {
    setViewerError(false);
    hotspotDomRefs.current.clear();

    if (
      !safeUrl ||
      !isEquirectangularValid ||
      !containerRef.current ||
      typeof window === 'undefined' ||
      !window.pannellum
    ) {
      return;
    }

    let disposed = false;
    try {
      const realHotSpots = hotspots.map((hs, idx) => ({
        id: `hs-${hs.id}`,
        pitch: hs.pitch,
        yaw: hs.yaw,
        createTooltipFunc: (hotSpotDiv: HTMLElement) => {
          hotSpotDiv.className = hs.found
            ? 'wq-pano-hidden-dot found'
            : 'wq-pano-hidden-dot';
          hotSpotDiv.setAttribute('role', 'button');
          hotSpotDiv.setAttribute('tabindex', '0');
          hotSpotDiv.setAttribute(
            'aria-label',
            hs.found ? `Found: ${hs.label}` : 'Hidden spot'
          );
          hotSpotDiv.dataset.found = hs.found ? 'true' : 'false';
          hotSpotDiv.style.animationDelay = `${idx * 1.9}s`;

          const inner = document.createElement('span');
          inner.textContent = hs.found ? '✓' : '';
          hotSpotDiv.replaceChildren(inner);
          hotspotDomRefs.current.set(hs.id, hotSpotDiv);

          const triggerFind = (e: Event) => {
            e.stopPropagation();
            onFindRef.current?.(hs.id);
          };
          hotSpotDiv.addEventListener('click', triggerFind);
          hotSpotDiv.addEventListener('keydown', (ev: KeyboardEvent) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              triggerFind(ev);
            }
          });
        },
      }));

      const decoyHotSpots = PANNELLUM_DECOYS.map((d) => ({
        id: d.id,
        pitch: d.pitch,
        yaw: d.yaw,
        createTooltipFunc: (hotSpotDiv: HTMLElement) => {
          hotSpotDiv.className = 'wq-pano-decoy-dot';
          hotSpotDiv.setAttribute('role', 'button');
          hotSpotDiv.setAttribute('tabindex', '0');
          hotSpotDiv.setAttribute('aria-label', 'Hidden spot');
          hotSpotDiv.replaceChildren();

          const triggerDecoy = (e: Event) => {
            e.stopPropagation();
            void handleDecoyRef.current();
          };
          hotSpotDiv.addEventListener('click', triggerDecoy);
          hotSpotDiv.addEventListener('keydown', (ev: KeyboardEvent) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              triggerDecoy(ev);
            }
          });
        },
      }));

      const viewer = window.pannellum.viewer(containerRef.current, {
        type: 'equirectangular',
        panorama: safeUrl,
        autoLoad: true,
        autoRotate: reducedMotion ? 0 : -1.5,
        compass: true,
        showZoomCtrl: true,
        showFullscreenCtrl: true,
        mouseZoom: true,
        hfov: 100,
        hotSpots: [...realHotSpots, ...decoyHotSpots],
        strings: {
          loadingLabel: `Loading 360° view of ${attractionName}...`,
        },
      });

      viewer.on('error', () => {
        if (!disposed) setViewerError(true);
      });

      viewerRef.current = viewer;
    } catch {
      setViewerError(true);
    }

    return () => {
      disposed = true;
      hotspotDomRefs.current.clear();
      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {
          // Ignore Pannellum destroy errors on unmount
        }
        viewerRef.current = null;
      }
    };
    // Intentionally rebuild Pannellum instance only when attraction/panorama changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attractionId, safeUrl, isEquirectangularValid, attractionName, reducedMotion]);

  // Keep Pannellum hotspot markers synced when hotspots become found
  useEffect(() => {
    for (const hs of hotspots) {
      const el = hotspotDomRefs.current.get(hs.id);
      if (!el) continue;
      el.className = hs.found ? 'wq-pano-hidden-dot found' : 'wq-pano-hidden-dot';
      el.setAttribute('aria-label', hs.found ? `Found: ${hs.label}` : 'Hidden spot');
      el.dataset.found = hs.found ? 'true' : 'false';
      const inner = document.createElement('span');
      inner.textContent = hs.found ? '✓' : '';
      el.replaceChildren(inner);
    }
  }, [hotspots]);

  const showPlaceholder = !safeUrl || !isEquirectangularValid || viewerError;

  return (
    <div className="rounded-[26px] border border-[#1d2433]/15 bg-[#2a3242] p-3.5 sm:p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] space-y-3">
      {/* Camera Housing Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#e8a317] flex items-center justify-center shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
            <Camera className="w-4 h-4 text-[#1d2433]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display font-extrabold text-sm sm:text-base text-[#fbf4e4] leading-none">
              {showPlaceholder ? (scenePhoto ? 'Photo Hidden-Object Hunt' : 'Illustrated Hidden-Object Hunt') : '360° Panorama Hunt'} · {attractionName}
            </p>
            <p className="text-[11px] font-bold text-[#8fd3f4] mt-0.5">
              {showPlaceholder
                ? 'Drag or use arrows to explore — spot 3 camouflaged objects (+15 pts, +5 bonus under 60s!)'
                : 'Look around in 360° for 3 hidden spots (+15 pts, +5 bonus under 60s!)'}
            </p>
          </div>
        </div>

        <span className="text-xs font-extrabold text-[#fbf4e4]/90 flex items-center gap-1.5 tabular-nums">
          {hotspots.length > 0 && (
            <>
              <Search className="w-3.5 h-3.5 text-[#e8a317]" aria-hidden="true" />
              <span>
                {foundCount}/{hotspots.length} found
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          {showPlaceholder ? (
            <>
              <Eye className="w-4 h-4 text-[#e8a317]" aria-hidden="true" />
              <span>Wide Scene</span>
            </>
          ) : (
            <>
              <Compass className="w-4 h-4 text-[#e8a317]" aria-hidden="true" />
              <span>Interactive 360°</span>
            </>
          )}
        </span>
      </div>

      {/* Viewport: Wide Pannable Illustrated Scene OR 360° Pannellum Viewer */}
      <div className="relative">
        {showPlaceholder ? (
          <HiddenObjectScene
            attractionId={attractionId}
            attractionName={attractionName}
            destinationName={destinationName}
            illustrationId={illustrationId}
            skyGradient={sky.skyGradient}
            isNight={sky.isNight}
            hotspots={hotspots}
            findingHotspotId={findingHotspotId}
            hintDirection={kancilHint?.direction ?? null}
            onFindHotspot={(hsId) => onFindHotspot?.(hsId)}
            onDecoyClick={() => void handleDecoyClick()}
            celebrating={celebrating}
            replayFoundIds={replayFoundIds}
            scenePhoto={scenePhoto}
          />
        ) : (
          <div className="relative h-[340px] sm:h-[420px] rounded-2xl border border-[#1d2433]/15 overflow-hidden bg-[#172030]">
            <div
              ref={containerRef}
              className="w-full h-full touch-none overscroll-none"
              aria-label={`Interactive 360-degree panorama of ${attractionName}`}
            />
          </div>
        )}

        {/* Decoy Callout Toast */}
        {decoyBanner && (
          <div
            key={decoyBanner.key}
            role="alert"
            className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-40 rounded-xl border border-[#1d2433]/15 bg-[#e2552d] text-[#fbf4e4] px-4 py-1.5 font-display font-extrabold text-sm shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] animate-wq-wrong-shake whitespace-nowrap"
          >
            {decoyBanner.text}
          </div>
        )}
      </div>

      {/* Hidden-Object Hunt Controls & "Find these" List */}
      {hotspots.length > 0 && (
        <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] p-3.5 space-y-3">
          {/* Timer + Completed Best Time/Stars + Replay + Hint Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-display font-extrabold text-sm text-[#1d2433] flex items-center gap-1.5">
                <Search className="w-4 h-4 text-[#0f7c8c]" aria-hidden="true" />
                <span>{replayMode ? 'Replay Hunt' : 'Find these'}</span>
              </p>

              {isPreviouslyCompleted && !replayMode && huntCompletion && (
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2f8f4e] bg-[#2f8f4e]/12 px-2.5 py-0.5 text-xs font-extrabold text-[#1d2433] tabular-nums">
                  <Check className="w-3.5 h-3.5 text-[#2f8f4e]" aria-hidden="true" />
                  <span>Completed</span>
                  <span aria-hidden="true">·</span>
                  <span>Best {formatTimer(huntCompletion.bestTimeSec)}</span>
                  <span className="inline-flex items-center gap-0.5 ml-0.5" aria-label={`${huntCompletion.bestStars} out of 3 stars`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3 h-3 ${
                          n <= huntCompletion.bestStars
                            ? 'fill-[#e8a317] text-[#1d2433]'
                            : 'text-[#1d2433]/25'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </span>
              )}

              {(!allFound || replayMode) && !(allFound && replayMode) ? (
                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[#1d2433]/15 px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                    replayMode
                      ? 'bg-[#8fd3f4]/25 text-[#1d2433]'
                      : remainingSec > 0
                        ? remainingSec <= 15
                          ? 'bg-[#e2552d]/15 text-[#b53714]'
                          : 'bg-[#e8a317]/20 text-[#1d2433]'
                        : 'bg-[#1d2433]/10 text-[#1d2433]/70'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {replayMode
                    ? `${formatTimer(remainingSec)} · Beat your best (no extra pts)`
                    : remainingSec > 0
                      ? `${formatTimer(remainingSec)} left for +5 bonus`
                      : 'Bonus time up (+15 pts still available)'}
                  {penaltySec > 0 && (
                    <span className="text-[#b53714]">(+{penaltySec}s penalty)</span>
                  )}
                </span>
              ) : (
                !isPreviouslyCompleted && (
                  <span className="text-xs font-extrabold text-[#2f8f4e] tabular-nums">
                    All {effectiveHotspots.length} objects discovered!
                  </span>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {allFound && onStartReplay && (
                <button
                  type="button"
                  onClick={onStartReplay}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 bg-[#8fd3f4] px-3 py-1.5 text-xs font-display font-extrabold text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)] hover:bg-[#a6dff8] active:translate-y-[1px] active:shadow-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              )}

              {!allFound && (
                <button
                  type="button"
                  disabled={hintLoading}
                  onClick={() => void handleAskHuntHint()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 bg-[#e8a317] px-3 py-1.5 text-xs font-display font-extrabold text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)] hover:bg-[#f2b22e] active:translate-y-[1px] active:shadow-none disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                >
                  {hintLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{replayMode ? 'Hint' : 'Hint (-2 pts)'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Kancil Rough-Direction Hint Bubble */}
          {kancilHint && !allFound && (
            <div className="flex items-center gap-3 rounded-xl border-2 border-[#0f7c8c] bg-[#8fd3f4]/20 px-3 py-2">
              <div className="shrink-0">
                <KancilMascot
                  pose="pointing"
                  size={48}
                  className={kancilHint.direction === 'left' ? '-scale-x-100' : ''}
                />
              </div>
              <div className="min-w-0 text-xs font-bold text-[#1d2433] leading-snug">
                <p>
                  {kancilHint.message}{' '}
                  <span className="text-[#0f7c8c] font-extrabold">
                    ({kancilHint.direction.toUpperCase()})
                  </span>
                </p>
                {kancilHint.pointsDeducted > 0 && (
                  <p className="text-[11px] text-[#1d2433]/65 mt-0.5">
                    -{kancilHint.pointsDeducted} pts used for Kancil’s sniff hint.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Scene-specific "Find these" Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {effectiveHotspots.map((hs) => (
              <div
                key={hs.id}
                className={`rounded-xl border-2 px-3 py-2.5 transition-colors ${
                  hs.found
                    ? 'border-[#2f8f4e] bg-[#2f8f4e]/10 text-[#1d2433]'
                    : 'border-[#1d2433]/25 bg-[#fffdf7] text-[#1d2433]/85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-display font-extrabold text-xs ${hs.found ? 'line-through text-[#2f8f4e]' : 'text-[#1d2433]'}`}>
                    {hs.label}
                  </span>
                  {hs.found && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#2f8f4e] shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Found
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-semibold mt-1 leading-snug text-[#1d2433]/75">
                  {hs.found
                    ? hs.description
                    : 'Spot it blended into the scene — no hint labels on the picture!'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

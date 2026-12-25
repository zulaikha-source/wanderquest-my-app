import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  GripVertical,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  fetchMakanMatchOverview,
  startMakanMatchRound,
  submitMakanMatchRound,
  type EarnedBadgeDTO,
  type MakanMatchOverviewDTO,
  type MakanMatchSubmitResultDTO,
} from '../../utils/authApi';
import { KancilMascot } from '../art';
import { ChunkyButton, PaperCard, RibbonHeader } from '../ui';
import { BadgeUnlockModal } from './BadgeUnlockModal';
import { audioEngine } from '../../utils/audio';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

interface MakanMatchPageProps {
  onUserStatsUpdated: (stats: {
    totalPoints: number;
    coins?: number;
    xp: number;
    level: number;
    levelTitle: string;
    makanMatchBestScore: number;
    leveledUp?: boolean;
  }) => void;
  onErrorToast: (title: string, message: string) => void;
}

function DishSvgIllustration({ dishId }: { dishId: string }) {
  switch (dishId) {
    case 'penang-asam-laksa':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.5" />
          <path d="M12 34 C12 46 52 46 52 34 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
          <path d="M16 32 Q24 26 32 32 T48 32" fill="none" stroke="#fff3c4" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="26" cy="27" rx="5" ry="3" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.5" />
          <circle cx="39" cy="28" r="3" fill="#e8a317" stroke="#1d2433" strokeWidth="1.5" />
          <line x1="40" y1="12" x2="54" y2="24" stroke="#1d2433" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'chicken-rice-balls':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="38" rx="25" ry="15" fill="#8fd3f4" stroke="#1d2433" strokeWidth="2.5" />
          <circle cx="24" cy="34" r="7" fill="#fffdf7" stroke="#1d2433" strokeWidth="2" />
          <circle cx="39" cy="34" r="7" fill="#fffdf7" stroke="#1d2433" strokeWidth="2" />
          <circle cx="32" cy="25" r="7" fill="#fffdf7" stroke="#1d2433" strokeWidth="2" />
          <ellipse cx="32" cy="43" rx="12" ry="4" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
        </svg>
      );
    case 'kajang-satay':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <line x1="12" y1="48" x2="48" y2="12" stroke="#1d2433" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="20" y1="52" x2="54" y2="18" stroke="#1d2433" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="22" y="25" width="14" height="7" rx="3" transform="rotate(-45 29 28)" fill="#c96e2a" stroke="#1d2433" strokeWidth="2" />
          <rect x="30" y="17" width="14" height="7" rx="3" transform="rotate(-45 37 20)" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <rect x="31" y="29" width="14" height="7" rx="3" transform="rotate(-45 38 32)" fill="#c96e2a" stroke="#1d2433" strokeWidth="2" />
          <circle cx="47" cy="45" r="9" fill="#e2552d" stroke="#1d2433" strokeWidth="2" />
        </svg>
      );
    case 'nasi-kerabu':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#fbf4e4" stroke="#1d2433" strokeWidth="2.5" />
          <circle cx="30" cy="34" r="12" fill="#4f86f7" stroke="#1d2433" strokeWidth="2" />
          <path d="M38 22 Q48 28 45 42" fill="none" stroke="#2f8f4e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="24" cy="44" r="5" fill="#e8a317" stroke="#1d2433" strokeWidth="1.8" />
          <circle cx="42" cy="40" r="4" fill="#e2552d" stroke="#1d2433" strokeWidth="1.8" />
        </svg>
      );
    case 'sarawak-laksa':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <path d="M10 30 L54 30 C52 48 12 48 10 30 Z" fill="#0f7c8c" stroke="#1d2433" strokeWidth="2.5" />
          <ellipse cx="32" cy="30" rx="22" ry="7" fill="#e8a317" stroke="#1d2433" strokeWidth="2" />
          <path d="M22 29 C26 23 33 24 35 30" fill="none" stroke="#e2552d" strokeWidth="4" strokeLinecap="round" />
          <circle cx="42" cy="29" r="3.5" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
          <path d="M12 31 L52 31 C50 49 14 49 12 31 Z" fill="#e2552d" stroke="#1d2433" strokeWidth="2.5" />
          <ellipse cx="32" cy="31" rx="20" ry="6" fill="#d97236" stroke="#1d2433" strokeWidth="2" />
          <ellipse cx="26" cy="29" rx="5" ry="3.5" fill="#fffdf7" stroke="#1d2433" strokeWidth="1.8" />
          <circle cx="26" cy="29" r="2" fill="#e8a317" />
          <rect x="36" y="26" width="8" height="5" rx="2" fill="#2f8f4e" stroke="#1d2433" strokeWidth="1.5" />
        </svg>
      );
  }
}

export const MakanMatchPage: React.FC<MakanMatchPageProps> = ({
  onUserStatsUpdated,
  onErrorToast,
}) => {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [overview, setOverview] = useState<MakanMatchOverviewDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runId, setRunId] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
  const [result, setResult] = useState<MakanMatchSubmitResultDTO | null>(null);
  const [unlockedBadges, setUnlockedBadges] = useState<EarnedBadgeDTO[]>([]);

  // Unified pointer drag state (supports both mouse and mobile touch screens)
  const [draggingDishId, setDraggingDishId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const dragStartRef = useRef<{ dishId: string; startX: number; startY: number; moved: boolean } | null>(null);
  const matchesRef = useRef<Record<string, string>>({});
  matchesRef.current = matches;

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMakanMatchOverview();
      setOverview(data);
      setSecondsLeft(data.timeLimitSec);
    } catch (err) {
      onErrorToast(
        'Makan Match',
        err instanceof Error ? err.message : 'Unable to load Makan Match.'
      );
    } finally {
      setLoading(false);
    }
  }, [onErrorToast]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleSubmit = useCallback(async () => {
    if (!runId || submitting || gameState !== 'PLAYING') return;
    setSubmitting(true);
    try {
      const res = await submitMakanMatchRound({
        runId,
        matches: matchesRef.current,
      });
      setResult(res);
      setGameState('ROUND_SUMMARY');

      if (res.correctCount === res.totalDishes) {
        audioEngine.playStamp();
      } else if (res.correctCount >= 3) {
        audioEngine.playCorrect();
      } else {
        audioEngine.playWrong();
      }

      onUserStatsUpdated({
        ...res.userStats,
        leveledUp: res.leveledUp,
      });

      if (res.newlyEarnedBadges.length > 0) {
        setUnlockedBadges(res.newlyEarnedBadges);
      }

      const freshOverview = await fetchMakanMatchOverview();
      setOverview(freshOverview);
    } catch (err) {
      onErrorToast(
        'Submit Error',
        err instanceof Error ? err.message : 'Could not score Makan Match round.'
      );
    } finally {
      setSubmitting(false);
    }
  }, [runId, submitting, gameState, onUserStatsUpdated, onErrorToast]);

  // 60-second countdown timer during active play
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    if (secondsLeft <= 0) {
      void handleSubmit();
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [gameState, secondsLeft, handleSubmit]);

  const handleStartGame = async () => {
    if (starting) return;
    setStarting(true);
    audioEngine.playClick();
    try {
      const refreshed = await fetchMakanMatchOverview();
      setOverview(refreshed);
      const started = await startMakanMatchRound();
      setRunId(started.runId);
      setSecondsLeft(started.timeLimitSec);
      setMatches({});
      setSelectedDishId(null);
      setResult(null);
      setGameState('PLAYING');
      audioEngine.playOpen();
    } catch (err) {
      onErrorToast(
        'Makan Match',
        err instanceof Error ? err.message : 'Could not start Makan Match.'
      );
    } finally {
      setStarting(false);
    }
  };

  const assignDishToState = useCallback((dishId: string, stateName: string) => {
    audioEngine.playClick();
    setMatches((prev) => {
      const next = { ...prev };
      // If another dish was already in this state slot, return it to the tray
      for (const [existingDishId, existingState] of Object.entries(next)) {
        if (existingState === stateName && existingDishId !== dishId) {
          delete next[existingDishId];
        }
      }
      next[dishId] = stateName;
      return next;
    });
    setSelectedDishId(null);
  }, []);

  const unassignDish = useCallback((dishId: string) => {
    audioEngine.playClick();
    setMatches((prev) => {
      const next = { ...prev };
      delete next[dishId];
      return next;
    });
  }, []);

  // Unified pointer drag listeners for mouse + mobile touch
  useEffect(() => {
    if (!draggingDishId) return;

    const handleMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (start) {
        const dist = Math.hypot(e.clientX - start.startX, e.clientY - start.startY);
        if (dist > 6) {
          start.moved = true;
        }
      }
      setDragPos({ x: e.clientX, y: e.clientY });

      const els = document.elementsFromPoint(e.clientX, e.clientY);
      const dropEl = els.find((el) => el.hasAttribute('data-state-drop'));
      const stateName = dropEl?.getAttribute('data-state-drop') ?? null;
      setHoveredState(stateName);
    };

    const handleEnd = (e: PointerEvent) => {
      const start = dragStartRef.current;
      const els = document.elementsFromPoint(e.clientX, e.clientY);
      const dropEl = els.find((el) => el.hasAttribute('data-state-drop'));
      const stateName = dropEl?.getAttribute('data-state-drop') ?? null;

      if (start?.moved && stateName) {
        assignDishToState(draggingDishId, stateName);
      } else if (!start?.moved) {
        // Treat quick tap as select/deselect dish for tap-to-match accessibility
        setSelectedDishId((prev) => (prev === draggingDishId ? null : draggingDishId));
      }

      dragStartRef.current = null;
      setDraggingDishId(null);
      setDragPos(null);
      setHoveredState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [draggingDishId, assignDishToState]);

  if (loading || !overview) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl border border-[#1d2433]/15 paper-grain p-8 text-center font-display font-extrabold text-lg shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
          Setting up the Makan Match stall...
        </div>
      </section>
    );
  }

  const matchedCount = Object.keys(matches).length;
  const totalDishes = overview.dishes.length;
  const dishById = new Map(overview.dishes.map((d) => [d.id, d]));
  const draggingDish = draggingDishId ? dishById.get(draggingDishId) : null;

  return (
    <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 space-y-6 select-none">
      <div className="flex justify-center">
        <RibbonHeader
          title="Makan Match"
          subtitle="Drag each Malaysian dish to its home state before the 60-second timer runs out!"
          tone="orange"
        />
      </div>

      {/* Top HUD: Personal Best + Timer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fbf4e4] p-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl border border-[#1d2433]/15 bg-[#e8a317] flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-[#1d2433]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-extrabold text-[#1d2433]/65 uppercase">
              Personal Best
            </p>
            <p className="font-display font-extrabold text-2xl text-[#1d2433] tabular-nums">
              {overview.personalBest} pts
            </p>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fbf4e4] p-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl border border-[#1d2433]/15 flex items-center justify-center shrink-0 ${
              gameState === 'PLAYING' && secondsLeft <= 15
                ? 'bg-[#e2552d] text-[#fbf4e4]'
                : 'bg-[#8fd3f4] text-[#1d2433]'
            }`}
          >
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <p className="text-[11px] font-extrabold text-[#1d2433]/65 uppercase">
              Timer
            </p>
            <p
              className={`font-display font-extrabold text-2xl tabular-nums ${
                gameState === 'PLAYING' && secondsLeft <= 15
                  ? 'text-[#e2552d]'
                  : 'text-[#1d2433]'
              }`}
            >
              {secondsLeft}s
            </p>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fbf4e4] p-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl border border-[#1d2433]/15 bg-[#2f8f4e] flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5 text-[#fbf4e4]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-extrabold text-[#1d2433]/65 uppercase">
              Matched Plates
            </p>
            <p className="font-display font-extrabold text-2xl text-[#1d2433] tabular-nums">
              {gameState === 'ROUND_SUMMARY' && result
                ? `${result.correctCount}/${result.totalDishes}`
                : `${matchedCount}/${totalDishes}`}
            </p>
          </div>
        </div>
      </div>

      {/* State Machine Views */}
      {gameState === 'TITLE_MENU' && (
        <PaperCard awningVariant="teal" awningLabel="Kedai Makan Challenge">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-4">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1d2433]">
                Match 6 Malaysian Classics to Their Home States!
              </h2>
              <p className="text-sm sm:text-base font-semibold text-[#1d2433]/85 leading-relaxed">
                Drag (or tap) each dish plate onto the right Malaysian state card before 60 seconds run out. Each correct match scores 15 points, and getting all 6 adds your remaining seconds as a speed bonus (up to 150 points)!
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <ChunkyButton
                  variant="orange"
                  size="lg"
                  disabled={starting}
                  icon={<Play className="w-5 h-5" />}
                  onClick={() => void handleStartGame()}
                >
                  {starting ? 'Preparing Kitchen...' : 'Start Game'}
                </ChunkyButton>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center gap-2">
              <KancilMascot pose="waving" size={120} />
              <p className="text-xs font-extrabold text-[#0f7c8c] text-center">
                Works with mouse drag, finger touch, or tap-to-place!
              </p>
            </div>
          </div>

          {overview.recentScores.length > 0 && (
            <div className="mt-6 pt-4 border-t-2 border-[#1d2433]/12 space-y-2">
              <p className="text-xs font-extrabold text-[#0f7c8c] uppercase">
                Your Recent Runs
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-bold text-[#1d2433]/80 tabular-nums">
                {overview.recentScores.map((r) => (
                  <span
                    key={r.id}
                    className="rounded-xl border-2 border-[#1d2433]/25 bg-[#fffdf7] px-3 py-1.5"
                  >
                    {r.score} pts ({r.correctCount}/6, {r.timeRemainingSec}s left)
                  </span>
                ))}
              </div>
            </div>
          )}
        </PaperCard>
      )}

      {gameState === 'PLAYING' && (
        <div className="space-y-5">
          {/* Timer Progress Strip */}
          <div className="h-3.5 w-full rounded-full border border-[#1d2433]/15 bg-[#e9dcc0] overflow-hidden shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
            <div
              className={`h-full transition-all duration-300 ${
                secondsLeft <= 15 ? 'bg-[#e2552d]' : 'bg-[#2f8f4e]'
              }`}
              style={{
                width: `${Math.round((secondsLeft / Math.max(1, overview.timeLimitSec)) * 100)}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Draggable Dish Tray */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-xl text-[#1d2433]">
                  1. Malaysian Dishes
                </h2>
                <span className="text-xs font-bold text-[#1d2433]/70">
                  Drag or tap a dish
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {overview.dishes.map((dish) => {
                  const assignedState = matches[dish.id];
                  const isSelected = selectedDishId === dish.id;
                  const isBeingDragged = draggingDishId === dish.id;

                  return (
                    <div
                      key={dish.id}
                      onPointerDown={(e) => {
                        if (assignedState) return;
                        dragStartRef.current = {
                          dishId: dish.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          moved: false,
                        };
                        setDraggingDishId(dish.id);
                        setDragPos({ x: e.clientX, y: e.clientY });
                      }}
                      style={{ touchAction: assignedState ? 'auto' : 'none' }}
                      className={`rounded-2xl border-[2.5px] p-3.5 transition-all flex items-center gap-3 min-h-[84px] ${
                        assignedState
                          ? 'border-[#1d2433]/25 bg-[#e9dcc0]/55 opacity-60 cursor-default'
                          : isSelected
                            ? 'border-[#0f7c8c] bg-[#8fd3f4]/30 ring-3 ring-[#0f7c8c]/35 shadow-[0_4px_0_#0f7c8c] cursor-grab'
                            : isBeingDragged
                              ? 'border-[#e8a317] bg-[#fffdf7] opacity-45 cursor-grabbing'
                              : 'border-[#1d2433] bg-[#fffdf7] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#f9efd8] cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <DishSvgIllustration dishId={dish.id} />
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-extrabold text-sm sm:text-base text-[#1d2433] leading-tight">
                          {dish.name}
                        </p>
                        <p className="text-[11px] font-semibold text-[#1d2433]/70 mt-0.5 leading-snug">
                          {assignedState
                            ? `Placed in ${assignedState}`
                            : dish.tagline}
                        </p>
                      </div>
                      {!assignedState && (
                        <GripVertical
                          className="w-4 h-4 text-[#1d2433]/40 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: State Drop Zones */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-xl text-[#1d2433]">
                  2. Drop on Home State
                </h2>
                <span className="text-xs font-bold text-[#0f7c8c]">
                  {selectedDishId
                    ? `Tap a state to place ${dishById.get(selectedDishId)?.name}`
                    : 'Drop zones'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {overview.states.map((stateName) => {
                  const placedDishEntry = Object.entries(matches).find(
                    ([, st]) => st === stateName
                  );
                  const placedDish = placedDishEntry
                    ? dishById.get(placedDishEntry[0])
                    : null;
                  const isDropTarget = hoveredState === stateName;

                  return (
                    <div
                      key={stateName}
                      data-state-drop={stateName}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (selectedDishId) {
                          assignDishToState(selectedDishId, stateName);
                        } else if (placedDish) {
                          unassignDish(placedDish.id);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (selectedDishId) {
                            assignDishToState(selectedDishId, stateName);
                          } else if (placedDish) {
                            unassignDish(placedDish.id);
                          }
                        }
                      }}
                      className={`rounded-2xl border-[2.5px] p-3.5 min-h-[84px] flex flex-col justify-between transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                        isDropTarget
                          ? 'border-[#2f8f4e] bg-[#2f8f4e]/15 ring-3 ring-[#2f8f4e]/35 scale-[1.02]'
                          : placedDish
                            ? 'border-[#0f7c8c] bg-[#fffdf7] shadow-[0_4px_0_#0f7c8c]'
                            : selectedDishId
                              ? 'border-dashed border-[#0f7c8c] bg-[#8fd3f4]/20 hover:bg-[#8fd3f4]/35'
                              : 'border-dashed border-[#1d2433]/40 bg-[#fbf4e4]/80 hover:border-[#1d2433]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-extrabold text-base text-[#1d2433]">
                          {stateName}
                        </span>
                        {placedDish && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              unassignDish(placedDish.id);
                            }}
                            aria-label={`Remove ${placedDish.name} from ${stateName}`}
                            className="w-7 h-7 rounded-lg border border-[#1d2433]/30 bg-[#fbf4e4] flex items-center justify-center hover:bg-[#e2552d]/15 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5 text-[#1d2433]" />
                          </button>
                        )}
                      </div>

                      {placedDish ? (
                        <div className="flex items-center gap-2 pt-1.5">
                          <DishSvgIllustration dishId={placedDish.id} />
                          <span className="font-bold text-xs sm:text-sm text-[#0f7c8c]">
                            {placedDish.name}
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-[#1d2433]/50 pt-2">
                          Drop dish here
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-[#1d2433]/75">
                  Tap a placed dish to return it to the tray.
                </span>
                <ChunkyButton
                  variant="jungle"
                  size="md"
                  disabled={submitting || matchedCount === 0}
                  icon={<Check className="w-4 h-4" />}
                  onClick={() => void handleSubmit()}
                >
                  {submitting
                    ? 'Checking Matches...'
                    : `Check Matches (${matchedCount}/${totalDishes})`}
                </ChunkyButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {gameState === 'ROUND_SUMMARY' && result && (
        <PaperCard
          awningVariant={result.correctCount === result.totalDishes ? 'jungle' : 'orange'}
          awningLabel={result.isNewBest ? 'New Personal Best!' : 'Round Complete'}
        >
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display font-extrabold text-3xl text-[#1d2433] tabular-nums">
                    Score: {result.score} pts
                  </h2>
                  {result.isNewBest && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#1d2433]/15 bg-[#e8a317] px-3 py-0.5 text-xs font-extrabold text-[#1d2433]">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      NEW BEST!
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#1d2433]/80 tabular-nums">
                  {result.correctCount} of {result.totalDishes} dishes matched ·{' '}
                  {result.timeRemainingSec}s left · Personal Best: {result.personalBest} pts
                  {result.pointsAwarded > 0 && ` (+${result.pointsAwarded} Explorer Pts & XP!)`}
                </p>
              </div>

              <ChunkyButton
                variant="orange"
                size="md"
                disabled={starting}
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={() => void handleStartGame()}
              >
                {starting ? 'Starting...' : 'Play Again'}
              </ChunkyButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {result.resultsByDish.map((row) => (
                <div
                  key={row.dishId}
                  className={`rounded-2xl border-[2.5px] p-3.5 flex items-center gap-3 ${
                    row.isCorrect
                      ? 'border-[#2f8f4e] bg-[#2f8f4e]/10'
                      : 'border-[#e2552d] bg-[#e2552d]/10'
                  }`}
                >
                  <DishSvgIllustration dishId={row.dishId} />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-extrabold text-sm text-[#1d2433]">
                      {row.dishName}
                    </p>
                    <p className="text-xs font-bold mt-0.5">
                      {row.isCorrect ? (
                        <span className="text-[#2f8f4e] inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          {row.correctState}
                        </span>
                      ) : (
                        <span className="text-[#9c2d0e]">
                          {row.submittedState
                            ? `Picked ${row.submittedState} · Home: ${row.correctState}`
                            : `Unmatched · Home: ${row.correctState}`}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PaperCard>
      )}

      {/* Floating dragged card following pointer/finger */}
      {draggingDish && dragPos && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] px-3.5 py-2.5 shadow-[0_8px_0_rgba(29,36,51,0.3)] flex items-center gap-2.5"
          style={{ left: dragPos.x, top: dragPos.y }}
        >
          <DishSvgIllustration dishId={draggingDish.id} />
          <span className="font-display font-extrabold text-sm text-[#1d2433]">
            {draggingDish.name}
          </span>
        </div>
      )}

      {unlockedBadges.length > 0 && (
        <BadgeUnlockModal
          badges={unlockedBadges}
          onClose={() => setUnlockedBadges([])}
        />
      )}
    </section>
  );
};

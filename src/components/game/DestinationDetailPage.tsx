import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  Loader2,
  MapPin,
  Sparkles,
  Square,
  Star,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { LandmarkId } from '../../data/travelData';
import {
  askKancilHint,
  findAttractionHotspot,
  generateAttractionBonusRound,
  submitChallengeAnswer,
  type DestinationDetailDTO,
  type EarnedBadgeDTO,
  type HuntCompletionSummaryDTO,
  type StampProgressionDTO,
} from '../../utils/authApi';
import { useKancilSpeech } from '../../hooks/useKancilSpeech';
import { KancilMascot, LandmarkIllustration } from '../art';
import { ChunkyButton, PaperCard, PlacePhotoImage, RibbonHeader } from '../ui';
import { usePlacePhotos } from '../../hooks/usePlacePhotos';
import { PannellumViewer } from './PannellumViewer';
import { PlanYourVisitCard } from './PlanYourVisitCard';
import { DestinationStampModal } from './DestinationStampModal';
import { AttractionCompleteCard } from './AttractionCompleteCard';
import { BadgeUnlockModal } from './BadgeUnlockModal';
import { HuntResultsModal } from './HuntResultsModal';
import { KancilChatWidget } from './KancilChatWidget';
import { PostcardStudioModal } from './PostcardStudioModal';
import { getMalaysiaTimeInfo } from '../../utils/malaysiaTime';
import { audioEngine } from '../../utils/audio';

interface DestinationDetailPageProps {
  destination: DestinationDetailDTO;
  travellerName: string;
  comboStreak: number;
  onBackToMap: (recommendedDestinationId?: number | null) => void;
  onFlyToDestination?: (destinationId: number) => void;
  onUserStatsUpdated: (stats: {
    totalPoints: number;
    coins?: number;
    xp: number;
    level: number;
    levelTitle?: string;
    streakDays?: number;
    comboStreak?: number;
    leveledUp?: boolean;
  }) => void;
  onDestinationUpdated: (updated: DestinationDetailDTO) => void;
  onOpenStorybook?: () => void;
  onSuccessToast: (title: string, message: string, tone?: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
  onErrorToast: (title: string, message: string) => void;
}

interface ChallengeFeedbackState {
  status: 'correct' | 'wrong';
  message: string;
  explanation: string | null;
  pointsAwarded: number;
  comboMultiplier: number;
  selectedOptionId: number;
  animKey: number;
}

function resolveDestinationArtwork(name: string): LandmarkId {
  const lower = name.toLowerCase();
  if (lower.includes('george town') || lower.includes('penang')) return 'penang-shophouses';
  if (lower.includes('melaka')) return 'a-famosa';
  return 'petronas-towers';
}

function getDifficultyChipClass(difficulty: string): string {
  switch (difficulty.toLowerCase()) {
    case 'hard':
      return 'bg-[#e2552d]/15 text-[#b53714] border-[#e2552d]';
    case 'medium':
      return 'bg-[#8fd3f4]/35 text-[#0a5a66] border-[#0f7c8c]';
    default:
      return 'bg-[#2f8f4e]/15 text-[#1f6b38] border-[#2f8f4e]';
  }
}

const KANCIL_ENCOURAGEMENTS = [
  'Hebat! You solved every clue and spotted every treasure here!',
  'Syabas! Sharp eyes and a clever mind — jom to the next stop!',
  'Mantap! Another Malaysian landmark mastered, explorer!',
];

function isAttractionDone(
  attr: DestinationDetailDTO['attractions'][number]
): boolean {
  const standard = attr.challenges.filter((c) => !c.isAiGenerated);
  const quizzesDone =
    standard.length > 0 && standard.every((c) => c.solved);
  const huntDone =
    attr.hotspots.length === 0 || Boolean(attr.huntCompletion?.completed);
  return quizzesDone && huntDone;
}

function getAttractionPointsSummary(
  attr: DestinationDetailDTO['attractions'][number]
): number {
  const quizPoints = attr.challenges
    .filter((c) => !c.isAiGenerated && c.solved)
    .reduce((sum, c) => sum + c.points, 0);
  const huntPoints = attr.huntCompletion?.completed ? 15 : 0;
  return quizPoints + huntPoints;
}

function findNextAttraction(
  attractions: DestinationDetailDTO['attractions'],
  currentId: number
): DestinationDetailDTO['attractions'][number] | null {
  const idx = attractions.findIndex((a) => a.id === currentId);
  if (idx < 0) return attractions[0] ?? null;
  for (let offset = 1; offset < attractions.length; offset++) {
    const candidate = attractions[(idx + offset) % attractions.length];
    if (candidate && !isAttractionDone(candidate)) return candidate;
  }
  return idx + 1 < attractions.length ? attractions[idx + 1] : null;
}

export const DestinationDetailPage: React.FC<DestinationDetailPageProps> = ({
  destination,
  travellerName,
  comboStreak,
  onBackToMap,
  onFlyToDestination,
  onUserStatsUpdated,
  onDestinationUpdated,
  onOpenStorybook,
  onSuccessToast,
  onErrorToast,
}) => {
  const sky = useMemo(() => getMalaysiaTimeInfo(), []);
  const placePhotos = usePlacePhotos();
  const attractions = destination.attractions;
  const [selectedAttractionId, setSelectedAttractionId] = useState<number>(
    () => attractions[0]?.id ?? 0
  );
  const [submittingChallengeId, setSubmittingChallengeId] = useState<number | null>(
    null
  );
  const [feedbackByChallenge, setFeedbackByChallenge] = useState<
    Record<number, ChallengeFeedbackState>
  >({});
  const [floatingPoints, setFloatingPoints] = useState<
    Record<number, { amount: number; comboMultiplier: number; key: number }>
  >({});
  const [stampOverlayInfo, setStampOverlayInfo] = useState<{
    name: string;
    state: string;
    newlyEarnedBadges: EarnedBadgeDTO[];
    souvenirCard: { attractionName: string; funFact: string } | null;
    stampProgression: StampProgressionDTO | null;
  } | null>(null);
  const [attractionCompleteState, setAttractionCompleteState] = useState<{
    attractionId: number;
    attractionName: string;
    pointsEarned: number;
    encouragement: string;
    nextAttractionId: number | null;
    nextAttractionName: string | null;
  } | null>(null);
  const [queuedBadges, setQueuedBadges] = useState<EarnedBadgeDTO[]>([]);
  const [activeBadgesModal, setActiveBadgesModal] = useState<EarnedBadgeDTO[]>([]);
  const [loadingHintId, setLoadingHintId] = useState<number | null>(null);
  const [hintByChallenge, setHintByChallenge] = useState<
    Record<number, { hint: string; pointsDeducted: number }>
  >({});
  const [generatingBonusAttrId, setGeneratingBonusAttrId] = useState<number | null>(
    null
  );
  const [bonusErrorByAttr, setBonusErrorByAttr] = useState<Record<number, string>>(
    {}
  );
  const [findingHotspotId, setFindingHotspotId] = useState<number | null>(null);
  const [postcardModalOpen, setPostcardModalOpen] = useState(false);
  const [replayModeByAttr, setReplayModeByAttr] = useState<Record<number, boolean>>({});
  const [replayFoundIdsByAttr, setReplayFoundIdsByAttr] = useState<Record<number, number[]>>({});
  const [celebratingAttrId, setCelebratingAttrId] = useState<number | null>(null);
  const [huntModalState, setHuntModalState] = useState<{
    summary: HuntCompletionSummaryDTO;
    pointsAwarded: number;
    speedBonusAwarded: boolean;
    speedBonusPoints: number;
    newlyEarnedBadges: EarnedBadgeDTO[];
  } | null>(null);

  const {
    loadingId: hintAudioLoadingId,
    playingId: hintAudioPlayingId,
    speak: speakHint,
  } = useKancilSpeech((msg) => onErrorToast('Voice Unavailable', msg));

  const selectedAttraction = useMemo(
    () =>
      attractions.find((a) => a.id === selectedAttractionId) ||
      attractions[0] ||
      null,
    [attractions, selectedAttractionId]
  );

  const destinationArtwork = useMemo(
    () => resolveDestinationArtwork(destination.name),
    [destination.name]
  );

  const destinationPhoto = placePhotos.destinations[String(destination.id)];
  const selectedAttractionPhoto = selectedAttraction
    ? placePhotos.attractions[String(selectedAttraction.id)]
    : undefined;

  const handleSelectOption = async (challengeId: number, optionId: number) => {
    if (submittingChallengeId !== null) return;
    setSubmittingChallengeId(challengeId);

    try {
      const result = await submitChallengeAnswer(challengeId, optionId);
      const animKey = Date.now();

      if (result.correct) {
        if (result.comboMultiplier === 2) {
          audioEngine.playStamp();
        } else {
          audioEngine.playCorrect();
        }
        setFeedbackByChallenge((prev) => ({
          ...prev,
          [challengeId]: {
            status: 'correct',
            message: result.feedbackMessage,
            explanation: result.explanation,
            pointsAwarded: result.pointsAwarded,
            comboMultiplier: result.comboMultiplier,
            selectedOptionId: optionId,
            animKey,
          },
        }));

        if (result.pointsAwarded > 0) {
          setFloatingPoints((prev) => ({
            ...prev,
            [challengeId]: {
              amount: result.pointsAwarded,
              comboMultiplier: result.comboMultiplier,
              key: animKey,
            },
          }));
        }

        onUserStatsUpdated({
          ...result.userStats,
          leveledUp: result.leveledUp,
        });

        const updatedDestination: DestinationDetailDTO = {
          ...destination,
          stamped: destination.stamped || result.newlyStamped,
          stampedAt:
            destination.stampedAt ??
            (result.newlyStamped ? new Date().toISOString() : null),
          challengesSolved: result.destination.challengesSolved,
          challengesTotal: result.destination.challengesTotal,
          adaptiveLevel: result.adaptiveLevel,
          attractions: destination.attractions.map((attr) => ({
            ...attr,
            challenges: attr.challenges.map((ch) =>
              ch.id === challengeId
                ? {
                    ...ch,
                    solved: true,
                    explanation: result.explanation ?? ch.explanation,
                  }
                : ch
            ),
          })),
        };
        onDestinationUpdated(updatedDestination);

        const currentAttrBefore = destination.attractions.find((a) =>
          a.challenges.some((c) => c.id === challengeId)
        );
        const currentAttrAfter = updatedDestination.attractions.find(
          (a) => a.id === currentAttrBefore?.id
        );
        const wasAttrDone = currentAttrBefore
          ? isAttractionDone(currentAttrBefore)
          : false;
        const isAttrDoneNow = currentAttrAfter
          ? isAttractionDone(currentAttrAfter)
          : false;

        if (result.newlyStamped) {
          setStampOverlayInfo({
            name: result.destination.name,
            state: result.destination.state,
            newlyEarnedBadges: result.newlyEarnedBadges,
            souvenirCard: currentAttrAfter?.huntCompletion?.completed
              ? {
                  attractionName: currentAttrAfter.name,
                  funFact: currentAttrAfter.funFact,
                }
              : null,
            stampProgression: result.stampProgression ?? null,
          });
          setQueuedBadges([]);
        } else if (!wasAttrDone && isAttrDoneNow && currentAttrAfter) {
          const nextAttr = findNextAttraction(
            updatedDestination.attractions,
            currentAttrAfter.id
          );
          const attrIndex = updatedDestination.attractions.findIndex(
            (a) => a.id === currentAttrAfter.id
          );
          setAttractionCompleteState({
            attractionId: currentAttrAfter.id,
            attractionName: currentAttrAfter.name,
            pointsEarned: getAttractionPointsSummary(currentAttrAfter),
            encouragement:
              KANCIL_ENCOURAGEMENTS[Math.max(0, attrIndex) % KANCIL_ENCOURAGEMENTS.length],
            nextAttractionId: nextAttr?.id ?? null,
            nextAttractionName: nextAttr?.name ?? null,
          });
          if (result.newlyEarnedBadges.length > 0) {
            setQueuedBadges(result.newlyEarnedBadges);
          }
        } else if (result.newlyEarnedBadges.length > 0) {
          setActiveBadgesModal(result.newlyEarnedBadges);
        }
      } else {
        audioEngine.playWrong();
        setFeedbackByChallenge((prev) => ({
          ...prev,
          [challengeId]: {
            status: 'wrong',
            message: result.feedbackMessage,
            explanation: null,
            pointsAwarded: 0,
            comboMultiplier: 1,
            selectedOptionId: optionId,
            animKey,
          },
        }));
        onUserStatsUpdated({
          ...result.userStats,
          leveledUp: false,
        });
        onDestinationUpdated({
          ...destination,
          adaptiveLevel: result.adaptiveLevel,
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to submit answer right now.';
      onErrorToast('Submission Error', msg);
    } finally {
      setSubmittingChallengeId(null);
    }
  };

  const handleStartReplay = (attractionId: number) => {
    audioEngine.playClick();
    setHuntModalState(null);
    setCelebratingAttrId(null);
    setReplayModeByAttr((prev) => ({ ...prev, [attractionId]: true }));
    setReplayFoundIdsByAttr((prev) => ({ ...prev, [attractionId]: [] }));
  };

  const handleFindHotspot = async (hotspotId: number) => {
    if (findingHotspotId !== null || !selectedAttraction) return;
    const attractionId = selectedAttraction.id;
    const isReplay = Boolean(replayModeByAttr[attractionId]);
    setFindingHotspotId(hotspotId);

    try {
      const result = await findAttractionHotspot(hotspotId, { replay: isReplay });
      if (isReplay) {
        setReplayFoundIdsByAttr((prev) => {
          const existing = prev[result.attractionId] || [];
          return {
            ...prev,
            [result.attractionId]: existing.includes(result.hotspotId)
              ? existing
              : [...existing, result.hotspotId],
          };
        });
      }

      if (result.completionSummary) {
        audioEngine.playHuntCompleteJingle();
        setCelebratingAttrId(result.attractionId);
        const summary = result.completionSummary;

        // End replay mode cleanly after completion
        if (isReplay) {
          setReplayModeByAttr((prev) => ({ ...prev, [result.attractionId]: false }));
          setReplayFoundIdsByAttr((prev) => {
            const next = { ...prev };
            delete next[result.attractionId];
            return next;
          });
        }

        const updatedDestination: DestinationDetailDTO = {
          ...destination,
          attractions: destination.attractions.map((attr) =>
            attr.id === result.attractionId
              ? {
                  ...attr,
                  hotspots: attr.hotspots.map((hs) => ({ ...hs, found: true })),
                  huntCompletion: {
                    completed: true,
                    bestTimeSec: summary.bestTimeSec,
                    bestStars: summary.bestStars,
                    bestDecoysClicked: attr.huntCompletion
                      ? Math.min(attr.huntCompletion.bestDecoysClicked, summary.decoysClicked)
                      : summary.decoysClicked,
                    completedCount: summary.completedCount,
                    firstCompletedAt:
                      attr.huntCompletion?.firstCompletedAt ?? new Date().toISOString(),
                  },
                }
              : attr
          ),
        };
        onDestinationUpdated(updatedDestination);

        if (result.pointsAwarded > 0 || result.leveledUp) {
          onUserStatsUpdated({
            ...result.userStats,
            leveledUp: result.leveledUp,
          });
        }

        // Briefly reveal the zoomed-out scene before popping the celebratory results modal
        window.setTimeout(() => {
          setHuntModalState({
            summary,
            pointsAwarded: result.pointsAwarded,
            speedBonusAwarded: Boolean(result.speedBonusAwarded),
            speedBonusPoints: result.speedBonusPoints ?? 5,
            newlyEarnedBadges: result.newlyEarnedBadges,
          });
        }, 420);
        return;
      }

      if (result.newlyFound) {
        audioEngine.playCorrect();
        onSuccessToast(
          `Found: ${result.label}`,
          `${result.foundCount}/${result.totalCount} discovered — ${result.description}`,
          'jungle'
        );
      } else {
        audioEngine.playClick();
        onSuccessToast(result.label, result.description, 'teal');
      }

      if (result.pointsAwarded > 0 || result.leveledUp) {
        onUserStatsUpdated({
          ...result.userStats,
          leveledUp: result.leveledUp,
        });
      }

      if (!isReplay) {
        const updatedDestination: DestinationDetailDTO = {
          ...destination,
          attractions: destination.attractions.map((attr) =>
            attr.id === result.attractionId
              ? {
                  ...attr,
                  hotspots: attr.hotspots.map((hs) =>
                    hs.id === result.hotspotId ? { ...hs, found: true } : hs
                  ),
                }
              : attr
          ),
        };
        onDestinationUpdated(updatedDestination);
      }

      if (result.newlyEarnedBadges.length > 0) {
        setActiveBadgesModal(result.newlyEarnedBadges);
      }
    } catch (err) {
      onErrorToast(
        'Hidden Object Hunt',
        err instanceof Error ? err.message : 'Unable to inspect this spot right now.'
      );
    } finally {
      setFindingHotspotId(null);
    }
  };

  const handleGenerateBonusRound = async (attractionId: number) => {
    if (generatingBonusAttrId !== null) return;
    setGeneratingBonusAttrId(attractionId);
    setBonusErrorByAttr((prev) => {
      const next = { ...prev };
      delete next[attractionId];
      return next;
    });
    audioEngine.playClick();

    try {
      const result = await generateAttractionBonusRound(attractionId);
      audioEngine.playOpen();

      const updatedDestination: DestinationDetailDTO = {
        ...destination,
        adaptiveLevel: result.adaptiveLevel,
        attractions: destination.attractions.map((attr) =>
          attr.id === attractionId
            ? {
                ...attr,
                challenges: [...attr.challenges, ...result.challenges],
              }
            : attr
        ),
      };
      onDestinationUpdated(updatedDestination);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Kancil is thinking too hard, try again!';
      setBonusErrorByAttr((prev) => ({ ...prev, [attractionId]: msg }));
      onErrorToast('Bonus Round', msg);
    } finally {
      setGeneratingBonusAttrId(null);
    }
  };

  const handleCloseStampModal = () => {
    setStampOverlayInfo(null);
    if (queuedBadges.length > 0) {
      setActiveBadgesModal(queuedBadges);
      setQueuedBadges([]);
    }
  };

  const handleAskHint = async (challengeId: number) => {
    if (loadingHintId !== null) return;
    setLoadingHintId(challengeId);
    audioEngine.playClick();

    try {
      const res = await askKancilHint(challengeId);
      setHintByChallenge((prev) => ({
        ...prev,
        [challengeId]: {
          hint: res.hint,
          pointsDeducted: res.pointsDeducted,
        },
      }));
      onUserStatsUpdated(res.userStats);
      audioEngine.playOpen();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Kancil could not fetch a hint right now.';
      onErrorToast('Kancil Hint', msg);
    } finally {
      setLoadingHintId(null);
    }
  };

  return (
    <section className="max-w-[1220px] mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-7">
      {/* Top Return & Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChunkyButton
          size="sm"
          variant="cream"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => onBackToMap()}
        >
          Back to Map
        </ChunkyButton>

        <div className="flex items-center gap-3 text-sm font-extrabold text-[#1d2433] tabular-nums">
          <span>
            {destination.challengesSolved} / {destination.challengesTotal} challenges solved
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={
              destination.stamped
                ? 'text-[#2f8f4e] inline-flex items-center gap-1'
                : 'text-[#0f7c8c]'
            }
          >
            {destination.stamped && <Check className="w-4 h-4" aria-hidden="true" />}
            {destination.stamped ? 'Passport Stamped' : `${attractions.length} Attractions`}
          </span>
        </div>
      </div>

      {/* Destination Header: real photo hero (Wikimedia Commons) or illustrated banner offline */}
      {destinationPhoto ? (
        <header className="relative rounded-[28px] overflow-hidden min-h-[280px] sm:min-h-[340px] border border-[#1d2433]/10 shadow-[0_18px_40px_-18px_rgba(29,36,51,0.55)] bg-[#1d2433]">
          <PlacePhotoImage
            photo={destinationPhoto}
            alt={`${destination.name}, ${destination.state}`}
            className="absolute inset-0"
            imgClassName="scale-[1.02]"
            eager
            showCredit
            creditPosition="top-right"
            fallback={null}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d1320]/90 via-[#0d1320]/35 to-transparent" aria-hidden="true" />
          <div className="relative z-10 flex h-full min-h-[280px] sm:min-h-[340px] flex-col justify-end gap-2 p-6 sm:p-8 text-white">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-white/80 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{destination.state}, Malaysia</span>
              <span aria-hidden="true">·</span>
              <span className="normal-case tracking-normal font-semibold">
                {sky.label} ({sky.formattedTime})
              </span>
            </p>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              {destination.name}
            </h1>
            <p className="max-w-2xl text-sm sm:text-base font-medium text-white/90 leading-relaxed">
              {destination.description}
            </p>
          </div>
        </header>
      ) : (
      <header
        className={`relative rounded-[28px] border border-[#1d2433]/15 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden bg-gradient-to-b ${sky.skyGradient} p-6 sm:p-8`}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4]/94 px-5 py-4 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] max-w-2xl space-y-1.5">
            <p className="text-xs font-extrabold text-[#0f7c8c] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{destination.state}</span>
              <span aria-hidden="true">·</span>
              <span>
                {sky.label} ({sky.formattedTime})
              </span>
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1d2433] leading-tight">
              {destination.name}
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[#1d2433]/85 leading-relaxed">
              {destination.description}
            </p>
          </div>

          <div className="flex items-center gap-4 self-end md:self-center shrink-0">
            <div className="rounded-3xl border border-[#1d2433]/15 bg-[#fbf4e4]/90 p-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
              <LandmarkIllustration id={destinationArtwork} size={108} />
            </div>
          </div>
        </div>
      </header>
      )}

      {/* Attraction Selector Tabs */}
      {attractions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-[#0f7c8c] text-center">
            Choose an attraction in {destination.name}
          </p>
          <div
            role="tablist"
            aria-label={`Attractions in ${destination.name}`}
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            {attractions.map((attr, idx) => {
              const active = selectedAttraction?.id === attr.id;
              const standardChallenges = attr.challenges.filter((c) => !c.isAiGenerated);
              const attrSolvedCount = standardChallenges.filter((c) => c.solved).length;
              const attrAllDone =
                standardChallenges.length > 0 &&
                attrSolvedCount === standardChallenges.length;

              return (
                <button
                  key={attr.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedAttractionId(attr.id);
                  }}
                  className={`px-4 py-2 rounded-full border font-display font-semibold text-sm sm:text-[15px] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                    active
                      ? 'bg-[#0f7c8c] border-[#0f7c8c] text-white shadow-[0_8px_20px_-10px_rgba(15,124,140,0.9)]'
                      : 'bg-white/80 border-[#1d2433]/12 text-[#1d2433] hover:bg-white hover:border-[#1d2433]/25'
                  }`}
                >
                  {attrAllDone ? (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#2f8f4e]'}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {idx + 1}. {attr.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Attraction Stage: 360° Viewer + Description + Did You Know + Challenges */}
      {selectedAttraction ? (
        <div role="tabpanel" className="space-y-6">
          <PannellumViewer
            attractionId={selectedAttraction.id}
            attractionName={selectedAttraction.name}
            destinationName={destination.name}
            panoramaUrl={selectedAttraction.panoramaUrl}
            scenePhoto={selectedAttractionPhoto ?? null}
            hotspots={selectedAttraction.hotspots}
            huntCompletion={selectedAttraction.huntCompletion ?? null}
            replayMode={Boolean(replayModeByAttr[selectedAttraction.id])}
            replayFoundIds={replayFoundIdsByAttr[selectedAttraction.id] ?? null}
            celebrating={celebratingAttrId === selectedAttraction.id}
            findingHotspotId={findingHotspotId}
            onFindHotspot={(hsId) => void handleFindHotspot(hsId)}
            onStartReplay={() => handleStartReplay(selectedAttraction.id)}
            onUserStatsUpdated={(stats) => onUserStatsUpdated(stats)}
            onErrorToast={onErrorToast}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Attraction Description Card */}
            <div className="lg:col-span-7 flex">
              <PaperCard
                awningVariant="teal"
                awningLabel={`${destination.state} Landmark`}
                className="w-full flex flex-col [&>div:last-child]:flex-1 [&>div:last-child]:flex [&>div:last-child]:flex-col [&>div:last-child]:justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-col items-start">
                    <RibbonHeader title={selectedAttraction.name} tone="teal" />
                  </div>
                  <p className="text-base text-[#1d2433]/90 leading-relaxed">
                    {selectedAttraction.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-[#1d2433]/12 text-xs font-extrabold text-[#0f7c8c]">
                  {
                    selectedAttraction.challenges.filter(
                      (c) => !c.isAiGenerated && c.solved
                    ).length
                  }{' '}
                  /{' '}
                  {
                    selectedAttraction.challenges.filter((c) => !c.isAiGenerated)
                      .length
                  }{' '}
                  stamp challenges solved at this stop
                  {selectedAttraction.challenges.some((c) => c.isAiGenerated) &&
                    ` · ${
                      selectedAttraction.challenges.filter(
                        (c) => c.isAiGenerated && c.solved
                      ).length
                    }/${
                      selectedAttraction.challenges.filter((c) => c.isAiGenerated)
                        .length
                    } bonus solved`}
                </p>
              </PaperCard>
            </div>

            {/* "Did you know?" Fun-Fact Card */}
            <div className="lg:col-span-5 flex">
              <PaperCard
                awningVariant="orange"
                awningLabel="Kancil's Field Note"
                className="w-full flex flex-col [&>div:last-child]:flex-1 [&>div:last-child]:flex [&>div:last-child]:flex-col [&>div:last-child]:justify-between"
              >
                <div className="space-y-3">
                  <h2 className="font-display font-extrabold text-2xl text-[#1d2433] flex items-center gap-2">
                    <Lightbulb className="w-6 h-6 text-[#e8a317] shrink-0" aria-hidden="true" />
                    <span>Did you know?</span>
                  </h2>
                  <p className="text-base text-[#1d2433]/90 leading-relaxed">
                    {selectedAttraction.funFact}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end">
                  <KancilMascot pose="thinking" size={88} />
                </div>
              </PaperCard>
            </div>
          </div>

          {selectedAttraction.visitInfo && (
            <PlanYourVisitCard
              attractionName={selectedAttraction.name}
              visitInfo={selectedAttraction.visitInfo}
            />
          )}

          {/* Challenges Section */}
          <div id="attraction-challenges" className="space-y-4 pt-2 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <HelpCircle className="w-6 h-6 text-[#0f7c8c]" aria-hidden="true" />
                <h2 className="font-display font-extrabold text-2xl text-[#1d2433]">
                  Attraction Challenges
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border border-[#1d2433]/15 px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                    comboStreak >= 3
                      ? 'bg-[#e2552d] text-[#fbf4e4]'
                      : 'bg-[#fffdf7] text-[#1d2433]'
                  }`}
                >
                  {comboStreak >= 3
                    ? `COMBO x2 READY! (${comboStreak} streak)`
                    : `Combo: ${comboStreak}/3 for 2x pts`}
                </span>
              </div>
              <p className="text-xs font-extrabold text-[#1d2433]/70">
                Solve every stamp challenge in {destination.name} to stamp your passport,{' '}
                {travellerName}!
              </p>
            </div>

            {/* Adaptive Difficulty Strip + Bonus Round Action */}
            <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fffdf7] px-4 py-3.5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-xl border border-[#1d2433]/15 bg-[#e8a317] flex items-center justify-center shrink-0 shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
                  <Wand2 className="w-5 h-5 text-[#1d2433]" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-extrabold text-sm sm:text-base text-[#1d2433]">
                      {destination.adaptiveLevel.message}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border-2 px-2 py-0.5 text-[11px] font-extrabold uppercase ${getDifficultyChipClass(
                        destination.adaptiveLevel.difficulty
                      )}`}
                    >
                      {destination.adaptiveLevel.difficulty}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#1d2433]/70">
                    {destination.adaptiveLevel.recentAttemptsCount > 0 &&
                    destination.adaptiveLevel.accuracyPercent !== null
                      ? `Based on your last ${destination.adaptiveLevel.recentAttemptsCount} answers (${destination.adaptiveLevel.accuracyPercent}% accuracy) · `
                      : 'Starter adaptive tier · '}
                    Bonus rounds give 3 fresh AI questions for half points (do not count toward stamps).
                  </p>
                </div>
              </div>

              <ChunkyButton
                size="sm"
                variant="orange"
                disabled={generatingBonusAttrId !== null}
                icon={
                  generatingBonusAttrId === selectedAttraction.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )
                }
                onClick={() => void handleGenerateBonusRound(selectedAttraction.id)}
              >
                {generatingBonusAttrId === selectedAttraction.id
                  ? 'Kancil is crafting 3 questions...'
                  : 'Bonus round'}
              </ChunkyButton>
            </div>

            {bonusErrorByAttr[selectedAttraction.id] && (
              <div
                role="alert"
                className="rounded-2xl border-[2.5px] border-[#e2552d] bg-[#e2552d]/10 px-4 py-3 text-xs sm:text-sm font-extrabold text-[#9c2d0e] flex items-center gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{bonusErrorByAttr[selectedAttraction.id]}</span>
              </div>
            )}

            {selectedAttraction.challenges.length === 0 ? (
              <PaperCard>
                <p className="text-sm font-bold text-[#1d2433]/75 text-center py-4">
                  No challenges are listed at this attraction yet.
                </p>
              </PaperCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedAttraction.challenges.map((ch, idx) => {
                  const fb = feedbackByChallenge[ch.id];
                  const floatBadge = floatingPoints[ch.id];
                  const isSolved = ch.solved;
                  const isSubmitting = submittingChallengeId === ch.id;
                  const isWrong = fb?.status === 'wrong' && !isSolved;
                  const isJustSolved = fb?.status === 'correct';
                  const explanationText =
                    isSolved || fb?.status === 'correct'
                      ? fb?.explanation ?? ch.explanation
                      : null;
                  const bonusOrder = ch.isAiGenerated
                    ? selectedAttraction.challenges
                        .slice(0, idx + 1)
                        .filter((item) => item.isAiGenerated).length
                    : null;

                  return (
                    <div
                      key={`${ch.id}-${isWrong ? fb?.animKey : 'stable'}`}
                      className={`relative rounded-[24px] border-[3px] paper-grain p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] transition-all flex flex-col justify-between gap-4 ${
                        isWrong
                          ? 'border-[#e2552d] ring-4 ring-[#e2552d]/30 animate-wq-wrong-shake'
                          : isJustSolved || isSolved
                            ? 'border-[#2f8f4e] ring-4 ring-[#2f8f4e]/25'
                            : ch.isAiGenerated
                              ? 'border-[#0f7c8c] bg-[#f4fbfe]'
                              : 'border-[#1d2433]'
                      }`}
                    >
                      {/* Floating "+20" upward animation + COMBO x2 burst on newly solved */}
                      {floatBadge && (
                        <div
                          key={floatBadge.key}
                          aria-live="polite"
                          className="pointer-events-none absolute top-3 right-6 z-20 flex items-center gap-2"
                        >
                          {floatBadge.comboMultiplier === 2 && (
                            <span className="rounded-xl border border-[#1d2433]/15 bg-[#e2552d] px-2.5 py-1 font-display font-extrabold text-xs sm:text-sm text-[#fbf4e4] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] animate-wq-combo-burst">
                              COMBO x2!
                            </span>
                          )}
                          <span className="font-display font-extrabold text-2xl text-[#2f8f4e] drop-shadow-[0_2px_0_#fbf4e4] animate-wq-float-points">
                            +{floatBadge.amount}
                          </span>
                        </div>
                      )}

                      <div className="space-y-3">
                        {/* Points Chip + Difficulty Chip + Solved/Bonus Tag */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-[#1d2433]/65">
                              {ch.isAiGenerated
                                ? `Bonus #${bonusOrder}`
                                : `Challenge #${idx + 1}`}
                            </span>
                            {ch.isAiGenerated && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-[#0f7c8c] bg-[#8fd3f4]/30 px-2 py-0.5 text-[11px] font-extrabold text-[#0a5a66]">
                                <Sparkles className="w-3 h-3" aria-hidden="true" />
                                Half Pts · No Stamp
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#1d2433]/15 bg-[#e8a317] px-2.5 py-0.5 text-xs font-extrabold text-[#1d2433] tabular-nums">
                              <Star className="w-3.5 h-3.5" aria-hidden="true" />
                              +{ch.points} pts
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-xs font-extrabold capitalize ${getDifficultyChipClass(
                                ch.difficulty
                              )}`}
                            >
                              {ch.difficulty}
                            </span>
                            {isSolved && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#1d2433]/15 bg-[#2f8f4e] px-2.5 py-0.5 text-xs font-extrabold text-[#fbf4e4]">
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                Solved
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#1d2433] leading-snug">
                          {ch.question}
                        </h3>
                      </div>

                      {/* Multiple-choice answer buttons */}
                      <div className="space-y-2.5">
                        {ch.options.map((opt, optIdx) => {
                          const letter = String.fromCharCode(65 + optIdx);
                          const isSelectedCorrect =
                            fb?.status === 'correct' && fb.selectedOptionId === opt.id;
                          const isSelectedWrong =
                            fb?.status === 'wrong' && fb.selectedOptionId === opt.id;

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={isSolved || isSubmitting}
                              onClick={() => void handleSelectOption(ch.id, opt.id)}
                              className={`w-full text-left rounded-2xl border-[2.5px] px-4 py-3 font-bold text-sm sm:text-base transition-all flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                                isSelectedCorrect
                                  ? 'border-[#1d2433] bg-[#2f8f4e] text-[#fbf4e4] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                                  : isSelectedWrong
                                    ? 'border-[#e2552d] bg-[#e2552d]/12 text-[#1d2433] cursor-pointer hover:bg-[#e8a317]/20'
                                    : isSolved
                                      ? 'border-[#1d2433]/25 bg-[#f4ebd4] text-[#1d2433]/65 cursor-default'
                                      : 'border-[#1d2433] bg-[#fffdf7] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#f7e7be] active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] cursor-pointer'
                              }`}
                            >
                              <span
                                className={`w-7 h-7 rounded-xl border border-[#1d2433]/15 flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${
                                  isSelectedCorrect
                                    ? 'bg-[#fbf4e4] text-[#2f8f4e]'
                                    : 'bg-[#e9c893] text-[#1d2433]'
                                }`}
                              >
                                {isSelectedCorrect ? (
                                  <Check className="w-4 h-4" aria-hidden="true" />
                                ) : (
                                  letter
                                )}
                              </span>
                              <span className="flex-1">{opt.optionText}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Inline Feedback Footer + Educational Explanation */}
                      {(fb || isSolved) && (
                        <div className="space-y-2.5">
                          <div
                            className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold flex items-center gap-2 ${
                              isSolved || fb?.status === 'correct'
                                ? 'border-[#2f8f4e] bg-[#2f8f4e]/12 text-[#1d5e33]'
                                : 'border-[#e2552d] bg-[#e2552d]/12 text-[#9c2d0e]'
                            }`}
                          >
                            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              {fb?.message ??
                                'Solved! Points were awarded to your explorer log.'}
                            </span>
                          </div>

                          {explanationText && (
                            <div className="rounded-xl border-2 border-[#0f7c8c]/45 bg-[#fffdf7] px-3.5 py-2.5 text-xs font-bold text-[#1d2433]/90 space-y-1">
                              <p className="text-[11px] font-extrabold text-[#0f7c8c] flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>What you learned</span>
                              </p>
                              <p className="leading-relaxed">{explanationText}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Ask Kancil for a hint (-5 pts) */}
                      {!isSolved && (
                        <div className="pt-1 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={loadingHintId !== null}
                              onClick={() => void handleAskHint(ch.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 bg-[#8fd3f4]/45 px-3 py-1.5 text-xs font-extrabold text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)] hover:bg-[#8fd3f4]/75 active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] disabled:opacity-60 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                            >
                              {loadingHintId === ch.id ? (
                                <>
                                  <Loader2
                                    className="w-3.5 h-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                  <span>Kancil is thinking...</span>
                                </>
                              ) : (
                                <>
                                  <Lightbulb
                                    className="w-3.5 h-3.5 text-[#b37400]"
                                    aria-hidden="true"
                                  />
                                  <span>Ask Kancil for a hint (-5 pts)</span>
                                </>
                              )}
                            </button>
                          </div>

                          {hintByChallenge[ch.id] && (
                            <div className="rounded-2xl border-2 border-[#0f7c8c] bg-[#fffdf7] p-3 text-xs font-bold text-[#1d2433] space-y-2 shadow-[0_2px_0_#0f7c8c]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[#0f7c8c] font-extrabold inline-flex items-center gap-1">
                                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                  Kancil’s Clue
                                  {hintByChallenge[ch.id].pointsDeducted > 0
                                    ? ` (-${hintByChallenge[ch.id].pointsDeducted} pts)`
                                    : ' (0 pts deducted)'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void speakHint(
                                      `hint-${ch.id}`,
                                      hintByChallenge[ch.id].hint
                                    )
                                  }
                                  disabled={hintAudioLoadingId === `hint-${ch.id}`}
                                  aria-label={
                                    hintAudioPlayingId === `hint-${ch.id}`
                                      ? 'Stop reading hint'
                                      : 'Read hint aloud'
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg border border-[#1d2433] px-2 py-0.5 text-[11px] font-extrabold cursor-pointer ${
                                    hintAudioPlayingId === `hint-${ch.id}`
                                      ? 'bg-[#e2552d] text-[#fbf4e4]'
                                      : 'bg-[#8fd3f4]/40 text-[#1d2433] hover:bg-[#8fd3f4]/70'
                                  }`}
                                >
                                  {hintAudioLoadingId === `hint-${ch.id}` ? (
                                    <Loader2
                                      className="w-3 h-3 animate-spin"
                                      aria-hidden="true"
                                    />
                                  ) : hintAudioPlayingId === `hint-${ch.id}` ? (
                                    <Square
                                      className="w-3 h-3 fill-current"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Volume2 className="w-3 h-3" aria-hidden="true" />
                                  )}
                                  <span>
                                    {hintAudioLoadingId === `hint-${ch.id}`
                                      ? 'Loading'
                                      : hintAudioPlayingId === `hint-${ch.id}`
                                        ? 'Stop'
                                        : 'Listen'}
                                  </span>
                                </button>
                              </div>
                              <p className="leading-relaxed text-[#1d2433]/90">
                                {hintByChallenge[ch.id].hint}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Inline Guided Next-Attraction Banner when this attraction is fully done */}
            {isAttractionDone(selectedAttraction) && (() => {
              const nextStop = findNextAttraction(attractions, selectedAttraction.id);
              if (!nextStop) return null;
              return (
                <div className="rounded-[24px] border-[3px] border-[#2f8f4e] bg-[#edf8f0] p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <CheckCircle2 className="w-8 h-8 text-[#2f8f4e] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-display font-extrabold text-xl text-[#1d2433]">
                        {selectedAttraction.name} complete!
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-[#1d2433]/75">
                        Kancil says: ready to explore the next stop in {destination.name}?
                      </p>
                    </div>
                  </div>
                  <ChunkyButton
                    size="md"
                    variant="jungle"
                    onClick={() => {
                      audioEngine.playClick();
                      setSelectedAttractionId(nextStop.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Next: {nextStop.name}
                  </ChunkyButton>
                </div>
              );
            })()}
          </div>
        </div>
      ) : (
        <PaperCard>
          <p className="text-center font-bold text-[#1d2433]/75 py-8">
            No attractions have been added for {destination.name} yet.
          </p>
        </PaperCard>
      )}

      {/* Full-screen Ink Stamp Animation with Confetti & Where Next? */}
      {stampOverlayInfo && (
        <DestinationStampModal
          destinationName={stampOverlayInfo.name}
          state={stampOverlayInfo.state}
          travellerName={travellerName}
          newlyEarnedBadges={stampOverlayInfo.newlyEarnedBadges}
          souvenirCard={stampOverlayInfo.souvenirCard}
          stampProgression={stampOverlayInfo.stampProgression}
          onFlyToDestination={
            onFlyToDestination
              ? (destId) => {
                  setStampOverlayInfo(null);
                  setQueuedBadges([]);
                  onFlyToDestination(destId);
                }
              : undefined
          }
          onBackToMap={(recommendedId) => {
            setStampOverlayInfo(null);
            setQueuedBadges([]);
            onBackToMap(recommendedId);
          }}
          onCreatePostcard={() => {
            handleCloseStampModal();
            setPostcardModalOpen(true);
          }}
          onOpenStorybook={
            onOpenStorybook
              ? () => {
                  handleCloseStampModal();
                  onOpenStorybook();
                }
              : undefined
          }
          onClose={handleCloseStampModal}
        />
      )}

      {/* Guided Attraction Complete Celebration Card */}
      {attractionCompleteState && !stampOverlayInfo && !huntModalState && (
        <AttractionCompleteCard
          open
          attractionName={attractionCompleteState.attractionName}
          pointsEarned={attractionCompleteState.pointsEarned}
          encouragement={attractionCompleteState.encouragement}
          nextAttractionName={attractionCompleteState.nextAttractionName}
          onNextAttraction={
            attractionCompleteState.nextAttractionId
              ? () => {
                  audioEngine.playClick();
                  const nextId = attractionCompleteState.nextAttractionId!;
                  setAttractionCompleteState(null);
                  setSelectedAttractionId(nextId);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  if (queuedBadges.length > 0) {
                    setActiveBadgesModal(queuedBadges);
                    setQueuedBadges([]);
                  }
                }
              : undefined
          }
          onBackToMap={() => {
            setAttractionCompleteState(null);
            onBackToMap();
          }}
          onClose={() => {
            setAttractionCompleteState(null);
            if (queuedBadges.length > 0) {
              setActiveBadgesModal(queuedBadges);
              setQueuedBadges([]);
            }
          }}
        />
      )}

      {postcardModalOpen && (
        <PostcardStudioModal
          destinationId={destination.id}
          destinationName={destination.name}
          destinationState={destination.state}
          onClose={() => setPostcardModalOpen(false)}
          onToast={onSuccessToast}
        />
      )}

      {/* Hidden-Object Hunt Celebration & Results Card Modal */}
      {huntModalState && selectedAttraction && (() => {
        const huntAttrId = huntModalState.summary.souvenir.attractionId;
        const huntAttr = attractions.find((a) => a.id === huntAttrId) ?? selectedAttraction;
        const currentIndex = attractions.findIndex((a) => a.id === huntAttrId);
        const nextAttraction = findNextAttraction(attractions, huntAttrId);
        const shouldShowAttractionCompleteAfter =
          !huntModalState.summary.isReplay &&
          huntAttr.challenges.filter((c) => !c.isAiGenerated).length > 0 &&
          huntAttr.challenges.filter((c) => !c.isAiGenerated).every((c) => c.solved);

        const triggerAttractionCompleteIfReady = () => {
          if (shouldShowAttractionCompleteAfter) {
            setAttractionCompleteState({
              attractionId: huntAttr.id,
              attractionName: huntAttr.name,
              pointsEarned: getAttractionPointsSummary(huntAttr),
              encouragement:
                KANCIL_ENCOURAGEMENTS[Math.max(0, currentIndex) % KANCIL_ENCOURAGEMENTS.length],
              nextAttractionId: nextAttraction?.id ?? null,
              nextAttractionName: nextAttraction?.name ?? null,
            });
          }
        };

        return (
          <HuntResultsModal
            open
            summary={huntModalState.summary}
            pointsAwarded={huntModalState.pointsAwarded}
            speedBonusAwarded={huntModalState.speedBonusAwarded}
            speedBonusPoints={huntModalState.speedBonusPoints}
            newlyEarnedBadges={huntModalState.newlyEarnedBadges}
            fallbackLandmarkId={destinationArtwork}
            hasNextAttraction={Boolean(nextAttraction)}
            nextAttractionName={nextAttraction?.name}
            onClose={() => {
              setHuntModalState(null);
              setCelebratingAttrId(null);
              triggerAttractionCompleteIfReady();
            }}
            onNextAttraction={() => {
              setHuntModalState(null);
              setCelebratingAttrId(null);
              if (nextAttraction) {
                setSelectedAttractionId(nextAttraction.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onAnswerQuiz={() => {
              setHuntModalState(null);
              setCelebratingAttrId(null);
              const el = document.getElementById('attraction-challenges');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onBackToMap={() => {
              setHuntModalState(null);
              setCelebratingAttrId(null);
              onBackToMap();
            }}
            onReplay={() => handleStartReplay(huntAttrId)}
          />
        );
      })()}

      {/* "Badge unlocked!" Pop-up */}
      {activeBadgesModal.length > 0 &&
        !stampOverlayInfo &&
        !attractionCompleteState &&
        !postcardModalOpen &&
        !huntModalState && (
          <BadgeUnlockModal
            badges={activeBadgesModal}
            onClose={() => setActiveBadgesModal([])}
          />
        )}

      {/* Floating Kancil AI Tour Guide */}
      <KancilChatWidget
        destinationId={destination.id}
        destinationName={destination.name}
        attractionId={selectedAttraction?.id}
        attractionName={selectedAttraction?.name}
        travellerName={travellerName}
        onErrorToast={onErrorToast}
      />
    </section>
  );
};

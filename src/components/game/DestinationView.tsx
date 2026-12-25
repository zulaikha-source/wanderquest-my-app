import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Camera, Compass, ScrollText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { JourneyDestinationDTO } from '../../types/journey';
import type { LandmarkId } from '../../data/travelData';
import {
  BadgeMedal,
  ChunkyButton,
  PaperCard,
  ProgressRing,
  RibbonHeader,
  SpeechBubble,
} from '../ui';
import { KancilMascot, KancilReaction, LandmarkIllustration } from '../art';
import { VintageViewfinder } from './VintageViewfinder';
import { PassportStampOverlay } from './PassportStampOverlay';
import { getMalaysiaTimeInfo } from '../../utils/malaysiaTime';
import { audioEngine } from '../../utils/audio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface DestinationViewProps {
  destination: JourneyDestinationDTO;
  travellerName: string;
  hatColor: string;
  shirtColor: string;
  equippedHat?: string | null;
  equippedOutfit?: string | null;
  equippedCover?: string | null;
  onBackToMap: () => void;
  onSubmitAnswer: (
    destinationId: string,
    questionId: string,
    choiceIndex: number
  ) => Promise<{
    correct: boolean;
    funFact?: string;
    kancilHint?: string;
    newlyCompletedDestination: boolean;
  }>;
  onCollectObject: (
    destinationId: string,
    objectId: string
  ) => Promise<{ newlyCompletedDestination: boolean }>;
}

type AttractionTab = 'challenges' | 'viewfinder' | 'story';

const CONFETTI_PIECES = [
  { x: -70, y: -45, color: '#e2552d', rot: 25 },
  { x: -35, y: -62, color: '#e8a317', rot: -35 },
  { x: 10, y: -68, color: '#2f8f4e', rot: 45 },
  { x: 48, y: -54, color: '#8fd3f4', rot: -20 },
  { x: 76, y: -38, color: '#0f7c8c', rot: 60 },
  { x: -54, y: 12, color: '#e8a317', rot: -50 },
  { x: 64, y: 16, color: '#e2552d', rot: 35 },
];

export const DestinationView: React.FC<DestinationViewProps> = ({
  destination,
  travellerName,
  hatColor,
  shirtColor,
  equippedHat = null,
  equippedOutfit = null,
  equippedCover = null,
  onBackToMap,
  onSubmitAnswer,
  onCollectObject,
}) => {
  const reducedMotion = useReducedMotion();
  const sky = useMemo(() => getMalaysiaTimeInfo(), []);

  const [activeAttraction, setActiveAttraction] = useState<AttractionTab>('challenges');
  const [selectedChoices, setSelectedChoices] = useState<Record<string, number>>({});
  const [wobblingScrollId, setWobblingScrollId] = useState<string | null>(null);
  const [confettiScrollId, setConfettiScrollId] = useState<string | null>(null);
  const [kancilReaction, setKancilReaction] = useState<KancilReaction>('idle');
  const [kancilText, setKancilText] = useState(
    `${sky.greeting}, ${travellerName}! Welcome to ${destination.name} in ${destination.state}. Tap any wooden signpost below!`
  );
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [showStampOverlay, setShowStampOverlay] = useState(false);

  const handleAnswer = async (questionId: string, idx: number) => {
    setSelectedChoices((prev) => ({ ...prev, [questionId]: idx }));
    setSubmittingId(questionId);
    try {
      const result = await onSubmitAnswer(destination.id, questionId, idx);
      if (result.correct) {
        audioEngine.playCorrect();
        setKancilReaction('correct');
        setKancilText(result.funFact || `Betul, ${travellerName}! Points and XP added!`);
        setConfettiScrollId(questionId);
        window.setTimeout(() => {
          setConfettiScrollId((curr) => (curr === questionId ? null : curr));
        }, 1200);
        if (result.newlyCompletedDestination) {
          window.setTimeout(() => setShowStampOverlay(true), 420);
        }
      } else {
        audioEngine.playWrong();
        setKancilReaction('wrong');
        setKancilText(
          result.kancilHint
            ? `Hmm, ${travellerName}—hint: ${result.kancilHint}`
            : 'Almost! Try picking another clue on the scroll.'
        );
        setWobblingScrollId(questionId);
        window.setTimeout(() => {
          setWobblingScrollId((curr) => (curr === questionId ? null : curr));
        }, 460);
      }
    } finally {
      setSubmittingId(null);
    }
  };

  const handleCollect = async (destinationId: string, objectId: string) => {
    const res = await onCollectObject(destinationId, objectId);
    if (res.newlyCompletedDestination) {
      window.setTimeout(() => setShowStampOverlay(true), 350);
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 space-y-7">
      {/* Top Return Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChunkyButton
          size="sm"
          variant="cream"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={onBackToMap}
        >
          Back to Journey Map
        </ChunkyButton>

        <div className="flex items-center gap-3">
          {destination.completed && (
            <ChunkyButton
              size="sm"
              variant="gold"
              icon={<BookOpen className="w-4 h-4" />}
              onClick={() => setShowStampOverlay(true)}
            >
              Open Stamp Book
            </ChunkyButton>
          )}
          <ProgressRing
            percent={destination.completionPercent}
            size={52}
            strokeWidth={6}
            color="#2f8f4e"
          />
        </div>
      </div>

      {/* 1. WIDE LIVING SCENE BANNER (Real Malaysian Time-of-Day Sky + Landmark + Kancil Greeting) */}
      <section
        aria-label={`${destination.name} living banner`}
        className={`relative rounded-[30px] border border-[#1d2433]/15 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden bg-gradient-to-b ${sky.skyGradient} min-h-[300px] sm:min-h-[330px] flex flex-col justify-between p-5 sm:p-7`}
      >
        {/* Sky Celestial Body & Atmosphere */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          {sky.isNight ? (
            <>
              <div className="absolute top-6 right-14 w-14 h-14 rounded-full bg-[#fbf4e4] shadow-[0_0_24px_rgba(251,244,228,0.65)]" />
              <div className="absolute top-5 right-11 w-12 h-12 rounded-full bg-[#172030]" />
              {[12, 22, 34, 48, 63, 74, 88].map((leftPct, i) => (
                <span
                  key={leftPct}
                  style={{ left: `${leftPct}%`, top: `${14 + (i % 3) * 11}%` }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-[#fbf4e4] opacity-85"
                />
              ))}
            </>
          ) : (
            <>
              <div
                className={`absolute right-12 sm:right-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-[#1d2433]/15 ${
                  sky.phase === 'sunset'
                    ? 'bottom-24 bg-[#e2552d] shadow-[0_0_0_12px_rgba(232,163,23,0.3)]'
                    : 'top-6 bg-[#e8a317] shadow-[0_0_0_12px_rgba(232,163,23,0.22)]'
                }`}
              />
              <svg
                viewBox="0 0 180 70"
                className={`absolute top-6 left-[12%] w-32 sm:w-40 opacity-90 ${!reducedMotion ? 'animate-cloud-slow' : ''}`}
              >
                <path
                  d="M25 54 H145 C158 54, 162 36, 148 33 C145 18, 124 14, 112 24 C100 10, 74 12, 68 27 C52 22, 34 32, 35 42 C20 42, 16 54, 25 54 Z"
                  fill="#fbf4e4"
                  stroke="#1d2433"
                  strokeWidth="2.5"
                />
              </svg>
            </>
          )}

          {/* Illustrated Rolling Landscape Floor */}
          <svg
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-40 sm:h-44"
          >
            <path
              d="M0 95 Q250 35 540 85 T1200 70 L1200 220 L0 220 Z"
              fill={sky.isNight ? '#1f4f42' : '#58b371'}
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            <path
              d="M0 135 Q330 95 690 140 T1200 125 L1200 220 L0 220 Z"
              fill={sky.isNight ? '#19472e' : '#2f8f4e'}
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            <path
              d="M0 178 Q400 155 820 185 T1200 175 L1200 220 L0 220 Z"
              fill="#e9c893"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Top Scene Info (clean unboxed text with high-contrast backdrop) */}
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4]/92 backdrop-blur-sm px-5 py-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] max-w-xl">
            <p className="text-xs font-extrabold text-[#0f7c8c]">
              Stop #{destination.order} · {destination.state} · {sky.label} ({sky.formattedTime})
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1d2433] leading-tight mt-0.5">
              {destination.name}
            </h1>
            <p className="text-sm font-semibold text-[#1d2433]/80 mt-1">
              {destination.tagline}
            </p>
          </div>

          <div className="hidden sm:block">
            <BadgeMedal
              title={destination.badgeTitle}
              subtitle={destination.stampTitle}
              unlocked={destination.completed}
              icon={<LandmarkIllustration id={destination.id as LandmarkId} size={32} />}
            />
          </div>
        </div>

        {/* Bottom Living Foreground: Landmark Centerpiece + Kancil Greeting Player by Name */}
        <div className="relative z-10 mt-6 flex flex-col md:flex-row items-center md:items-end justify-between gap-5">
          {/* Kancil standing at the left side with speech bubble */}
          <div className="flex items-end gap-3 max-w-lg">
            <KancilMascot
              pose={destination.completed ? 'cheering' : 'waving'}
              reaction={kancilReaction}
              size={112}
              className="shrink-0"
            />
            <SpeechBubble speaker="Sang Kancil" tailPosition="left" className="mb-3">
              {kancilText}
            </SpeechBubble>
          </div>

          {/* Landmark Illustration Standing in the Scene */}
          <div className="shrink-0 drop-shadow-[0_6px_0_rgba(29,36,51,0.22)]">
            <LandmarkIllustration id={destination.id as LandmarkId} size={150} />
          </div>
        </div>
      </section>

      {/* 2. ATTRACTIONS AS CLICKABLE WOODEN SIGNPOSTS */}
      <nav
        aria-label="Destination attractions"
        className="flex flex-wrap items-end justify-center gap-5 sm:gap-8 pt-1"
      >
        {(
          [
            {
              id: 'challenges' as AttractionTab,
              title: 'Quest Scrolls',
              meta: `${destination.challengesSolved}/${destination.challengesTotal} solved`,
              icon: <ScrollText className="w-4 h-4" />,
              arrowRight: false,
            },
            {
              id: 'viewfinder' as AttractionTab,
              title: '360° Viewfinder',
              meta: `${destination.hiddenObjectsFound}/${destination.hiddenObjectsTotal} spotted`,
              icon: <Camera className="w-4 h-4" />,
              arrowRight: true,
            },
            {
              id: 'story' as AttractionTab,
              title: 'Field Notes',
              meta: destination.state,
              icon: <Compass className="w-4 h-4" />,
              arrowRight: false,
            },
          ] as const
        ).map((sign) => {
          const active = activeAttraction === sign.id;
          return (
            <button
              key={sign.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setActiveAttraction(sign.id);
                setKancilReaction('idle');
                setKancilText(
                  sign.id === 'viewfinder'
                    ? `Look through the vintage camera, ${travellerName}! Pan 360° and tap the faint sparkles.`
                    : sign.id === 'story'
                    ? `Here are my travel notes about ${destination.name}, ${travellerName}!`
                    : `Unroll the quest scrolls below, ${travellerName}! Answer right for a BETUL! stamp.`
                );
              }}
              aria-pressed={active}
              className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-2xl"
            >
              {/* Wooden Signpost Plaque */}
              <div
                className={`relative flex items-center gap-2.5 px-5 py-2.5 rounded-2xl border border-[#1d2433]/15 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-transform duration-150 group-hover:-translate-y-1 group-hover:rotate-[1deg] ${
                  active ? 'bg-[#e8a317] text-[#1d2433]' : 'bg-[#e9c893] text-[#1d2433] hover:bg-[#f2d5a4]'
                }`}
              >
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1d2433]/40" />
                <span className="shrink-0">{sign.icon}</span>
                <div className="text-left">
                  <p className="font-display font-extrabold text-sm sm:text-base leading-none whitespace-nowrap">
                    {sign.title}
                  </p>
                  <p className="text-[11px] font-extrabold text-[#1d2433]/75 mt-0.5 tabular-nums whitespace-nowrap">
                    {sign.meta}
                  </p>
                </div>
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1d2433]/40" />
              </div>
              {/* Wooden Post Supporting the Sign */}
              <div
                aria-hidden="true"
                className="w-3.5 h-5 bg-[#9c6b3b] border-x-[2.5px] border-b border-[#1d2433]/10 rounded-b-sm"
              />
            </button>
          );
        })}
      </nav>

      {/* 3. ACTIVE ATTRACTION STAGE */}
      {activeAttraction === 'challenges' && (
        <section aria-label="Paper quest scrolls" className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {destination.questions.map((q, qIdx) => {
            const picked = selectedChoices[q.id];
            const isWobbling = wobblingScrollId === q.id && !reducedMotion;
            const showConfetti = confettiScrollId === q.id && !reducedMotion;

            return (
              <div
                key={q.id}
                className={`relative flex flex-col items-center ${
                  isWobbling ? 'animate-scroll-wobble' : ''
                }`}
              >
                {/* Top Wooden Scroll Roller */}
                <div
                  aria-hidden="true"
                  className="w-[103%] h-5 rounded-full border border-[#1d2433]/15 bg-[#d9b27c] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex items-center justify-between px-1 z-10"
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-[#9c6b3b] border border-[#1d2433]/15" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#9c6b3b] border border-[#1d2433]/15" />
                </div>

                {/* Parchment Scroll Body */}
                <div className="relative w-full -my-2 paper-grain border-x border-[#1d2433]/10 px-5 sm:px-6 py-6 shadow-[0_6px_0_rgba(29,36,51,0.12)]">
                  {/* Confetti Burst on Correct Answer */}
                  {showConfetti && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-30 overflow-visible" aria-hidden="true">
                      {CONFETTI_PIECES.map((c, idx) => (
                        <motion.span
                          key={idx}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                          animate={{ x: c.x, y: c.y, scale: 1.1, rotate: c.rot, opacity: 0 }}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                          style={{ backgroundColor: c.color }}
                          className="absolute w-3 h-3 rounded-sm border border-[#1d2433]"
                        />
                      ))}
                    </div>
                  )}

                  {/* Ribbon Header on the Scroll */}
                  <div className="flex flex-col items-center mb-4">
                    <RibbonHeader
                      title={`Quest Scroll 0${qIdx + 1}`}
                      tone={q.solved ? 'jungle' : 'orange'}
                    />
                  </div>

                  {/* Tilted "BETUL!" Green Ink Stamp */}
                  {q.solved && (
                    <motion.div
                      initial={reducedMotion ? false : { scale: 1.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                      className="absolute top-5 right-5 -rotate-12 z-20 rounded-xl border-[3px] border-[#2f8f4e] bg-[#fbf4e4]/90 px-3 py-1 shadow-[0_2px_0_rgba(47,143,78,0.25)] pointer-events-none"
                    >
                      <span className="font-display font-extrabold text-base text-[#2f8f4e] tracking-wider">
                        BETUL! ✓
                      </span>
                    </motion.div>
                  )}

                  <div className="flex items-center justify-between text-xs font-extrabold text-[#0f7c8c] mb-2">
                    <span>Field Challenge</span>
                    <span className="tabular-nums">+35 pts · +35 XP</span>
                  </div>

                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#1d2433] leading-snug mb-4">
                    {q.prompt}
                  </h3>

                  <div className="grid grid-cols-1 gap-2.5">
                    {q.choices.map((choice, cIdx) => {
                      const isPicked = picked === cIdx;
                      let cls = 'bg-[#ffffff] text-[#1d2433] hover:bg-[#fff9ec]';
                      if (q.solved && isPicked) {
                        cls = 'bg-[#2f8f4e] text-[#fbf4e4]';
                      } else if (!q.solved && isPicked && wobblingScrollId === q.id) {
                        cls = 'bg-[#e2552d] text-[#fbf4e4]';
                      }

                      return (
                        <button
                          key={choice}
                          type="button"
                          disabled={q.solved || submittingId === q.id}
                          onClick={() => void handleAnswer(q.id, cIdx)}
                          className={`text-left px-4 py-2.5 rounded-2xl border border-[#1d2433]/15 font-bold text-sm shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-all cursor-pointer active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] disabled:cursor-default ${cls}`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Wooden Scroll Roller */}
                <div
                  aria-hidden="true"
                  className="w-[103%] h-5 rounded-full border border-[#1d2433]/15 bg-[#d9b27c] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex items-center justify-between px-1 z-10"
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-[#9c6b3b] border border-[#1d2433]/15" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#9c6b3b] border border-[#1d2433]/15" />
                </div>
              </div>
            );
          })}
        </section>
      )}

      {activeAttraction === 'viewfinder' && (
        <VintageViewfinder
          destination={destination}
          sky={sky}
          onCollectObject={handleCollect}
          onSpotMessage={(label) => {
            setKancilReaction('correct');
            setKancilText(`Sharp eyes, ${travellerName}! You spotted the ${label} in the viewfinder!`);
          }}
        />
      )}

      {activeAttraction === 'story' && (
        <PaperCard awningVariant={destination.awningVariant} awningLabel={`Field Notes · ${destination.state}`}>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-32 h-32 rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/25 flex items-center justify-center shrink-0">
              <LandmarkIllustration id={destination.id as LandmarkId} size={96} />
            </div>
            <div className="space-y-2.5 flex-1">
              <h2 className="font-display font-extrabold text-2xl text-[#1d2433]">
                About {destination.name}
              </h2>
              <p className="text-base text-[#1d2433]/85 leading-relaxed">
                {destination.story}
              </p>
              <p className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
                Reward Stamp: {destination.stampTitle} · Badge: {destination.badgeTitle} · +{destination.rewardPoints} Points
              </p>
            </div>
          </div>
        </PaperCard>
      )}

      {/* 4. FULL-SCREEN PASSPORT STAMP SLAM OVERLAY */}
      <AnimatePresence>
        {showStampOverlay && (
          <PassportStampOverlay
            destination={destination}
            travellerName={travellerName}
            hatColor={hatColor}
            shirtColor={shirtColor}
            equippedHat={equippedHat}
            equippedOutfit={equippedOutfit}
            equippedCover={equippedCover}
            onClose={() => setShowStampOverlay(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

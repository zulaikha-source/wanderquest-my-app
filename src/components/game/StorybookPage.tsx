import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lock,
  RefreshCw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type { LandmarkId } from '../../data/travelData';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { audioEngine } from '../../utils/audio';
import { fetchStorybook, type StorybookDTO } from '../../utils/stretchApi';
import { KancilMascot, LandmarkIllustration } from '../art';
import { ChunkyButton, PaperCard, RibbonHeader } from '../ui';

interface StorybookPageProps {
  onGoToMap: () => void;
  onToast: (
    title: string,
    message: string,
    tone?: 'jungle' | 'teal' | 'gold' | 'sunset'
  ) => void;
}

function resolveChapterArtwork(name: string): LandmarkId {
  const lower = name.toLowerCase();
  if (lower.includes('george town') || lower.includes('penang')) {
    return 'penang-shophouses';
  }
  if (lower.includes('melaka')) {
    return 'a-famosa';
  }
  return 'petronas-towers';
}

const KerisCrestSVG: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="32"
      cy="32"
      r="28"
      fill="#fbf4e4"
      stroke="#1d2433"
      strokeWidth="3"
    />
    <path
      d="M44 12C40 17 44 21 38 26C32 31 36 35 29 40C24 43 20 46 17 50C21 48 26 45 31 41C38 36 35 31 41 26C47 21 44 16 48 11L44 12Z"
      fill="#e8a317"
      stroke="#1d2433"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M15 47L21 53M13 51L17 55"
      stroke="#0f7c8c"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

export const StorybookPage: React.FC<StorybookPageProps> = ({
  onGoToMap,
  onToast,
}) => {
  const reducedMotion = useReducedMotion();
  const [storybook, setStorybook] = useState<StorybookDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [turnDirection, setTurnDirection] = useState<1 | -1>(1);

  // Keep the latest toast callback in a ref: the storybook must load once per
  // visit, not every time the parent re-renders with a new function.
  const onToastRef = useRef(onToast);
  onToastRef.current = onToast;

  const loadStorybook = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStorybook();
      setStorybook(data);
      setActiveIndex((prev) =>
        data.chapters.length === 0
          ? 0
          : Math.min(prev, data.chapters.length - 1)
      );
      if (data.generationWarning) {
        onToastRef.current('Storybook Note', data.generationWarning, 'sunset');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to open The Lost Keris storybook.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStorybook();
  }, [loadStorybook]);

  const turnToChapter = useCallback(
    (nextIndex: number) => {
      if (!storybook) return;
      if (nextIndex < 0 || nextIndex >= storybook.chapters.length) return;
      if (nextIndex === activeIndex) return;
      setTurnDirection(nextIndex > activeIndex ? 1 : -1);
      setActiveIndex(nextIndex);
      audioEngine.playOpen();
    },
    [activeIndex, storybook]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!storybook || storybook.chapters.length <= 1) return;
      if (e.key === 'ArrowRight') {
        turnToChapter(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        turnToChapter(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, storybook, turnToChapter]);

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[28px] border border-[#1d2433]/15 paper-grain p-10 text-center space-y-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
          <div className="flex justify-center">
            <KancilMascot pose="thinking" size={88} />
          </div>
          <p className="font-display font-extrabold text-xl text-[#1d2433]">
            Opening &ldquo;The Lost Keris&rdquo; Storybook...
          </p>
          <p className="text-sm font-bold text-[#1d2433]/70">
            Kancil is turning to your latest chapter.
          </p>
        </div>
      </section>
    );
  }

  if (error || !storybook) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <PaperCard awningVariant="orange" awningLabel="Storybook Shelf">
          <div className="py-6 text-center space-y-4">
            <p className="font-bold text-[#e2552d]">
              {error ?? 'Storybook is currently unavailable.'}
            </p>
            <ChunkyButton
              variant="teal"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={() => void loadStorybook()}
            >
              Try Again
            </ChunkyButton>
          </div>
        </PaperCard>
      </section>
    );
  }

  const chapters = storybook.chapters;
  const activeChapter = chapters[activeIndex] ?? null;

  return (
    <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <RibbonHeader
          title="The Lost Keris"
          subtitle={`${storybook.storySubtitle} · ${storybook.unlockedCount} of ${storybook.totalChaptersPossible} Chapters Unlocked`}
          tone="gold"
        />
      </div>

      {/* Chapter Bookmark Ribbon Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {chapters.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => turnToChapter(idx)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-[#1d2433]/15 font-display font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              idx === activeIndex
                ? 'bg-[#2f8f4e] text-[#fbf4e4] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] -translate-y-0.5'
                : 'bg-[#fffdf7] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#f2e8cf]'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Ch.{ch.chapterNumber}: {ch.destinationName}
            </span>
          </button>
        ))}

        {storybook.lockedDestinations.map((locked) => (
          <div
            key={locked.destinationId}
            title={`Earn the ${locked.destinationName} passport stamp to unlock this chapter`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border-2 border-dashed border-[#1d2433]/35 bg-[#f2e8cf]/70 text-[#1d2433]/55 font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{locked.destinationName}</span>
          </div>
        ))}
      </div>

      {/* Hardcover Open Storybook Spread with 3D Page-Turn Animation */}
      {chapters.length === 0 ? (
        <div className="rounded-[34px] border border-[#1d2433]/15 bg-[#2f8f4e] p-4 sm:p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
          <div className="grid grid-cols-1 md:grid-cols-2 rounded-3xl border border-[#1d2433]/15 paper-grain overflow-hidden">
            <div className="p-8 flex flex-col items-center justify-center text-center border-b-2 md:border-b-0 md:border-r-2 border-[#1d2433]/20 space-y-4">
              <KerisCrestSVG size={84} />
              <div className="space-y-1">
                <p className="text-xs font-extrabold tracking-widest text-[#0f7c8c]">
                  PROLOGUE
                </p>
                <h2 className="font-display font-extrabold text-3xl text-[#1d2433]">
                  The Legend of the Lost Keris
                </h2>
              </div>
              <KancilMascot pose="waving" size={96} />
            </div>

            <div className="p-8 flex flex-col justify-center space-y-5">
              <p className="text-base font-semibold text-[#1d2433]/90 leading-relaxed">
                Welcome, <span className="font-extrabold">{storybook.travellerName}</span>!
                Long ago, a ceremonial golden keris vanished across the historic states of
                Malaysia, leaving behind riddles tucked inside heritage landmarks and bustling
                streets.
              </p>
              <p className="text-base font-semibold text-[#1d2433]/90 leading-relaxed">
                Complete every challenge in any destination to earn its official passport stamp.
                Each stamp unlocks a brand-new personalized chapter in this storybook!
              </p>
              <div>
                <ChunkyButton
                  variant="gold"
                  icon={<Compass className="w-4 h-4" />}
                  onClick={onGoToMap}
                >
                  Explore Map to Unlock Chapter 1
                </ChunkyButton>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{ perspective: '1600px' }}
          className="rounded-[34px] border border-[#1d2433]/15 bg-[#2f8f4e] p-4 sm:p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]"
        >
          <div className="relative rounded-3xl border border-[#1d2433]/15 paper-grain overflow-hidden min-h-[430px]">
            {/* Center Book Spine Shadow */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-[#1d2433]/10 via-[#1d2433]/20 to-[#1d2433]/10 z-10 pointer-events-none"
            />

            <AnimatePresence mode="wait" initial={false}>
              {activeChapter && (
                <motion.div
                  key={activeChapter.id}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0.25,
                          rotateY: turnDirection > 0 ? -38 : 38,
                          scale: 0.97,
                        }
                  }
                  animate={{
                    opacity: 1,
                    rotateY: 0,
                    scale: 1,
                  }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0.2,
                          rotateY: turnDirection > 0 ? 28 : -28,
                          scale: 0.97,
                        }
                  }
                  transition={{
                    duration: reducedMotion ? 0.12 : 0.42,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="grid grid-cols-1 lg:grid-cols-2"
                >
                  {/* Left Story Page: Artwork + Chapter Details */}
                  <div className="p-6 sm:p-8 border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-[#1d2433]/20 flex flex-col items-center justify-between text-center gap-5 bg-[#fffdf7]/55">
                    <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#0f7c8c]">
                      <span>Chapter {activeChapter.chapterNumber}</span>
                      <span>
                        {activeChapter.destinationName} · {activeChapter.destinationState}
                      </span>
                    </div>

                    <div className="relative flex flex-col items-center gap-4 py-2">
                      <div className="rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/25 p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
                        <LandmarkIllustration
                          id={resolveChapterArtwork(activeChapter.destinationName)}
                          size={128}
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <KerisCrestSVG size={46} />
                        <KancilMascot pose="cheering" size={64} />
                      </div>
                    </div>

                    <div className="text-xs font-bold text-[#1d2433]/65 space-y-1">
                      <p>
                        Unlocked on{' '}
                        {new Date(activeChapter.stampedAt).toLocaleDateString()}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[#2f8f4e] font-extrabold">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        Saved permanently to your adventure chronicle
                      </p>
                    </div>
                  </div>

                  {/* Right Story Page: Chapter Narrative */}
                  <div className="p-6 sm:p-9 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs font-extrabold tracking-widest text-[#e2552d]">
                          CHAPTER {activeChapter.chapterNumber} OF{' '}
                          {storybook.totalChaptersPossible}
                        </p>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1d2433] leading-tight">
                          {activeChapter.title}
                        </h2>
                      </div>

                      <div className="h-[2px] w-20 bg-[#e8a317] rounded-full" />

                      <p className="text-base sm:text-[17px] font-semibold text-[#1d2433]/90 leading-[1.78] whitespace-pre-line">
                        {activeChapter.body}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-[#1d2433]/15">
                      <span className="text-xs font-extrabold text-[#1d2433]/60 tabular-nums">
                        Page {activeIndex + 1} / {chapters.length} ·{' '}
                        {activeChapter.wordCount} words
                      </span>

                      <div className="flex items-center gap-2">
                        <ChunkyButton
                          size="sm"
                          variant="cream"
                          icon={<ChevronLeft className="w-4 h-4" />}
                          disabled={activeIndex === 0}
                          onClick={() => turnToChapter(activeIndex - 1)}
                        >
                          Previous
                        </ChunkyButton>
                        <ChunkyButton
                          size="sm"
                          variant="teal"
                          icon={<ChevronRight className="w-4 h-4" />}
                          disabled={activeIndex >= chapters.length - 1}
                          onClick={() => turnToChapter(activeIndex + 1)}
                        >
                          Next Page
                        </ChunkyButton>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Next Unlock Prompt */}
      {chapters.length > 0 && storybook.lockedDestinations.length > 0 && (
        <PaperCard awningVariant="teal" awningLabel="Next Clue Awaits">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-[#0f7c8c] shrink-0" aria-hidden="true" />
              <p className="text-sm font-bold text-[#1d2433]">
                Earn your passport stamp in{' '}
                <span className="font-extrabold text-[#0f7c8c]">
                  {storybook.lockedDestinations
                    .map((d) => d.destinationName)
                    .join(' or ')}
                </span>{' '}
                to unlock the next chapter of The Lost Keris!
              </p>
            </div>
            <ChunkyButton size="sm" variant="gold" onClick={onGoToMap}>
              Open Map
            </ChunkyButton>
          </div>
        </PaperCard>
      )}
    </section>
  );
};

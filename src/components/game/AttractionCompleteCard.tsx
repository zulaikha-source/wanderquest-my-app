import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { KancilMascot } from '../art';
import { ChunkyButton } from '../ui';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AttractionCompleteCardProps {
  open: boolean;
  attractionName: string;
  pointsEarned: number;
  encouragement: string;
  nextAttractionName?: string | null;
  onNextAttraction?: () => void;
  onBackToMap: () => void;
  onClose: () => void;
}

export const AttractionCompleteCard: React.FC<AttractionCompleteCardProps> = ({
  open,
  attractionName,
  pointsEarned,
  encouragement,
  nextAttractionName,
  onNextAttraction,
  onBackToMap,
  onClose,
}) => {
  const reducedMotion = useReducedMotion();
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="attraction-complete-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/65 backdrop-blur-[2px]"
    >
      <motion.div
        initial={reducedMotion ? undefined : { opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="relative w-full max-w-md rounded-[28px] border border-[#1d2433]/15 bg-[#fbf4e4] paper-grain p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] space-y-5 text-center"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close attraction complete card"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#fffdf7] hover:bg-[#e8a317]/30 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4 text-[#1d2433]" aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center gap-3 pt-1">
          <div className={reducedMotion ? '' : 'animate-wq-kancil-dance'}>
            <KancilMascot pose="cheering" size={88} />
          </div>
          <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] px-4 py-2 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] max-w-xs">
            <p className="text-xs sm:text-sm font-extrabold text-[#1d2433]">
              “{encouragement}”
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1d2433]/15 bg-[#2f8f4e] px-3 py-1 text-xs font-extrabold text-[#fbf4e4]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Stop Completed</span>
          </div>
          <h2
            id="attraction-complete-heading"
            className="font-display font-extrabold text-2xl sm:text-3xl text-[#1d2433] leading-tight"
          >
            {attractionName} complete!
          </h2>
          <p className="inline-flex items-center gap-1.5 font-display font-extrabold text-lg text-[#2f8f4e] tabular-nums">
            <Sparkles className="w-5 h-5 text-[#e8a317]" aria-hidden="true" />
            <span>+{pointsEarned} pts earned here</span>
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          {nextAttractionName && onNextAttraction ? (
            <ChunkyButton
              size="lg"
              variant="jungle"
              className="w-full"
              icon={<ArrowRight className="w-5 h-5" />}
              onClick={onNextAttraction}
            >
              Next: {nextAttractionName}
            </ChunkyButton>
          ) : (
            <ChunkyButton
              size="lg"
              variant="teal"
              className="w-full"
              icon={<ArrowRight className="w-5 h-5" />}
              onClick={onBackToMap}
            >
              Back to Map
            </ChunkyButton>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-extrabold text-[#0f7c8c] hover:text-[#1d2433] underline-offset-2 hover:underline cursor-pointer"
          >
            Stay on this attraction
          </button>
        </div>
      </motion.div>
    </div>
  );
};

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import type { EarnedBadgeDTO } from '../../utils/authApi';
import { BadgeMedal, ChunkyButton } from '../ui';
import { getBadgeAccentColor, getBadgeIconNode } from './BadgeIcon';
import { audioEngine } from '../../utils/audio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface BadgeUnlockModalProps {
  badges: EarnedBadgeDTO[];
  onClose: () => void;
}

export const BadgeUnlockModal: React.FC<BadgeUnlockModalProps> = ({
  badges,
  onClose,
}) => {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    audioEngine.playStamp();
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="badge-unlock-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/75 backdrop-blur-sm"
    >
      <motion.div
        initial={reducedMotion ? undefined : { opacity: 0, scale: 0.88, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-md rounded-[28px] border border-[#1d2433]/15 paper-grain p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] text-center space-y-5"
      >
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#1d2433]/15 bg-[#e8a317] px-3.5 py-1 font-display font-extrabold text-sm text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Badge unlocked!</span>
        </div>

        <h2
          id="badge-unlock-heading"
          className="font-display font-extrabold text-2xl text-[#1d2433]"
        >
          {badges.length > 1
            ? `${badges.length} New Explorer Badges!`
            : badges[0]?.name}
        </h2>

        <div className="flex flex-wrap items-start justify-center gap-6 py-2">
          {badges.map((b) => (
            <div key={b.id} className="max-w-[200px] flex flex-col items-center space-y-2">
              <BadgeMedal
                title={b.name}
                unlocked
                accentColor={getBadgeAccentColor(b.icon)}
                icon={getBadgeIconNode(b.icon, 'w-6 h-6')}
              />
              <p className="text-xs font-semibold text-[#1d2433]/80 leading-relaxed">
                {b.description}
              </p>
            </div>
          ))}
        </div>

        <ChunkyButton variant="jungle" className="w-full" onClick={onClose}>
          Awesome! Add to Passport
        </ChunkyButton>
      </motion.div>
    </div>
  );
};

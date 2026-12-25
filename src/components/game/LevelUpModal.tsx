import React, { useEffect } from 'react';
import { Award, Sparkles, X } from 'lucide-react';
import { KancilMascot } from '../art';
import { ChunkyButton } from '../ui';
import { audioEngine } from '../../utils/audio';
import { getLevelTitle } from '../../utils/levelProgress';

interface LevelUpModalProps {
  level: number;
  levelTitle?: string;
  xp: number;
  onClose: () => void;
}

const CONFETTI_PIECES = [
  { left: '10%', color: '#e8a317', delay: '0s' },
  { left: '24%', color: '#2f8f4e', delay: '0.12s' },
  { left: '38%', color: '#0f7c8c', delay: '0.06s' },
  { left: '52%', color: '#e2552d', delay: '0.18s' },
  { left: '66%', color: '#8fd3f4', delay: '0.1s' },
  { left: '80%', color: '#e8a317', delay: '0.16s' },
  { left: '92%', color: '#2f8f4e', delay: '0.08s' },
];

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  level,
  levelTitle,
  xp,
  onClose,
}) => {
  const resolvedTitle = levelTitle || getLevelTitle(level);

  useEffect(() => {
    audioEngine.playStamp();
  }, [level]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Level up! You are now Level ${level} ${resolvedTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1d2433]/65 backdrop-blur-xs p-4 overflow-hidden"
    >
      {/* Confetti */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((c, idx) => (
          <span
            key={idx}
            className="absolute top-0 w-3 h-5 rounded-sm border border-[#1d2433] animate-wq-confetti"
            style={{
              left: c.left,
              backgroundColor: c.color,
              animationDelay: c.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md rounded-[30px] border border-[#1d2433]/15 paper-grain p-6 sm:p-7 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] text-center space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close level up celebration"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] flex items-center justify-center hover:bg-[#f2e8cf] cursor-pointer"
        >
          <X className="w-4 h-4 text-[#1d2433]" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1d2433]/15 bg-[#e8a317] px-3.5 py-1 text-xs font-extrabold text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>LEVEL UP!</span>
        </div>

        <div className="flex justify-center">
          <KancilMascot pose="cheering" size={116} />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1d2433]/15 bg-[#2f8f4e] px-4 py-1.5 text-[#fbf4e4] font-display font-extrabold text-sm shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
            <Award className="w-4 h-4 text-[#e8a317]" aria-hidden="true" />
            <span>Level {level}</span>
          </div>
          <h2 className="font-display font-extrabold text-3xl text-[#1d2433]">
            {resolvedTitle}
          </h2>
          <p className="text-sm font-bold text-[#1d2433]/80">
            Syabas! You reached <span className="tabular-nums font-extrabold">{xp} XP</span> and unlocked a new Malaysian explorer rank!
          </p>
        </div>

        <div className="pt-2">
          <ChunkyButton variant="orange" size="md" onClick={onClose}>
            Keep Exploring!
          </ChunkyButton>
        </div>
      </div>
    </div>
  );
};

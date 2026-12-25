import React, { useState } from 'react';
import { X, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { LandmarkStop } from '../../data/travelData';
import { ChunkyButton, SpeechBubble, BadgeMedal } from '../ui';
import { KancilMascot, KancilReaction, LandmarkIllustration } from '../art';
import { audioEngine } from '../../utils/audio';

interface QuestModalProps {
  stop: LandmarkStop;
  alreadyCompleted: boolean;
  onClose: () => void;
  onCompleteStop: (stop: LandmarkStop) => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({
  stop,
  alreadyCompleted,
  onClose,
  onCompleteStop,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [reaction, setReaction] = useState<KancilReaction>('idle');
  const [isAnsweredCorrectly, setIsAnsweredCorrectly] = useState(false);
  const [finishedQuest, setFinishedQuest] = useState(false);

  const currentQuestion = stop.questions[questionIndex];

  const handleChoose = (idx: number) => {
    if (isAnsweredCorrectly) return;
    setSelectedChoice(idx);

    if (idx === currentQuestion.correctIndex) {
      setReaction('correct');
      setIsAnsweredCorrectly(true);
      audioEngine.playCorrect();
    } else {
      setReaction('wrong');
      audioEngine.playWrong();
    }
  };

  const handleNextStep = () => {
    audioEngine.playClick();
    if (questionIndex + 1 < stop.questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedChoice(null);
      setReaction('idle');
      setIsAnsweredCorrectly(false);
    } else {
      setFinishedQuest(true);
      if (!alreadyCompleted) {
        audioEngine.playStamp();
        onCompleteStop(stop);
      }
    }
  };

  const awningClass =
    stop.awningVariant === 'orange'
      ? 'awning-stripes-orange'
      : stop.awningVariant === 'jungle'
      ? 'awning-stripes-jungle'
      : 'awning-stripes-teal';

  const kancilSpeech = finishedQuest
    ? `Wonderful exploring! You earned the "${stop.badgeTitle}" stamp for ${stop.name}!`
    : reaction === 'correct'
    ? `Spot on! ${currentQuestion.funFact}`
    : reaction === 'wrong'
    ? `Hmm, not quite! Hint: ${currentQuestion.kancilHint}`
    : `Welcome to ${stop.name}! Can you answer question ${questionIndex + 1} of ${stop.questions.length}?`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/55 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ duration: 0.2 }}
        className="paper-grain w-full max-w-2xl rounded-3xl border border-[#1d2433]/15 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Striped Awning Top */}
        <div className="relative border-b border-[#1d2433]/10">
          <div className={`h-6 w-full ${awningClass}`} />
          <div className="bg-[#fbf4e4] px-5 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#8fd3f4]/30 border border-[#1d2433]/15 flex items-center justify-center shrink-0">
                <LandmarkIllustration id={stop.id} size={42} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#0f7c8c]">
                  Stop #{stop.order} · {stop.region}
                </p>
                <h2
                  id="quest-modal-title"
                  className="font-display font-extrabold text-xl sm:text-2xl text-[#1d2433] truncate"
                >
                  {stop.name}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onClose();
              }}
              aria-label="Close quest dialog"
              className="w-9 h-9 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Storybook blurb */}
          <p className="text-sm sm:text-base text-[#1d2433]/85 leading-relaxed bg-[#ffffff]/60 rounded-2xl border-2 border-[#1d2433]/15 p-3.5">
            {stop.story}
          </p>

          {/* Kancil Companion Reaction Row */}
          <div className="flex items-center gap-3 sm:gap-4">
            <KancilMascot
              pose={finishedQuest ? 'cheering' : 'waving'}
              reaction={reaction}
              size={96}
              className="shrink-0"
            />
            <SpeechBubble
              speaker={
                reaction === 'correct'
                  ? 'Sang Kancil cheers!'
                  : reaction === 'wrong'
                  ? 'Sang Kancil scratches his head...'
                  : 'Sang Kancil says:'
              }
              tailPosition="left"
              className="flex-1"
            >
              {kancilSpeech}
            </SpeechBubble>
          </div>

          {!finishedQuest ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#1d2433]/70">
                <span>
                  Question {questionIndex + 1} of {stop.questions.length}
                </span>
                <span className="tabular-nums">
                  Reward: +{stop.xpReward} XP · +{stop.coinReward} Coins
                </span>
              </div>

              <h3 className="font-display font-bold text-lg text-[#1d2433]">
                {currentQuestion.prompt}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.choices.map((choice, idx) => {
                  const isSelected = selectedChoice === idx;
                  const isCorrectChoice = idx === currentQuestion.correctIndex;
                  let btnStyle =
                    'bg-[#fbf4e4] text-[#1d2433] hover:bg-[#fff9ec]';

                  if (isSelected && isAnsweredCorrectly && isCorrectChoice) {
                    btnStyle = 'bg-[#2f8f4e] text-[#fbf4e4]';
                  } else if (isSelected && !isAnsweredCorrectly) {
                    btnStyle = 'bg-[#e2552d] text-[#fbf4e4]';
                  }

                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => handleChoose(idx)}
                      disabled={isAnsweredCorrectly}
                      className={`text-left px-4 py-3 rounded-2xl border border-[#1d2433]/15 font-bold text-sm shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-all cursor-pointer active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] disabled:cursor-default ${btnStyle}`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>

              {isAnsweredCorrectly && (
                <div className="flex justify-end pt-2">
                  <ChunkyButton
                    variant="jungle"
                    icon={<CheckCircle2 className="w-4 h-4" />}
                    onClick={handleNextStep}
                  >
                    {questionIndex + 1 < stop.questions.length
                      ? 'Next Question'
                      : alreadyCompleted
                      ? 'Finish Review'
                      : 'Claim Passport Stamp'}
                  </ChunkyButton>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/25 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <BadgeMedal
                  title={stop.badgeTitle}
                  subtitle={stop.region}
                  unlocked
                  icon={<LandmarkIllustration id={stop.id} size={34} />}
                />
                <div>
                  <div className="flex items-center gap-1.5 font-display font-extrabold text-lg text-[#2f8f4e]">
                    <Sparkles className="w-5 h-5" />
                    <span>
                      {alreadyCompleted ? 'Quest Replayed!' : 'Passport Stamp Unlocked!'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1d2433]/80 mt-0.5 tabular-nums">
                    {alreadyCompleted
                      ? 'You already collected this stamp on your trail.'
                      : `Earned +${stop.xpReward} XP and +${stop.coinReward} Coins!`}
                  </p>
                </div>
              </div>

              <ChunkyButton
                variant="gold"
                onClick={() => {
                  audioEngine.playClick();
                  onClose();
                }}
              >
                Back to Trail Map
              </ChunkyButton>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

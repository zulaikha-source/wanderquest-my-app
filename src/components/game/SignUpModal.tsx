import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { HAT_SWATCHES, SHIRT_SWATCHES } from '../../data/travelData';
import { ChunkyButton, SpeechBubble } from '../ui';
import { KancilMascot, PlayerAvatar } from '../art';
import { audioEngine } from '../../utils/audio';

interface SignUpModalProps {
  initialName: string;
  initialHatColor: string;
  initialShirtColor: string;
  onClose: () => void;
  onConfirmSignUp: (name: string, hatColor: string, shirtColor: string) => void;
}

export const SignUpModal: React.FC<SignUpModalProps> = ({
  initialName,
  initialHatColor,
  initialShirtColor,
  onClose,
  onConfirmSignUp,
}) => {
  const [name, setName] = useState(initialName || 'Aina');
  const [hatColor, setHatColor] = useState(initialHatColor);
  const [shirtColor, setShirtColor] = useState(initialShirtColor);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your traveller name so we can stamp your passport.');
      return;
    }
    audioEngine.playStamp();
    onConfirmSignUp(trimmed, hatColor, shirtColor);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/55 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ duration: 0.2 }}
        className="paper-grain w-full max-w-lg rounded-3xl border border-[#1d2433]/15 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden"
      >
        <div className="border-b border-[#1d2433]/10">
          <div className="h-5 w-full awning-stripes-jungle" />
          <div className="bg-[#fbf4e4] px-5 py-3 flex items-center justify-between gap-3">
            <h2 id="signup-modal-title" className="font-display font-extrabold text-xl text-[#1d2433]">
              Claim Your Traveller Passport
            </h2>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onClose();
              }}
              aria-label="Close sign up dialog"
              className="w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3">
            <KancilMascot pose="waving" size={82} className="shrink-0" />
            <SpeechBubble speaker="Sang Kancil" tailPosition="left" className="flex-1">
              Pick your explorer name and outfit colours—we&apos;ll save your stamps right away!
            </SpeechBubble>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/30 p-3 shrink-0">
              <PlayerAvatar hatColor={hatColor} shirtColor={shirtColor} size={100} />
            </div>

            <div className="flex-1 w-full space-y-3">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Traveller Name
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your name"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 font-display font-bold text-base text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                />
              </label>

              {error && (
                <p className="text-xs font-bold text-[#e2552d]">{error}</p>
              )}

              <div>
                <span className="text-xs font-extrabold text-[#1d2433]/80 block mb-1.5">
                  Hat Colour
                </span>
                <div className="flex gap-2">
                  {HAT_SWATCHES.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      aria-label={`Hat ${s.label}`}
                      onClick={() => {
                        audioEngine.playClick();
                        setHatColor(s.hex);
                      }}
                      style={{ backgroundColor: s.hex }}
                      className={`w-7 h-7 rounded-full border border-[#1d2433]/15 cursor-pointer ${
                        hatColor === s.hex ? 'ring-2 ring-[#0f7c8c] scale-110' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-extrabold text-[#1d2433]/80 block mb-1.5">
                  Shirt Colour
                </span>
                <div className="flex gap-2">
                  {SHIRT_SWATCHES.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      aria-label={`Shirt ${s.label}`}
                      onClick={() => {
                        audioEngine.playClick();
                        setShirtColor(s.hex);
                      }}
                      style={{ backgroundColor: s.hex }}
                      className={`w-7 h-7 rounded-full border border-[#1d2433]/15 cursor-pointer ${
                        shirtColor === s.hex ? 'ring-2 ring-[#e2552d] scale-110' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <ChunkyButton
              variant="cream"
              onClick={onClose}
            >
              Cancel
            </ChunkyButton>
            <ChunkyButton
              type="submit"
              variant="orange"
              icon={<Sparkles className="w-4 h-4" />}
            >
              Begin Journey
            </ChunkyButton>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

import React, { useState } from 'react';
import { Download, Image as ImageIcon, Loader2, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../../utils/audio';
import { downloadPostcardPng } from '../../utils/postcardDownload';
import {
  generateDestinationPostcard,
  type PostcardDTO,
} from '../../utils/stretchApi';
import { KancilMascot } from '../art';
import { ChunkyButton } from '../ui';

interface PostcardStudioModalProps {
  destinationId: number;
  destinationName: string;
  destinationState: string;
  initialRemainingToday?: number | null;
  onPostcardCreated?: (postcard: PostcardDTO, remainingToday: number) => void;
  onClose: () => void;
  onToast: (
    title: string,
    message: string,
    tone?: 'jungle' | 'teal' | 'gold' | 'sunset'
  ) => void;
}

export const PostcardStudioModal: React.FC<PostcardStudioModalProps> = ({
  destinationId,
  destinationName,
  destinationState,
  initialRemainingToday = null,
  onPostcardCreated,
  onClose,
  onToast,
}) => {
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [postcard, setPostcard] = useState<PostcardDTO | null>(null);
  const [remainingToday, setRemainingToday] = useState<number | null>(
    initialRemainingToday
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (generating) return;
    setGenerating(true);
    setErrorMsg(null);
    audioEngine.playClick();

    try {
      const res = await generateDestinationPostcard(destinationId);
      setPostcard(res.postcard);
      setRemainingToday(res.remainingToday);
      audioEngine.playStamp();
      onPostcardCreated?.(res.postcard, res.remainingToday);
      onToast(
        'AI Postcard Ready!',
        `Created your illustrated postcard for ${destinationName}. ${res.remainingToday} left today.`,
        'gold'
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to create postcard right now.';
      setErrorMsg(msg);
      onToast('Postcard Studio', msg, 'sunset');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!postcard || downloading) return;
    setDownloading(true);
    try {
      await downloadPostcardPng(postcard);
      audioEngine.playCorrect();
      onToast('Postcard Downloaded', 'Saved your framed Malaysian postcard PNG.', 'jungle');
    } catch (err) {
      onToast(
        'Download Failed',
        err instanceof Error ? err.message : 'Could not export postcard image.',
        'sunset'
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="postcard-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1d2433]/80 backdrop-blur-md"
    >
      <div className="relative w-full max-w-2xl rounded-[30px] border border-[#1d2433]/15 bg-[#fbf4e4] p-6 sm:p-7 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-extrabold tracking-widest text-[#0f7c8c]">
              AI SOUVENIR POSTCARD STUDIO
            </p>
            <h2
              id="postcard-studio-title"
              className="font-display font-extrabold text-2xl text-[#1d2433]"
            >
              {destinationName}, {destinationState}
            </h2>
            <p className="text-xs font-bold text-[#1d2433]/70 tabular-nums">
              {remainingToday !== null
                ? `Daily allowance: ${remainingToday} of 3 postcards remaining today`
                : 'Up to 3 illustrated AI postcards per day'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close postcard studio"
            className="w-10 h-10 rounded-xl border border-[#1d2433]/15 bg-[#fffdf7] flex items-center justify-center hover:bg-[#f2e8cf] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!postcard ? (
          <div className="rounded-3xl border-[2.5px] border-dashed border-[#1d2433]/35 bg-[#fffdf7] p-6 text-center space-y-4">
            <div className="flex justify-center">
              <KancilMascot pose={generating ? 'thinking' : 'cheering'} size={84} />
            </div>
            <p className="text-sm font-bold text-[#1d2433]/85 max-w-md mx-auto leading-relaxed">
              Let Kancil paint a colourful storybook illustration of{' '}
              <span className="font-extrabold">{destinationName}</span> paired with a
              custom travel caption you can download and keep!
            </p>

            {errorMsg && (
              <div className="rounded-2xl border-2 border-[#e2552d] bg-[#e2552d]/10 px-4 py-3 text-xs font-extrabold text-[#b53714] text-left">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <ChunkyButton
                variant="gold"
                disabled={generating || remainingToday === 0}
                icon={
                  generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )
                }
                onClick={() => void handleGenerate()}
              >
                {generating
                  ? 'Painting your postcard...'
                  : remainingToday === 0
                    ? 'Daily Limit Reached (3/3)'
                    : 'Paint Illustrated Postcard'}
              </ChunkyButton>
              <ChunkyButton variant="cream" onClick={onClose}>
                Close
              </ChunkyButton>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-3xl border border-[#1d2433]/15 bg-[#fffdf7] p-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] space-y-3">
              <div className="relative aspect-[4/3] w-full rounded-2xl border border-[#1d2433]/15 overflow-hidden bg-[#f2e8cf]">
                <img
                  src={postcard.imageDataUrl}
                  alt={`Illustrated postcard of ${postcard.destinationName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1 px-1">
                <p className="text-xs font-extrabold text-[#0f7c8c]">
                  {postcard.destinationName} · {postcard.destinationState}
                </p>
                <p className="font-display font-bold text-lg text-[#1d2433] leading-snug">
                  &ldquo;{postcard.caption}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <ChunkyButton
                variant="cream"
                disabled={generating || remainingToday === 0}
                icon={
                  generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ImageIcon className="w-4 h-4" />
                  )
                }
                onClick={() => void handleGenerate()}
              >
                {generating
                  ? 'Painting...'
                  : remainingToday === 0
                    ? '3/3 Used Today'
                    : 'Create Another'}
              </ChunkyButton>

              <div className="flex items-center gap-2">
                <ChunkyButton
                  variant="jungle"
                  disabled={downloading}
                  icon={
                    downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )
                  }
                  onClick={() => void handleDownload()}
                >
                  {downloading ? 'Preparing PNG...' : 'Download Postcard'}
                </ChunkyButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

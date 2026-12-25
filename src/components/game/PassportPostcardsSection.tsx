import React, { useEffect, useState } from 'react';
import { Download, Image as ImageIcon, Loader2, Sparkles } from 'lucide-react';
import { audioEngine } from '../../utils/audio';
import type { PassportStampSlotDTO } from '../../utils/authApi';
import { downloadPostcardPng } from '../../utils/postcardDownload';
import {
  fetchPostcardGallery,
  type PostcardDTO,
  type PostcardGalleryDTO,
} from '../../utils/stretchApi';
import { ChunkyButton, PaperCard } from '../ui';
import { PostcardStudioModal } from './PostcardStudioModal';

interface PassportPostcardsSectionProps {
  stamps: PassportStampSlotDTO[];
  onToast: (
    title: string,
    message: string,
    tone?: 'jungle' | 'teal' | 'gold' | 'sunset'
  ) => void;
}

export const PassportPostcardsSection: React.FC<PassportPostcardsSectionProps> = ({
  stamps,
  onToast,
}) => {
  const [gallery, setGallery] = useState<PostcardGalleryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [studioDest, setStudioDest] = useState<PassportStampSlotDTO | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchPostcardGallery()
      .then((data) => {
        if (active) setGallery(data);
      })
      .catch(() => {
        if (active) setGallery(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stampedDestinations = stamps.filter((s) => s.stamped);

  const handleDownload = async (postcard: PostcardDTO) => {
    if (downloadingId !== null) return;
    setDownloadingId(postcard.id);
    try {
      await downloadPostcardPng(postcard);
      audioEngine.playCorrect();
      onToast('Postcard Downloaded', 'Saved your framed Malaysian postcard PNG.', 'jungle');
    } catch (err) {
      onToast(
        'Download Failed',
        err instanceof Error ? err.message : 'Unable to export postcard.',
        'sunset'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <PaperCard awningVariant="teal" awningLabel="Souvenir Postcards">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display font-extrabold text-2xl text-[#1d2433] flex items-center gap-2">
              <ImageIcon className="w-6 h-6 text-[#0f7c8c]" aria-hidden="true" />
              AI Travel Postcards
            </h3>
            <p className="text-sm font-semibold text-[#1d2433]/75">
              Turn any stamped destination into a downloadable illustrated postcard.
            </p>
          </div>
          {gallery && (
            <span className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
              {gallery.remainingToday} / {gallery.dailyLimit} left today
            </span>
          )}
        </div>

        {/* Create triggers for stamped destinations */}
        {stampedDestinations.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2.5">
            {stampedDestinations.map((dest) => (
              <ChunkyButton
                key={dest.destinationId}
                size="sm"
                variant="gold"
                icon={<Sparkles className="w-3.5 h-3.5" />}
                onClick={() => {
                  audioEngine.playClick();
                  setStudioDest(dest);
                }}
              >
                Create {dest.name} Postcard
              </ChunkyButton>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-[#1d2433]/25 bg-[#fffdf7] px-4 py-4 text-sm font-bold text-[#1d2433]/70">
            Earn your first destination passport stamp on the Map to unlock AI Postcards!
          </div>
        )}

        {/* Saved Postcard Gallery */}
        {loading ? (
          <div className="flex items-center gap-2 text-xs font-bold text-[#1d2433]/70 py-2">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Loading your postcard album...</span>
          </div>
        ) : gallery && gallery.postcards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gallery.postcards.map((card) => (
              <div
                key={card.id}
                className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-3.5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="aspect-[4/3] w-full rounded-xl border border-[#1d2433]/15 overflow-hidden bg-[#f2e8cf]">
                    <img
                      src={card.imageDataUrl}
                      alt={`AI postcard for ${card.destinationName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-extrabold text-[#0f7c8c]">
                      {card.destinationName} · {card.destinationState}
                    </p>
                    <p className="text-xs font-bold text-[#1d2433] leading-snug">
                      &ldquo;{card.caption}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1d2433]/10">
                  <span className="text-[11px] font-bold text-[#1d2433]/60">
                    {new Date(card.createdAt).toLocaleDateString()}
                  </span>
                  <ChunkyButton
                    size="sm"
                    variant="teal"
                    disabled={downloadingId === card.id}
                    icon={
                      downloadingId === card.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )
                    }
                    onClick={() => void handleDownload(card)}
                  >
                    Download
                  </ChunkyButton>
                </div>
              </div>
            ))}
          </div>
        ) : (
          stampedDestinations.length > 0 && (
            <p className="text-xs font-bold text-[#1d2433]/65">
              You haven&apos;t created any postcards yet — click a destination above to paint one!
            </p>
          )
        )}
      </div>

      {studioDest && (
        <PostcardStudioModal
          destinationId={studioDest.destinationId}
          destinationName={studioDest.name}
          destinationState={studioDest.state}
          initialRemainingToday={gallery?.remainingToday ?? null}
          onPostcardCreated={(newCard, remaining) => {
            setGallery((prev) =>
              prev
                ? {
                    ...prev,
                    usedToday: prev.dailyLimit - remaining,
                    remainingToday: remaining,
                    postcards: [newCard, ...prev.postcards],
                  }
                : {
                    dailyLimit: 3,
                    usedToday: 3 - remaining,
                    remainingToday: remaining,
                    dateKey: newCard.createdDateKey,
                    postcards: [newCard],
                  }
            );
          }}
          onClose={() => setStudioDest(null)}
          onToast={onToast}
        />
      )}
    </PaperCard>
  );
};

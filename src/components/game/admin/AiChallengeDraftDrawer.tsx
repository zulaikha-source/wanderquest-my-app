import React, { useState } from 'react';
import { Check, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import {
  createAdminChallengeApi,
  type AdminAttractionDTO,
  type AdminDraftChallengeDTO,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { KancilMascot } from '../../art';
import { ChallengeOptionsEditor } from './ChallengeOptionsEditor';

interface AiChallengeDraftDrawerProps {
  attraction: AdminAttractionDTO;
  drafts: AdminDraftChallengeDTO[];
  loading: boolean;
  error: string | null;
  onRegenerate: () => void;
  onUpdateDraft: (tempId: string, updated: AdminDraftChallengeDTO) => void;
  onRemoveDraft: (tempId: string) => void;
  onApproved: () => Promise<void>;
  onClose: () => void;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

export const AiChallengeDraftDrawer: React.FC<AiChallengeDraftDrawerProps> = ({
  attraction,
  drafts,
  loading,
  error,
  onRegenerate,
  onUpdateDraft,
  onRemoveDraft,
  onApproved,
  onClose,
  onToast,
}) => {
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});

  const handleApprove = async (draft: AdminDraftChallengeDTO) => {
    if (approvingId) return;
    setDraftErrors((prev) => ({ ...prev, [draft.tempId]: '' }));

    if (draft.question.trim().length < 5) {
      setDraftErrors((prev) => ({
        ...prev,
        [draft.tempId]: 'Question must be at least 5 characters.',
      }));
      return;
    }
    if (draft.options.length < 2 || draft.options.length > 6) {
      setDraftErrors((prev) => ({
        ...prev,
        [draft.tempId]: 'Please provide between 2 and 6 options.',
      }));
      return;
    }
    if (draft.options.some((o) => !o.optionText.trim())) {
      setDraftErrors((prev) => ({
        ...prev,
        [draft.tempId]: 'Every answer option must have text.',
      }));
      return;
    }
    if (draft.options.filter((o) => o.isCorrect).length !== 1) {
      setDraftErrors((prev) => ({
        ...prev,
        [draft.tempId]: 'Exactly one option must be marked as correct.',
      }));
      return;
    }

    setApprovingId(draft.tempId);
    try {
      await createAdminChallengeApi({
        attractionId: attraction.id,
        type: draft.type,
        question: draft.question.trim(),
        points: Number(draft.points),
        difficulty: draft.difficulty,
        explanation: draft.explanation.trim() || null,
        options: draft.options.map((o) => ({
          optionText: o.optionText.trim(),
          isCorrect: o.isCorrect,
        })),
      });
      onRemoveDraft(draft.tempId);
      await onApproved();
      onToast(
        'Challenge Approved',
        `Published to "${attraction.name}" for all explorers!`,
        'jungle'
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to publish drafted challenge.';
      setDraftErrors((prev) => ({ ...prev, [draft.tempId]: msg }));
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <PaperCard
      awningVariant="teal"
      awningLabel={`AI Content Assistant · ${attraction.name} (${attraction.destinationName})`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <KancilMascot pose={loading ? 'thinking' : 'pointing'} size={62} />
            <div>
              <h3 className="font-display font-extrabold text-xl text-[#1d2433] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0f7c8c]" aria-hidden="true" />
                <span>Review AI-Drafted Challenges</span>
              </h3>
              <p className="text-xs font-bold text-[#1d2433]/75">
                Drafts stay private in this review queue—nothing AI-generated is published until you edit and click Approve.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ChunkyButton
              size="sm"
              variant="gold"
              disabled={loading}
              onClick={onRegenerate}
              icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            >
              {loading ? 'Drafting...' : 'Draft 5 Fresh'}
            </ChunkyButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI challenge assistant"
              className="w-9 h-9 rounded-xl border-2 border-[#1d2433] bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl border-2 border-[#1d2433]/20 bg-white/80 p-6 text-center space-y-2">
            <p className="font-display font-extrabold text-base text-[#0f7c8c]">
              Kancil is drafting 5 Malaysian heritage questions for {attraction.name}...
            </p>
            <p className="text-xs font-semibold text-[#1d2433]/70">
              Validating options, explanations, and difficulty levels on the server.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-[#e2552d] bg-[#e2552d]/10 px-4 py-3 text-sm font-extrabold text-[#b23a18]"
          >
            {error}
          </div>
        )}

        {!loading && !error && drafts.length === 0 && (
          <div className="rounded-2xl border-2 border-[#2f8f4e]/35 bg-[#2f8f4e]/8 p-5 text-center space-y-2">
            <p className="font-display font-extrabold text-base text-[#1d2433]">
              All drafts reviewed!
            </p>
            <p className="text-xs font-semibold text-[#1d2433]/75">
              Click &ldquo;Draft 5 Fresh&rdquo; to generate another batch or close the assistant.
            </p>
          </div>
        )}

        {!loading && drafts.length > 0 && (
          <div className="space-y-4">
            {drafts.map((draft, index) => (
              <div
                key={draft.tempId}
                className="rounded-2xl border-[2.5px] border-[#1d2433] bg-[#fffdf7] p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-sm text-[#0f7c8c]">
                    Draft {index + 1} of {drafts.length} · Unpublished Preview
                  </span>
                  <div className="flex items-center gap-2">
                    <ChunkyButton
                      size="sm"
                      variant="cream"
                      disabled={approvingId === draft.tempId}
                      onClick={() => onRemoveDraft(draft.tempId)}
                      icon={<Trash2 className="w-3.5 h-3.5 text-[#e2552d]" />}
                    >
                      Discard
                    </ChunkyButton>
                    <ChunkyButton
                      size="sm"
                      variant="jungle"
                      disabled={approvingId === draft.tempId}
                      onClick={() => void handleApprove(draft)}
                      icon={<Check className="w-4 h-4" />}
                    >
                      {approvingId === draft.tempId ? 'Publishing...' : 'Approve & Publish'}
                    </ChunkyButton>
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-extrabold text-[#1d2433]/80">Question</span>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={draft.question}
                    onChange={(e) =>
                      onUpdateDraft(draft.tempId, { ...draft, question: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border-2 border-[#1d2433]/40 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block">
                    <span className="text-xs font-extrabold text-[#1d2433]/80">Type</span>
                    <input
                      type="text"
                      maxLength={30}
                      value={draft.type}
                      onChange={(e) =>
                        onUpdateDraft(draft.tempId, { ...draft, type: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border-2 border-[#1d2433]/40 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-extrabold text-[#1d2433]/80">Difficulty</span>
                    <select
                      value={draft.difficulty}
                      onChange={(e) =>
                        onUpdateDraft(draft.tempId, {
                          ...draft,
                          difficulty: e.target.value as 'easy' | 'medium' | 'hard',
                        })
                      }
                      className="mt-1 w-full rounded-xl border-2 border-[#1d2433]/40 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-extrabold text-[#1d2433]/80">Points</span>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={draft.points}
                      onChange={(e) =>
                        onUpdateDraft(draft.tempId, {
                          ...draft,
                          points: Number.parseInt(e.target.value || '25', 10) || 25,
                        })
                      }
                      className="mt-1 w-full rounded-xl border-2 border-[#1d2433]/40 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433] tabular-nums"
                    />
                  </label>
                </div>

                <ChallengeOptionsEditor
                  options={draft.options}
                  radioGroupName={`ai-draft-${draft.tempId}`}
                  onChange={(nextOptions) =>
                    onUpdateDraft(draft.tempId, { ...draft, options: nextOptions })
                  }
                />

                <label className="block">
                  <span className="text-xs font-extrabold text-[#1d2433]/80">
                    Explanation (shown after answer)
                  </span>
                  <input
                    type="text"
                    maxLength={600}
                    value={draft.explanation}
                    onChange={(e) =>
                      onUpdateDraft(draft.tempId, { ...draft, explanation: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border-2 border-[#1d2433]/40 bg-white px-3 py-1.5 text-sm font-semibold text-[#1d2433]"
                  />
                </label>

                {draftErrors[draft.tempId] && (
                  <p role="alert" className="text-xs font-extrabold text-[#e2552d]">
                    {draftErrors[draft.tempId]}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PaperCard>
  );
};

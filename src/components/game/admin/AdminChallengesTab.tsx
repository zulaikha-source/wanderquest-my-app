import React, { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import {
  createAdminChallengeApi,
  deleteAdminChallengeApi,
  updateAdminChallengeApi,
  type AdminAttractionDTO,
  type AdminChallengeDTO,
  type AdminChallengeOptionInput,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { AdminDeleteModal } from './AdminDeleteModal';
import { ChallengeOptionsEditor } from './ChallengeOptionsEditor';

interface AdminChallengesTabProps {
  challenges: AdminChallengeDTO[];
  attractions: AdminAttractionDTO[];
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

interface ChallengeFormState {
  attractionId: string;
  type: string;
  question: string;
  points: string;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
  imageUrl: string;
  options: AdminChallengeOptionInput[];
}

const DEFAULT_OPTIONS = (): AdminChallengeOptionInput[] => [
  { optionText: '', isCorrect: true },
  { optionText: '', isCorrect: false },
  { optionText: '', isCorrect: false },
  { optionText: '', isCorrect: false },
];

export const AdminChallengesTab: React.FC<AdminChallengesTabProps> = ({
  challenges,
  attractions,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [attrFilter, setAttrFilter] = useState<string>('all');
  const [diffFilter, setDiffFilter] = useState<string>('all');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ChallengeFormState>({
    attractionId: attractions[0] ? String(attractions[0].id) : '',
    type: 'trivia',
    question: '',
    points: '25',
    difficulty: 'medium',
    explanation: '',
    imageUrl: '',
    options: DEFAULT_OPTIONS(),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminChallengeDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return challenges.filter((ch) => {
      const attrOk = attrFilter === 'all' || String(ch.attractionId) === attrFilter;
      const diffOk = diffFilter === 'all' || ch.difficulty === diffFilter;
      const qOk =
        !q ||
        ch.question.toLowerCase().includes(q) ||
        ch.attractionName.toLowerCase().includes(q) ||
        ch.destinationName.toLowerCase().includes(q);
      return attrOk && diffOk && qOk;
    });
  }, [attrFilter, challenges, diffFilter, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      attractionId: attractions[0] ? String(attractions[0].id) : '',
      type: 'trivia',
      question: '',
      points: '25',
      difficulty: 'medium',
      explanation: '',
      imageUrl: '',
      options: DEFAULT_OPTIONS(),
    });
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (ch: AdminChallengeDTO) => {
    setEditingId(ch.id);
    setForm({
      attractionId: String(ch.attractionId),
      type: ch.type,
      question: ch.question,
      points: String(ch.points),
      difficulty:
        ch.difficulty === 'easy' || ch.difficulty === 'hard'
          ? ch.difficulty
          : 'medium',
      explanation: ch.explanation ?? '',
      imageUrl: ch.imageUrl ?? '',
      options:
        ch.options.length >= 2
          ? ch.options.map((o) => ({
              id: o.id,
              optionText: o.optionText,
              isCorrect: o.isCorrect,
            }))
          : DEFAULT_OPTIONS(),
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const attractionId = Number.parseInt(form.attractionId, 10);
    const points = Number.parseInt(form.points, 10);
    if (!Number.isInteger(attractionId) || attractionId <= 0) {
      setFormError('Please select an attraction.');
      return;
    }
    if (form.question.trim().length < 5) {
      setFormError('Question must be at least 5 characters.');
      return;
    }
    if (form.type.trim().length < 2) {
      setFormError('Challenge type must be at least 2 characters.');
      return;
    }
    if (!Number.isInteger(points) || points < 5 || points > 500) {
      setFormError('Points must be a whole number between 5 and 500.');
      return;
    }
    if (form.options.length < 2 || form.options.length > 6) {
      setFormError('Challenges must have between 2 and 6 answer options.');
      return;
    }
    if (form.options.some((o) => !o.optionText.trim())) {
      setFormError('Every answer option must have non-empty text.');
      return;
    }
    if (form.options.filter((o) => o.isCorrect).length !== 1) {
      setFormError('Exactly one answer option must be marked as correct.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        attractionId,
        type: form.type.trim().toLowerCase(),
        question: form.question.trim(),
        points,
        difficulty: form.difficulty,
        explanation: form.explanation.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        options: form.options.map((o) => ({
          ...(o.id ? { id: o.id } : {}),
          optionText: o.optionText.trim(),
          isCorrect: o.isCorrect,
        })),
      };

      if (editingId !== null) {
        await updateAdminChallengeApi(editingId, payload);
        onToast('Challenge Updated', 'Challenge and answer options saved.', 'jungle');
      } else {
        await createAdminChallengeApi(payload);
        onToast('Challenge Created', 'New challenge added to attraction!', 'jungle');
      }
      setShowForm(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save challenge.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminChallengeApi(deleteTarget.id);
      setDeleteTarget(null);
      await onRefresh();
      onToast('Challenge Deleted', 'Challenge and its linked options were removed.', 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete challenge.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PaperCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-[#1d2433]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search challenge questions..."
                aria-label="Search challenges"
                className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
              />
            </div>

            <select
              value={attrFilter}
              onChange={(e) => setAttrFilter(e.target.value)}
              aria-label="Filter by attraction"
              className="rounded-xl border border-[#1d2433]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
            >
              <option value="all">All Attractions</option>
              {attractions.map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.name}
                </option>
              ))}
            </select>

            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-xl border border-[#1d2433]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            disabled={attractions.length === 0}
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            Add Challenge
          </ChunkyButton>
        </div>
      </PaperCard>

      {showForm && (
        <PaperCard
          awningVariant="jungle"
          awningLabel={editingId ? 'Edit Challenge' : 'Create Challenge'}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                {editingId ? 'Update Challenge & Options' : 'New Multiple-Choice Challenge'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close challenge form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <label className="block md:col-span-2">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Attraction</span>
                <select
                  value={form.attractionId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, attractionId: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  {attractions.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.name} ({a.destinationName})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Type</span>
                <select
                  value={['trivia', 'food', 'heritage', 'culture', 'nature', 'landmark'].includes(form.type) ? form.type : 'trivia'}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  <option value="trivia">Trivia</option>
                  <option value="heritage">Heritage</option>
                  <option value="culture">Culture</option>
                  <option value="food">Food</option>
                  <option value="nature">Nature</option>
                  <option value="landmark">Landmark</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-xs font-extrabold text-[#1d2433]/80">Difficulty</span>
                  <select
                    value={form.difficulty}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        difficulty: e.target.value as 'easy' | 'medium' | 'hard',
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-2.5 py-2 text-sm font-bold text-[#1d2433]"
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
                    value={form.points}
                    onChange={(e) => setForm((f) => ({ ...f, points: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-2.5 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                  />
                </label>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">Question</span>
              <textarea
                rows={2}
                maxLength={500}
                value={form.question}
                onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
                placeholder="Write a clear question about this Malaysian attraction..."
                className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
              />
            </label>

            <ChallengeOptionsEditor
              options={form.options}
              radioGroupName="challenge-editor-correct"
              onChange={(nextOptions) =>
                setForm((f) => ({ ...f, options: nextOptions }))
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Explanation (Optional, shown after answering)
                </span>
                <input
                  type="text"
                  maxLength={600}
                  value={form.explanation}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, explanation: e.target.value }))
                  }
                  placeholder="Short educational fact..."
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Image URL (Optional)
                </span>
                <input
                  type="text"
                  maxLength={500}
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://... or /images/..."
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
                />
              </label>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-extrabold text-[#e2552d]">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <ChunkyButton variant="cream" size="sm" onClick={() => setShowForm(false)}>
                Cancel
              </ChunkyButton>
              <ChunkyButton
                type="submit"
                variant="jungle"
                size="sm"
                disabled={saving}
                icon={<Check className="w-4 h-4" />}
              >
                {saving ? 'Saving...' : editingId ? 'Save Challenge' : 'Create Challenge'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="font-display font-bold text-lg text-[#1d2433]">
              No challenges match your filter
            </p>
            {attractions.length > 0 && (
              <ChunkyButton size="sm" variant="orange" onClick={openCreate}>
                Add Challenge
              </ChunkyButton>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Question</th>
                  <th className="py-2.5 px-3">Attraction</th>
                  <th className="py-2.5 px-3">Meta</th>
                  <th className="py-2.5 px-3 text-right">Points</th>
                  <th className="py-2.5 px-3 text-right">Accuracy</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((ch) => {
                  const accuracy =
                    ch.attemptCount > 0
                      ? `${Math.round((ch.correctCount / ch.attemptCount) * 100)}% (${ch.correctCount}/${ch.attemptCount})`
                      : '—';
                  return (
                    <tr key={ch.id} className="hover:bg-[#fff9ec]/60">
                      <td className="py-3 px-3">
                        <p className="font-bold text-[#1d2433] line-clamp-2 max-w-[340px]">
                          {ch.question}
                        </p>
                        <p className="text-xs text-[#1d2433]/65 mt-0.5 tabular-nums">
                          {ch.options.length} options
                          {ch.isAiGenerated ? ' · Player Bonus AI' : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-xs font-bold text-[#0f7c8c]">
                        <p>{ch.attractionName}</p>
                        <p className="text-[#1d2433]/60 font-semibold">{ch.destinationName}</p>
                      </td>
                      <td className="py-3 px-3 text-xs font-extrabold capitalize whitespace-nowrap text-[#1d2433]/80">
                        {ch.type} · {ch.difficulty}
                      </td>
                      <td className="py-3 px-3 text-right font-display font-extrabold tabular-nums">
                        {ch.points}
                      </td>
                      <td className="py-3 px-3 text-right text-xs font-bold tabular-nums whitespace-nowrap">
                        {accuracy}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Edit challenge"
                            aria-label={`Edit challenge ${ch.id}`}
                            onClick={() => openEdit(ch)}
                            className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete challenge"
                            aria-label={`Delete challenge ${ch.id}`}
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(ch);
                            }}
                            className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e2552d]/20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-[#e2552d]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </PaperCard>

      {deleteTarget && (
        <AdminDeleteModal
          title="Delete Challenge?"
          targetName={deleteTarget.question}
          cascadeNotice={`Deleting this challenge will permanently remove all ${deleteTarget.options.length} answer option(s) and ${deleteTarget.attemptCount} player attempt record(s) linked to it.`}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

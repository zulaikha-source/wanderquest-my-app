import React, { useMemo, useState } from 'react';
import { Award, Check, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import {
  createAdminBadgeApi,
  deleteAdminBadgeApi,
  updateAdminBadgeApi,
  type AdminBadgeDTO,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { getBadgeAccentColor, getBadgeIconNode } from '../BadgeIcon';
import { AdminDeleteModal } from './AdminDeleteModal';

interface AdminBadgesTabProps {
  badges: AdminBadgeDTO[];
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

const BADGE_ICON_OPTIONS = [
  { key: 'compass', label: 'Compass' },
  { key: 'sparkles', label: 'Sparkles' },
  { key: 'flame', label: 'Flame' },
  { key: 'award', label: 'Award' },
  { key: 'stamp', label: 'Stamp' },
  { key: 'trophy', label: 'Trophy' },
  { key: 'eye', label: 'Eagle Eye' },
] as const;

const RULE_TYPE_LABELS: Record<string, string> = {
  points: 'Total Points ≥',
  stamps: 'Passport Stamps ≥',
  correct_answers: 'Unique Correct Answers ≥',
  hunts_completed: 'Hidden-Object Hunts ≥',
};

type BadgeRuleType = 'points' | 'stamps' | 'correct_answers' | 'hunts_completed';

interface BadgeFormState {
  name: string;
  description: string;
  icon: string;
  ruleType: BadgeRuleType;
  ruleValue: string;
}

const EMPTY_FORM: BadgeFormState = {
  name: '',
  description: '',
  icon: 'award',
  ruleType: 'points',
  ruleValue: '100',
};

export const AdminBadgesTab: React.FC<AdminBadgesTabProps> = ({
  badges,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BadgeFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminBadgeDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return badges;
    return badges.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.ruleType.toLowerCase().includes(q)
    );
  }, [badges, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (badge: AdminBadgeDTO) => {
    setEditingId(badge.id);
    setForm({
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      ruleType:
        badge.ruleType === 'stamps' ||
        badge.ruleType === 'correct_answers' ||
        badge.ruleType === 'hunts_completed'
          ? badge.ruleType
          : 'points',
      ruleValue: String(badge.ruleValue),
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const ruleValue = Number.parseInt(form.ruleValue, 10);
    if (form.name.trim().length < 2) {
      setFormError('Badge name must be at least 2 characters.');
      return;
    }
    if (form.description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }
    if (!Number.isInteger(ruleValue) || ruleValue < 1 || ruleValue > 100000) {
      setFormError('Threshold value must be a whole number between 1 and 100,000.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        icon: form.icon,
        ruleType: form.ruleType,
        ruleValue,
      };
      if (editingId !== null) {
        await updateAdminBadgeApi(editingId, payload);
        onToast('Badge Updated', `${payload.name} updated.`, 'jungle');
      } else {
        await createAdminBadgeApi(payload);
        onToast('Badge Created', `${payload.name} is now unlockable by players!`, 'jungle');
      }
      setShowForm(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save badge.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminBadgeApi(deleteTarget.id);
      const name = deleteTarget.name;
      setDeleteTarget(null);
      await onRefresh();
      onToast('Badge Deleted', `${name} and unlocked records were removed.`, 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete badge.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PaperCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#1d2433]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search badges..."
              aria-label="Search badges"
              className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
            />
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            Add Badge
          </ChunkyButton>
        </div>
      </PaperCard>

      {showForm && (
        <PaperCard
          awningVariant="jungle"
          awningLabel={editingId ? 'Edit Passport Badge' : 'New Passport Badge'}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                {editingId ? 'Update Badge Rule & Artwork' : 'Create Unlockable Badge'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close badge form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Badge Name</span>
                <input
                  type="text"
                  maxLength={60}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Borneo Voyager"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Unlock Rule</span>
                <select
                  value={form.ruleType}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      ruleType: e.target.value as BadgeRuleType,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  <option value="points">Total Points</option>
                  <option value="stamps">Passport Stamps</option>
                  <option value="correct_answers">Unique Correct Answers</option>
                  <option value="hunts_completed">Hidden-Object Hunts Completed</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Target Threshold
                </span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={form.ruleValue}
                  onChange={(e) => setForm((f) => ({ ...f, ruleValue: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>
            </div>

            <div>
              <span className="text-xs font-extrabold text-[#1d2433]/80 block mb-2">
                Medal Icon
              </span>
              <div className="flex flex-wrap gap-2">
                {BADGE_ICON_OPTIONS.map((opt) => {
                  const selected = form.icon === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, icon: opt.key }))}
                      className={`inline-flex items-center gap-2 rounded-2xl border border-[#1d2433]/15 px-3 py-2 text-xs font-extrabold cursor-pointer transition-transform ${
                        selected
                          ? 'bg-[#e8a317] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] -translate-y-0.5'
                          : 'bg-white hover:bg-[#fff9ec]'
                      }`}
                    >
                      {getBadgeIconNode(opt.key, 'w-4 h-4')}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">Description</span>
              <textarea
                rows={2}
                maxLength={300}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Explain how explorers unlock this badge..."
                className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
              />
            </label>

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
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Badge'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <Award className="w-8 h-8 text-[#e8a317] mx-auto" />
            <p className="font-display font-bold text-lg text-[#1d2433]">
              No badges found
            </p>
            <ChunkyButton size="sm" variant="orange" onClick={openCreate}>
              Add First Badge
            </ChunkyButton>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Badge</th>
                  <th className="py-2.5 px-3">Unlock Rule</th>
                  <th className="py-2.5 px-3 text-right">Earned By</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((badge) => (
                  <tr key={badge.id} className="hover:bg-[#fff9ec]/60">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-2xl border border-[#1d2433]/15 flex items-center justify-center shrink-0"
                          style={{ backgroundColor: getBadgeAccentColor(badge.icon) }}
                        >
                          {getBadgeIconNode(badge.icon, 'w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-extrabold text-[#1d2433]">
                            {badge.name}
                          </p>
                          <p className="text-xs text-[#1d2433]/65 truncate max-w-[300px]">
                            {badge.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs font-bold text-[#0f7c8c] tabular-nums whitespace-nowrap">
                      {RULE_TYPE_LABELS[badge.ruleType] ?? badge.ruleType}{' '}
                      {badge.ruleValue}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {badge.earnedCount}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Edit badge"
                          aria-label={`Edit ${badge.name}`}
                          onClick={() => openEdit(badge)}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete badge"
                          aria-label={`Delete ${badge.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(badge);
                          }}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e2552d]/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-[#e2552d]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PaperCard>

      {deleteTarget && (
        <AdminDeleteModal
          title="Delete Badge?"
          targetName={deleteTarget.name}
          cascadeNotice={`Deleting this badge will also revoke it from the ${deleteTarget.earnedCount} player account(s) that have unlocked it.`}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

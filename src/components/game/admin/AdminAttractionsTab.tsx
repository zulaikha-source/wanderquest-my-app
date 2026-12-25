import React, { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import {
  createAdminAttractionApi,
  deleteAdminAttractionApi,
  draftAdminAttractionChallengesApi,
  updateAdminAttractionApi,
  type AdminAttractionDTO,
  type AdminDestinationDTO,
  type AdminDraftChallengeDTO,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { AdminDeleteModal } from './AdminDeleteModal';
import { AiChallengeDraftDrawer } from './AiChallengeDraftDrawer';

interface AdminAttractionsTabProps {
  attractions: AdminAttractionDTO[];
  destinations: AdminDestinationDTO[];
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

interface AttractionFormState {
  destinationId: string;
  name: string;
  description: string;
  funFact: string;
  panoramaUrl: string;
  sortOrder: string;
  openingHours: string;
  entryFee: string;
  gettingThere: string;
  bestTime: string;
  officialUrl: string;
}

const EMPTY_VISIT_FIELDS = {
  openingHours: '',
  entryFee: '',
  gettingThere: '',
  bestTime: '',
  officialUrl: '',
};

const VISIT_FIELDS: Array<{
  key: 'openingHours' | 'entryFee' | 'gettingThere' | 'bestTime' | 'officialUrl';
  label: string;
  placeholder: string;
}> = [
  { key: 'openingHours', label: 'Opening hours', placeholder: 'Daily, 9am – 6pm' },
  { key: 'entryFee', label: 'Entry fee', placeholder: 'Free / RM10 adult' },
  { key: 'gettingThere', label: 'Getting there', placeholder: 'LRT to KLCC station' },
  { key: 'bestTime', label: 'Best time to visit', placeholder: 'Early morning' },
  { key: 'officialUrl', label: 'Official website (https://)', placeholder: 'https://…' },
];

export const AdminAttractionsTab: React.FC<AdminAttractionsTabProps> = ({
  attractions,
  destinations,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [destFilter, setDestFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AttractionFormState>({
    destinationId: destinations[0] ? String(destinations[0].id) : '',
    name: '',
    description: '',
    funFact: '',
    panoramaUrl: '',
    sortOrder: '1',
    ...EMPTY_VISIT_FIELDS,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminAttractionDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // AI Draft Assistant state
  const [aiTarget, setAiTarget] = useState<AdminAttractionDTO | null>(null);
  const [aiDrafts, setAiDrafts] = useState<AdminDraftChallengeDTO[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attractions.filter((attr) => {
      const destOk = destFilter === 'all' || String(attr.destinationId) === destFilter;
      const qOk =
        !q ||
        attr.name.toLowerCase().includes(q) ||
        attr.destinationName.toLowerCase().includes(q) ||
        attr.description.toLowerCase().includes(q);
      return destOk && qOk;
    });
  }, [attractions, destFilter, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      destinationId: destinations[0] ? String(destinations[0].id) : '',
      name: '',
      description: '',
      funFact: '',
      panoramaUrl: '',
      sortOrder: '1',
      ...EMPTY_VISIT_FIELDS,
    });
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (attr: AdminAttractionDTO) => {
    setEditingId(attr.id);
    setForm({
      destinationId: String(attr.destinationId),
      name: attr.name,
      description: attr.description,
      funFact: attr.funFact,
      panoramaUrl: attr.panoramaUrl ?? '',
      sortOrder: String(attr.sortOrder),
      openingHours: attr.openingHours ?? '',
      entryFee: attr.entryFee ?? '',
      gettingThere: attr.gettingThere ?? '',
      bestTime: attr.bestTime ?? '',
      officialUrl: attr.officialUrl ?? '',
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const destinationId = Number.parseInt(form.destinationId, 10);
    const sortOrder = Number.parseInt(form.sortOrder, 10);
    if (!Number.isInteger(destinationId) || destinationId <= 0) {
      setFormError('Please choose a destination.');
      return;
    }
    if (form.name.trim().length < 2) {
      setFormError('Attraction name must be at least 2 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError('Description must be at least 10 characters.');
      return;
    }
    if (form.funFact.trim().length < 5) {
      setFormError('Fun fact must be at least 5 characters.');
      return;
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 1 || sortOrder > 999) {
      setFormError('Sort order must be a whole number from 1 to 999.');
      return;
    }
    if (form.officialUrl.trim() && !form.officialUrl.trim().startsWith('https://')) {
      setFormError('Official website must start with https://');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        destinationId,
        name: form.name.trim(),
        description: form.description.trim(),
        funFact: form.funFact.trim(),
        panoramaUrl: form.panoramaUrl.trim() || null,
        sortOrder,
        openingHours: form.openingHours.trim() || null,
        entryFee: form.entryFee.trim() || null,
        gettingThere: form.gettingThere.trim() || null,
        bestTime: form.bestTime.trim() || null,
        officialUrl: form.officialUrl.trim() || null,
      };
      if (editingId !== null) {
        await updateAdminAttractionApi(editingId, payload);
        onToast('Attraction Updated', `${payload.name} saved.`, 'jungle');
      } else {
        await createAdminAttractionApi(payload);
        onToast('Attraction Created', `${payload.name} added!`, 'jungle');
      }
      setShowForm(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save attraction.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminAttractionApi(deleteTarget.id);
      const name = deleteTarget.name;
      if (aiTarget?.id === deleteTarget.id) {
        setAiTarget(null);
        setAiDrafts([]);
      }
      setDeleteTarget(null);
      await onRefresh();
      onToast('Attraction Deleted', `${name} and linked records were removed.`, 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete attraction.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDraftWithAi = async (attr: AdminAttractionDTO) => {
    setAiTarget(attr);
    setAiDrafts([]);
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await draftAdminAttractionChallengesApi(attr.id);
      setAiDrafts(res.drafts);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to draft challenges right now.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PaperCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-[#1d2433]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search attractions..."
                aria-label="Search attractions"
                className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
              />
            </div>

            <select
              value={destFilter}
              onChange={(e) => setDestFilter(e.target.value)}
              aria-label="Filter by destination"
              className="rounded-xl border border-[#1d2433]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
            >
              <option value="all">All Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            disabled={destinations.length === 0}
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            Add Attraction
          </ChunkyButton>
        </div>
      </PaperCard>

      {aiTarget && (
        <AiChallengeDraftDrawer
          attraction={aiTarget}
          drafts={aiDrafts}
          loading={aiLoading}
          error={aiError}
          onRegenerate={() => void handleDraftWithAi(aiTarget)}
          onUpdateDraft={(tempId, updated) =>
            setAiDrafts((prev) => prev.map((d) => (d.tempId === tempId ? updated : d)))
          }
          onRemoveDraft={(tempId) =>
            setAiDrafts((prev) => prev.filter((d) => d.tempId !== tempId))
          }
          onApproved={onRefresh}
          onClose={() => {
            setAiTarget(null);
            setAiDrafts([]);
            setAiError(null);
          }}
          onToast={onToast}
        />
      )}

      {showForm && (
        <PaperCard
          awningVariant="jungle"
          awningLabel={editingId ? 'Edit Attraction' : 'New Attraction'}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                {editingId ? 'Update Attraction' : 'Create Attraction'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close attraction form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Destination</span>
                <select
                  value={form.destinationId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, destinationId: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.name} ({d.state})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Attraction Name</span>
                <input
                  type="text"
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Jonker Walk"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Sort Order</span>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">Description</span>
              <textarea
                rows={2}
                maxLength={1000}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">Did You Know? Fun Fact</span>
              <textarea
                rows={2}
                maxLength={600}
                value={form.funFact}
                onChange={(e) => setForm((f) => ({ ...f, funFact: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">
                360° Panorama URL (Optional — leave blank for illustrated viewfinder)
              </span>
              <input
                type="text"
                maxLength={500}
                value={form.panoramaUrl}
                onChange={(e) => setForm((f) => ({ ...f, panoramaUrl: e.target.value }))}
                placeholder="/panoramas/penang-hill.jpg"
                className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
              />
            </label>

            <fieldset className="rounded-xl border border-[#1d2433]/10 bg-[#f7f4ec] p-3 space-y-3">
              <legend className="px-1 text-xs font-extrabold text-[#0f7c8c] uppercase tracking-wide">
                Plan your visit (real travel info, optional)
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {VISIT_FIELDS.map((field) => (
                  <label key={field.key} className="block">
                    <span className="text-xs font-extrabold text-[#1d2433]/80">{field.label}</span>
                    <input
                      type={field.key === 'officialUrl' ? 'url' : 'text'}
                      maxLength={field.key === 'officialUrl' ? 500 : 300}
                      value={form[field.key]}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
                    />
                  </label>
                ))}
              </div>
              <p className="text-[11px] font-semibold text-[#1d2433]/60">
                Saving changes here stamps today's date as "info checked on".
              </p>
            </fieldset>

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
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Attraction'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="font-display font-bold text-lg text-[#1d2433]">
              No attractions match your filter
            </p>
            {destinations.length > 0 && (
              <ChunkyButton size="sm" variant="orange" onClick={openCreate}>
                Add Attraction
              </ChunkyButton>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Attraction</th>
                  <th className="py-2.5 px-3">Destination</th>
                  <th className="py-2.5 px-3 text-right">Order</th>
                  <th className="py-2.5 px-3 text-right">Challenges</th>
                  <th className="py-2.5 px-3 text-right">Hotspots</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((attr) => (
                  <tr key={attr.id} className="hover:bg-[#fff9ec]/60">
                    <td className="py-3 px-3">
                      <p className="font-display font-extrabold text-[#1d2433]">
                        {attr.name}
                      </p>
                      <p className="text-xs text-[#1d2433]/65 truncate max-w-[270px]">
                        {attr.description}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-bold text-xs text-[#0f7c8c] whitespace-nowrap">
                      {attr.destinationName}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      #{attr.sortOrder}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {attr.challengeCount}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {attr.hotspotCount}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDraftWithAi(attr)}
                          disabled={aiLoading && aiTarget?.id === attr.id}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 bg-[#8fd3f4]/40 hover:bg-[#8fd3f4]/70 px-2.5 py-1.5 text-xs font-extrabold text-[#1d2433] cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#0f7c8c]" />
                          <span>Draft challenges with AI</span>
                        </button>
                        <button
                          type="button"
                          title="Edit attraction"
                          aria-label={`Edit ${attr.name}`}
                          onClick={() => openEdit(attr)}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete attraction"
                          aria-label={`Delete ${attr.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(attr);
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
          title="Delete Attraction?"
          targetName={`${deleteTarget.name} (${deleteTarget.destinationName})`}
          cascadeNotice={`Deleting this attraction will also permanently delete ${deleteTarget.challengeCount} challenge(s) (with all answer options and player attempts) and ${deleteTarget.hotspotCount} hidden hotspot(s) along with player discoveries.`}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

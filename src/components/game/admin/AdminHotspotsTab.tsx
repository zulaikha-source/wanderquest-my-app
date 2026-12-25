import React, { useMemo, useState } from 'react';
import { Check, Compass, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import {
  createAdminHotspotApi,
  deleteAdminHotspotApi,
  updateAdminHotspotApi,
  type AdminAttractionDTO,
  type AdminHotspotDTO,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { AdminDeleteModal } from './AdminDeleteModal';

interface AdminHotspotsTabProps {
  hotspots: AdminHotspotDTO[];
  attractions: AdminAttractionDTO[];
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

interface HotspotFormState {
  attractionId: string;
  label: string;
  description: string;
  pitch: string;
  yaw: string;
  sortOrder: string;
}

export const AdminHotspotsTab: React.FC<AdminHotspotsTabProps> = ({
  hotspots,
  attractions,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [attrFilter, setAttrFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<HotspotFormState>({
    attractionId: attractions[0] ? String(attractions[0].id) : '',
    label: '',
    description: '',
    pitch: '10',
    yaw: '0',
    sortOrder: '1',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminHotspotDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hotspots.filter((hs) => {
      const attrOk = attrFilter === 'all' || String(hs.attractionId) === attrFilter;
      const qOk =
        !q ||
        hs.label.toLowerCase().includes(q) ||
        hs.description.toLowerCase().includes(q) ||
        hs.attractionName.toLowerCase().includes(q);
      return attrOk && qOk;
    });
  }, [attrFilter, hotspots, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      attractionId: attractions[0] ? String(attractions[0].id) : '',
      label: '',
      description: '',
      pitch: '10',
      yaw: '0',
      sortOrder: '1',
    });
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (hs: AdminHotspotDTO) => {
    setEditingId(hs.id);
    setForm({
      attractionId: String(hs.attractionId),
      label: hs.label,
      description: hs.description,
      pitch: String(hs.pitch),
      yaw: String(hs.yaw),
      sortOrder: String(hs.sortOrder),
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const attractionId = Number.parseInt(form.attractionId, 10);
    const pitch = Number(form.pitch);
    const yaw = Number(form.yaw);
    const sortOrder = Number.parseInt(form.sortOrder, 10);

    if (!Number.isInteger(attractionId) || attractionId <= 0) {
      setFormError('Please select an attraction.');
      return;
    }
    if (form.label.trim().length < 2) {
      setFormError('Hotspot label must be at least 2 characters.');
      return;
    }
    if (form.description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }
    if (!Number.isFinite(pitch) || pitch < -90 || pitch > 90) {
      setFormError('Pitch must be between -90 and 90 degrees.');
      return;
    }
    if (!Number.isFinite(yaw) || yaw < -180 || yaw > 180) {
      setFormError('Yaw must be between -180 and 180 degrees.');
      return;
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 1 || sortOrder > 99) {
      setFormError('Sort order must be a whole number between 1 and 99.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        attractionId,
        label: form.label.trim(),
        description: form.description.trim(),
        pitch,
        yaw,
        sortOrder,
      };
      if (editingId !== null) {
        await updateAdminHotspotApi(editingId, payload);
        onToast('Hotspot Updated', `${payload.label} saved.`, 'jungle');
      } else {
        await createAdminHotspotApi(payload);
        onToast('Hotspot Created', `${payload.label} placed in scene!`, 'jungle');
      }
      setShowForm(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save hotspot.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminHotspotApi(deleteTarget.id);
      const label = deleteTarget.label;
      setDeleteTarget(null);
      await onRefresh();
      onToast('Hotspot Deleted', `${label} and player find records were removed.`, 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete hotspot.');
    } finally {
      setDeleting(false);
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
                placeholder="Search hotspots..."
                aria-label="Search hotspots"
                className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
              />
            </div>

            <select
              value={attrFilter}
              onChange={(e) => setAttrFilter(e.target.value)}
              aria-label="Filter hotspots by attraction"
              className="rounded-xl border border-[#1d2433]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
            >
              <option value="all">All Attractions</option>
              {attractions.map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            disabled={attractions.length === 0}
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            Add Hotspot
          </ChunkyButton>
        </div>
      </PaperCard>

      {showForm && (
        <PaperCard
          awningVariant="jungle"
          awningLabel={editingId ? 'Edit 360° Hotspot' : 'New Hidden Hotspot'}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                {editingId ? 'Update Hotspot Coordinates' : 'Place Hidden Object Hotspot'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close hotspot form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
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
                <span className="text-xs font-extrabold text-[#1d2433]/80">Hotspot Label</span>
                <input
                  type="text"
                  maxLength={80}
                  value={form.label}
                  onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                  placeholder="e.g. Bronze Dragon Plaque"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Pitch (-90° to 90°)
                </span>
                <input
                  type="number"
                  step="any"
                  value={form.pitch}
                  onChange={(e) => setForm((f) => ({ ...f, pitch: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Yaw (-180° to 180°)
                </span>
                <input
                  type="number"
                  step="any"
                  value={form.yaw}
                  onChange={(e) => setForm((f) => ({ ...f, yaw: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Sort Order</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">Discovery Clues / Description</span>
              <textarea
                rows={2}
                maxLength={400}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="What explorers discover when they click this hidden spot..."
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
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Hotspot'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <Compass className="w-8 h-8 text-[#0f7c8c] mx-auto" />
            <p className="font-display font-bold text-lg text-[#1d2433]">
              No hotspots match your filter
            </p>
            {attractions.length > 0 && (
              <ChunkyButton size="sm" variant="orange" onClick={openCreate}>
                Add Hotspot
              </ChunkyButton>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Hotspot</th>
                  <th className="py-2.5 px-3">Attraction</th>
                  <th className="py-2.5 px-3 text-right">Pitch / Yaw</th>
                  <th className="py-2.5 px-3 text-right">Order</th>
                  <th className="py-2.5 px-3 text-right">Finds</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((hs) => (
                  <tr key={hs.id} className="hover:bg-[#fff9ec]/60">
                    <td className="py-3 px-3">
                      <p className="font-display font-extrabold text-[#1d2433]">
                        {hs.label}
                      </p>
                      <p className="text-xs text-[#1d2433]/65 truncate max-w-[290px]">
                        {hs.description}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs font-bold text-[#0f7c8c]">
                      <p>{hs.attractionName}</p>
                      <p className="text-[#1d2433]/60 font-semibold">{hs.destinationName}</p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {hs.pitch}°, {hs.yaw}°
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      #{hs.sortOrder}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {hs.foundCount}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Edit hotspot"
                          aria-label={`Edit ${hs.label}`}
                          onClick={() => openEdit(hs)}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete hotspot"
                          aria-label={`Delete ${hs.label}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(hs);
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
          title="Delete Hotspot?"
          targetName={`${deleteTarget.label} (${deleteTarget.attractionName})`}
          cascadeNotice={`Deleting this hidden hotspot will permanently erase ${deleteTarget.foundCount} player discovery record(s) linked to it.`}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

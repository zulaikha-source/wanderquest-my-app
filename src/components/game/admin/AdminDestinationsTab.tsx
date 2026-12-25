import React, { useMemo, useState } from 'react';
import { Check, Edit3, MapPin, Plus, Search, Trash2, X } from 'lucide-react';
import {
  createAdminDestinationApi,
  deleteAdminDestinationApi,
  updateAdminDestinationApi,
  type AdminDestinationDTO,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { AdminDeleteModal } from './AdminDeleteModal';

interface AdminDestinationsTabProps {
  destinations: AdminDestinationDTO[];
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

interface DestinationFormState {
  name: string;
  state: string;
  description: string;
  latitude: string;
  longitude: string;
  imageUrl: string;
}

const EMPTY_FORM: DestinationFormState = {
  name: '',
  state: '',
  description: '',
  latitude: '3.139',
  longitude: '101.6869',
  imageUrl: '/images/kuala-lumpur.svg',
};

const IMAGE_PRESETS = [
  { label: 'Kuala Lumpur', value: '/images/kuala-lumpur.svg' },
  { label: 'George Town', value: '/images/george-town.svg' },
  { label: 'Melaka', value: '/images/melaka.svg' },
];

export const AdminDestinationsTab: React.FC<AdminDestinationsTabProps> = ({
  destinations,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<DestinationFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminDestinationDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }, [destinations, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (dest: AdminDestinationDTO) => {
    setEditingId(dest.id);
    setForm({
      name: dest.name,
      state: dest.state,
      description: dest.description,
      latitude: String(dest.latitude),
      longitude: String(dest.longitude),
      imageUrl: dest.imageUrl,
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (form.name.trim().length < 2) {
      setFormError('Destination name must be at least 2 characters.');
      return;
    }
    if (form.state.trim().length < 2) {
      setFormError('State must be at least 2 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError('Description must be at least 10 characters.');
      return;
    }
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      setFormError('Latitude must be a valid number between -90 and 90.');
      return;
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      setFormError('Longitude must be a valid number between -180 and 180.');
      return;
    }
    if (!form.imageUrl.trim()) {
      setFormError('Image URL or path is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        state: form.state.trim(),
        description: form.description.trim(),
        latitude: lat,
        longitude: lng,
        imageUrl: form.imageUrl.trim(),
      };
      if (editingId !== null) {
        await updateAdminDestinationApi(editingId, payload);
        onToast('Destination Updated', `${payload.name} has been saved.`, 'jungle');
      } else {
        await createAdminDestinationApi(payload);
        onToast('Destination Created', `${payload.name} is now live on the map!`, 'jungle');
      }
      setShowForm(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save destination.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminDestinationApi(deleteTarget.id);
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await onRefresh();
      onToast('Destination Deleted', `${deletedName} and its linked data were removed.`, 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete destination.');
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
              placeholder="Search destinations or states..."
              aria-label="Search destinations"
              className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
            />
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            Add Destination
          </ChunkyButton>
        </div>
      </PaperCard>

      {showForm && (
        <PaperCard
          awningVariant="jungle"
          awningLabel={editingId ? 'Edit Destination' : 'New Malaysian Destination'}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                {editingId ? 'Update Destination Details' : 'Create Destination'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close destination form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Name</span>
                <input
                  type="text"
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Kota Kinabalu"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">State / Territory</span>
                <input
                  type="text"
                  maxLength={60}
                  value={form.state}
                  onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                  placeholder="e.g. Sabah"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Latitude</span>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Longitude</span>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>
            </div>

            <div className="space-y-2">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Image URL or Local Path
                </span>
                <input
                  type="text"
                  maxLength={500}
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="/images/kuala-lumpur.svg or https://..."
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#1d2433]/65">Presets:</span>
                {IMAGE_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, imageUrl: p.value }))}
                    className="rounded-lg border border-[#1d2433]/30 bg-white px-2.5 py-1 font-bold text-[#0f7c8c] hover:bg-[#fff9ec] cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-extrabold text-[#1d2433]/80">Description</span>
              <textarea
                rows={3}
                maxLength={800}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Describe this Malaysian destination for travellers..."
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
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Destination'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <MapPin className="w-8 h-8 text-[#0f7c8c] mx-auto" />
            <p className="font-display font-bold text-lg text-[#1d2433]">
              No destinations found
            </p>
            <ChunkyButton size="sm" variant="orange" onClick={openCreate}>
              Add First Destination
            </ChunkyButton>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Destination</th>
                  <th className="py-2.5 px-3">State</th>
                  <th className="py-2.5 px-3 text-right">Coordinates</th>
                  <th className="py-2.5 px-3 text-right">Attractions</th>
                  <th className="py-2.5 px-3 text-right">Challenges</th>
                  <th className="py-2.5 px-3 text-right">Stamps</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((dest) => (
                  <tr key={dest.id} className="hover:bg-[#fff9ec]/60">
                    <td className="py-3 px-3">
                      <p className="font-display font-extrabold text-[#1d2433]">
                        {dest.name}
                      </p>
                      <p className="text-xs text-[#1d2433]/65 truncate max-w-[280px]">
                        {dest.description}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-bold text-xs text-[#0f7c8c] whitespace-nowrap">
                      {dest.state}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums whitespace-nowrap text-[#1d2433]/75">
                      {dest.latitude.toFixed(3)}, {dest.longitude.toFixed(3)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {dest.attractionCount}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {dest.challengeCount}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      {dest.stampCount}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Edit destination"
                          aria-label={`Edit ${dest.name}`}
                          onClick={() => openEdit(dest)}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete destination"
                          aria-label={`Delete ${dest.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(dest);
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
          title="Delete Destination?"
          targetName={`${deleteTarget.name} (${deleteTarget.state})`}
          cascadeNotice={`Deleting this destination will permanently delete ${deleteTarget.attractionCount} linked attraction(s), ${deleteTarget.challengeCount} challenge(s) (with all answer options and player attempts), all hidden hotspots, and ${deleteTarget.stampCount} passport stamp(s).`}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

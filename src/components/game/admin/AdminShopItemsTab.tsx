import React, { useMemo, useState } from 'react';
import { Check, Coins, Edit3, Eye, EyeOff, Plus, Search, Store, Trash2, X } from 'lucide-react';
import {
  createAdminShopItemApi,
  deleteAdminShopItemApi,
  updateAdminShopItemApi,
  type AdminShopItemDTO,
} from '../../../utils/adminApi';
import { ShopItemIcon } from '../../art';
import { ChunkyButton, PaperCard } from '../../ui';
import { AdminDeleteModal } from './AdminDeleteModal';

type ShopCategory = AdminShopItemDTO['category'];

interface AdminShopItemsTabProps {
  items: AdminShopItemDTO[];
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

const CATEGORY_LABELS: Record<ShopCategory, string> = {
  hat: 'Hat',
  outfit: 'Outfit',
  sticker: 'Sticker',
  cover: 'Passport Cover',
};

// Artwork keys that exist in src/components/art/ShopItems.tsx, grouped by category.
// Hats and outfits must use one of these so they actually appear on the player avatar.
const ICONS_BY_CATEGORY: Record<ShopCategory, Array<{ key: string; label: string }>> = {
  hat: [
    { key: 'straw-sun-hat', label: 'Straw Sun Hat' },
    { key: 'songkok-cap', label: 'Songkok' },
    { key: 'explorer-cap', label: 'Explorer Cap' },
    { key: 'terendak-hat', label: 'Sarawak Terendak' },
  ],
  outfit: [
    { key: 'batik-shirt', label: 'Batik Shirt' },
    { key: 'rainforest-raincoat', label: 'Rainforest Raincoat' },
    { key: 'hawker-apron', label: 'Hawker Apron' },
    { key: 'baju-melayu', label: 'Songket Tunic' },
    { key: 'explorer-vest', label: 'Ranger Vest' },
  ],
  sticker: [
    { key: 'durian-sticker', label: 'Durian' },
    { key: 'hibiscus-sticker', label: 'Hibiscus' },
    { key: 'roti-canai-sticker', label: 'Roti Canai' },
  ],
  cover: [
    { key: 'classic-teal-cover', label: 'Classic Teal' },
    { key: 'twin-towers-cover', label: 'Twin Towers' },
    { key: 'melaka-red-cover', label: 'Melaka Red' },
    { key: 'wau-bulan-cover', label: 'Wau Bulan' },
    { key: 'rainforest-cover', label: 'Rainforest' },
  ],
};

interface ShopFormState {
  name: string;
  category: ShopCategory;
  price: string;
  icon: string;
  description: string;
  isActive: boolean;
}

const EMPTY_FORM: ShopFormState = {
  name: '',
  category: 'hat',
  price: '20',
  icon: 'straw-sun-hat',
  description: '',
  isActive: true,
};

export const AdminShopItemsTab: React.FC<AdminShopItemsTabProps> = ({
  items,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ShopCategory>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ShopFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminShopItemDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.icon.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, categoryFilter]);

  const iconChoices = ICONS_BY_CATEGORY[form.category];

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (item: AdminShopItemDTO) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      icon: item.icon,
      description: item.description,
      isActive: item.isActive,
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleCategoryChange = (category: ShopCategory) => {
    setForm((f) => {
      const stillValid = ICONS_BY_CATEGORY[category].some((opt) => opt.key === f.icon);
      return {
        ...f,
        category,
        icon: stillValid ? f.icon : ICONS_BY_CATEGORY[category][0].key,
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const price = Number.parseInt(form.price, 10);
    if (form.name.trim().length < 2 || form.name.trim().length > 60) {
      setFormError('Item name must be between 2 and 60 characters.');
      return;
    }
    if (form.description.trim().length < 5 || form.description.trim().length > 240) {
      setFormError('Description must be between 5 and 240 characters.');
      return;
    }
    if (!Number.isInteger(price) || price < 0 || price > 10000) {
      setFormError('Price must be a whole number of coins between 0 and 10,000.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        price,
        icon: form.icon,
        description: form.description.trim(),
        isActive: form.isActive,
      };
      if (editingId !== null) {
        await updateAdminShopItemApi(editingId, payload);
        onToast('Shop Item Updated', `${payload.name} saved.`, 'jungle');
      } else {
        await createAdminShopItemApi(payload);
        onToast('Shop Item Added', `${payload.name} is now on Kedai Kancil's shelves!`, 'gold');
      }
      setShowForm(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save shop item.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: AdminShopItemDTO) => {
    setTogglingId(item.id);
    try {
      await updateAdminShopItemApi(item.id, {
        name: item.name,
        category: item.category,
        price: item.price,
        icon: item.icon,
        description: item.description,
        isActive: !item.isActive,
      });
      onToast(
        item.isActive ? 'Item Hidden' : 'Item Back on Sale',
        item.isActive
          ? `${item.name} is hidden from the shop. Players who own it keep it.`
          : `${item.name} is back on Kedai Kancil's shelves.`,
        'teal'
      );
      await onRefresh();
    } catch (err) {
      onToast(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update shop item.',
        'sunset'
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminShopItemApi(deleteTarget.id);
      const name = deleteTarget.name;
      setDeleteTarget(null);
      await onRefresh();
      onToast('Shop Item Deleted', `${name} was removed from Kedai Kancil.`, 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete shop item.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PaperCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-[#1d2433]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shop items..."
                aria-label="Search shop items"
                className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | ShopCategory)}
              aria-label="Filter by category"
              className="rounded-xl border border-[#1d2433]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
            >
              <option value="all">All categories</option>
              {(Object.keys(CATEGORY_LABELS) as ShopCategory[]).map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            icon={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          >
            Add Shop Item
          </ChunkyButton>
        </div>
      </PaperCard>

      {showForm && (
        <PaperCard
          awningVariant="orange"
          awningLabel={editingId ? 'Edit Kedai Kancil Item' : 'New Kedai Kancil Item'}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                {editingId ? 'Update Shop Item' : 'Stock a New Item'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close shop item form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Item Name</span>
                <input
                  type="text"
                  maxLength={60}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Sarawak Terendak"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => handleCategoryChange(e.target.value as ShopCategory)}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  {(Object.keys(CATEGORY_LABELS) as ShopCategory[]).map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Price (coins)</span>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                />
              </label>
            </div>

            <div>
              <span className="text-xs font-extrabold text-[#1d2433]/80 block mb-2">Artwork</span>
              <div className="flex flex-wrap gap-2">
                {iconChoices.map((opt) => {
                  const selected = form.icon === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setForm((f) => ({ ...f, icon: opt.key }))}
                      className={`flex flex-col items-center gap-1 rounded-2xl border border-[#1d2433]/15 px-3 py-2 text-[11px] font-extrabold cursor-pointer transition-transform ${
                        selected
                          ? 'bg-[#e8a317] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] -translate-y-0.5'
                          : 'bg-white hover:bg-[#fff9ec]'
                      }`}
                    >
                      <ShopItemIcon icon={opt.key} size={44} />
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
                maxLength={240}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What Tok Penyu says about this item..."
                className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-semibold text-[#1d2433]"
              />
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-bold text-[#1d2433] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                className="w-4 h-4 accent-[#2f8f4e]"
              />
              On sale in Kedai Kancil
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
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add to Shop'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <Store className="w-8 h-8 text-[#e8a317] mx-auto" />
            <p className="font-display font-bold text-lg text-[#1d2433]">No shop items found</p>
            <ChunkyButton size="sm" variant="orange" onClick={openCreate}>
              Add Shop Item
            </ChunkyButton>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-right">Owned By</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fff9ec]/60">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] flex items-center justify-center shrink-0 overflow-hidden">
                          <ShopItemIcon icon={item.icon} size={38} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-extrabold text-[#1d2433]">{item.name}</p>
                          <p className="text-xs text-[#1d2433]/65 truncate max-w-[300px]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs font-bold text-[#0f7c8c] whitespace-nowrap">
                      {CATEGORY_LABELS[item.category]}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-[#b8860b]" aria-hidden="true" />
                        {item.price === 0 ? 'Free' : item.price}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">{item.ownedCount}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center rounded-full border-2 px-2 py-0.5 text-[11px] font-extrabold ${
                          item.isActive
                            ? 'border-[#2f8f4e] bg-[#2f8f4e]/12 text-[#2f8f4e]'
                            : 'border-[#1d2433]/30 bg-[#1d2433]/5 text-[#1d2433]/60'
                        }`}
                      >
                        {item.isActive ? 'On sale' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title={item.isActive ? 'Hide from shop' : 'Put back on sale'}
                          aria-label={item.isActive ? `Hide ${item.name}` : `Put ${item.name} on sale`}
                          disabled={togglingId === item.id}
                          onClick={() => void handleToggleActive(item)}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317]/30 cursor-pointer disabled:opacity-50"
                        >
                          {item.isActive ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Edit shop item"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete shop item"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(item);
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
          title="Delete Shop Item?"
          targetName={deleteTarget.name}
          cascadeNotice={`Deleting this item also removes it from the ${deleteTarget.ownedCount} player wardrobe(s) that own it. Coins are not refunded. To keep it for current owners, hide it instead.`}
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

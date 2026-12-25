import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  KeyRound,
  LogOut,
  Plus,
  Search,
  Shield,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminShopItemDTO, ShopCategory } from '../../types/journey';
import {
  createAdminShopItem,
  deleteAdminShopItem,
  fetchAdminShopItems,
  fetchAdminStatus,
  loginAdminPassword,
  logoutAdmin,
  setupAdminPassword,
  updateAdminShopItem,
  type AdminStatusDTO,
} from '../../utils/api';
import { ChunkyButton, PaperCard, RibbonHeader } from '../ui';
import { SHOP_ICON_OPTIONS, ShopItemIcon } from '../art';
import { audioEngine } from '../../utils/audio';

interface AdminViewProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onCatalogMutated: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

const CATEGORIES: Array<{ id: ShopCategory; label: string }> = [
  { id: 'hats', label: 'Hats' },
  { id: 'outfits', label: 'Outfits' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'covers', label: 'Passport covers' },
];

interface ItemFormState {
  name: string;
  category: ShopCategory;
  price: string;
  icon: string;
  description: string;
  isActive: boolean;
  isDailyDeal: boolean;
}

const EMPTY_FORM: ItemFormState = {
  name: '',
  category: 'hats',
  price: '12',
  icon: 'straw-sun-hat',
  description: '',
  isActive: true,
  isDailyDeal: false,
};

export const AdminView: React.FC<AdminViewProps> = ({
  adminToken,
  onSetAdminToken,
  onCatalogMutated,
  onToast,
}) => {
  const [status, setStatus] = useState<AdminStatusDTO | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [items, setItems] = useState<AdminShopItemDTO[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ShopCategory>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ItemFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [savingForm, setSavingForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const next = await fetchAdminStatus(adminToken);
      setStatus(next);
      if (adminToken && !next.authenticated) {
        onSetAdminToken(null);
      }
    } finally {
      setLoadingStatus(false);
    }
  }, [adminToken, onSetAdminToken]);

  const loadItems = useCallback(async (token: string) => {
    setLoadingItems(true);
    try {
      const res = await fetchAdminShopItems(token);
      setItems(res.items);
    } catch (err) {
      onToast(
        'Admin Load Failed',
        err instanceof Error ? err.message : 'Please sign in again.',
        'sunset'
      );
    } finally {
      setLoadingItems(false);
    }
  }, [onToast]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (adminToken && status?.authenticated) {
      void loadItems(adminToken);
    }
  }, [adminToken, loadItems, status?.authenticated]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 6) {
      setAuthError('Please enter at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await setupAdminPassword(passwordInput);
      onSetAdminToken(res.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      onToast('Admin Passcode Saved', 'Kedai Kancil Admin Console unlocked.', 'jungle');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not set up admin passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passwordInput) {
      setAuthError('Please enter the admin passcode.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await loginAdminPassword(passwordInput);
      onSetAdminToken(res.token);
      setPasswordInput('');
      onToast('Signed In as Admin', 'You can now manage Kedai Kancil items.', 'teal');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Incorrect admin passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (adminToken) {
      await logoutAdmin(adminToken).catch(() => {});
    }
    onSetAdminToken(null);
    setItems([]);
    onToast('Signed Out', 'Admin session closed.', 'teal');
  };

  const openCreateForm = () => {
    audioEngine.playClick();
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (item: AdminShopItemDTO) => {
    audioEngine.playClick();
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      icon: item.icon,
      description: item.description,
      isActive: item.isActive,
      isDailyDeal: item.isDailyDeal,
    });
    setFormError('');
    setShowForm(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFormError('');

    const parsedPrice = Number.parseInt(form.price, 10);
    if (form.name.trim().length < 2) {
      setFormError('Item name must be at least 2 characters.');
      return;
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice < 1 || parsedPrice > 9999) {
      setFormError('Price must be a whole number between 1 and 9999 coins.');
      return;
    }
    if (form.description.trim().length < 4) {
      setFormError('Please write a short description (at least 4 characters).');
      return;
    }

    setSavingForm(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        price: parsedPrice,
        icon: form.icon,
        description: form.description.trim(),
        isActive: form.isActive,
        isDailyDeal: form.isDailyDeal,
      };
      if (editingId) {
        await updateAdminShopItem(adminToken, editingId, payload);
        onToast('Item Updated', `${payload.name} saved to Kedai Kancil.`, 'jungle');
      } else {
        await createAdminShopItem(adminToken, payload);
        onToast('Item Created', `${payload.name} added to Kedai Kancil shelves!`, 'jungle');
      }
      setShowForm(false);
      setEditingId(null);
      await loadItems(adminToken);
      await onCatalogMutated();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save shop item.');
    } finally {
      setSavingForm(false);
    }
  };

  const handleQuickToggleActive = async (item: AdminShopItemDTO) => {
    if (!adminToken) return;
    audioEngine.playClick();
    await updateAdminShopItem(adminToken, item.id, { isActive: !item.isActive });
    await loadItems(adminToken);
    await onCatalogMutated();
  };

  const handleQuickSetDeal = async (item: AdminShopItemDTO) => {
    if (!adminToken) return;
    audioEngine.playClick();
    await updateAdminShopItem(adminToken, item.id, { isDailyDeal: true, isActive: true });
    await loadItems(adminToken);
    await onCatalogMutated();
    onToast('Chalkboard Updated', `${item.name} is now today's 25% off deal!`, 'gold');
  };

  const handleDeleteItem = async (item: AdminShopItemDTO) => {
    if (!adminToken) return;
    audioEngine.playClick();
    await deleteAdminShopItem(adminToken, item.id);
    setConfirmDeleteId(null);
    await loadItems(adminToken);
    await onCatalogMutated();
    onToast('Item Removed', `${item.name} was deleted from Kedai Kancil.`, 'teal');
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const catOk = categoryFilter === 'all' || item.category === categoryFilter;
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [categoryFilter, items, searchQuery]);

  const activeCount = items.filter((i) => i.isActive).length;
  const totalSales = items.reduce((sum, i) => sum + i.purchaseCount, 0);
  const dailyDeal = items.find((i) => i.isDailyDeal);

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col items-center text-center">
        <RibbonHeader
          title="Kedai Kancil · Admin Manager"
          subtitle="Create, edit, feature, or remove shop souvenirs and avatar gear."
          tone="teal"
        />
      </div>

      {loadingStatus ? (
        <PaperCard className="py-12 text-center font-display font-bold text-lg">
          Checking admin access...
        </PaperCard>
      ) : !status?.authenticated ? (
        <div className="max-w-md mx-auto">
          <PaperCard
            awningVariant="orange"
            awningLabel={status?.configured ? 'Admin Sign In' : 'First-Run Admin Setup'}
          >
            <form
              onSubmit={status?.configured ? handleLoginSubmit : handleSetupSubmit}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl border border-[#1d2433]/15 bg-[#e8a317] flex items-center justify-center shrink-0">
                  {status?.configured ? (
                    <KeyRound className="w-5 h-5 text-[#1d2433]" />
                  ) : (
                    <Shield className="w-5 h-5 text-[#1d2433]" />
                  )}
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xl text-[#1d2433]">
                    {status?.configured ? 'Enter Admin Passcode' : 'Claim Admin Access'}
                  </h2>
                  <p className="text-xs font-semibold text-[#1d2433]/75">
                    {status?.configured
                      ? 'Verify your admin passcode to manage Kedai Kancil inventory.'
                      : 'No admin password is set yet. Choose a password (min 6 characters) to lock this panel.'}
                  </p>
                </div>
              </div>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  {status?.configured ? 'Admin Passcode' : 'New Admin Password'}
                </span>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter passcode"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 text-sm font-bold text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                />
              </label>

              {!status?.configured && (
                <label className="block">
                  <span className="text-xs font-extrabold text-[#1d2433]/80">
                    Confirm Admin Password
                  </span>
                  <input
                    type="password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Repeat password"
                    className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 text-sm font-bold text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                </label>
              )}

              {authError && (
                <p className="text-xs font-extrabold text-[#e2552d]">{authError}</p>
              )}

              <ChunkyButton
                type="submit"
                variant="jungle"
                className="w-full"
                disabled={authBusy}
              >
                {authBusy
                  ? 'Verifying...'
                  : status?.configured
                  ? 'Unlock Admin Panel'
                  : 'Save Password & Unlock'}
              </ChunkyButton>
            </form>
          </PaperCard>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <PaperCard className="p-4">
              <p className="text-xs font-extrabold text-[#0f7c8c]">Total Items</p>
              <p className="font-display font-extrabold text-2xl text-[#1d2433] tabular-nums mt-0.5">
                {items.length}
              </p>
            </PaperCard>
            <PaperCard className="p-4">
              <p className="text-xs font-extrabold text-[#2f8f4e]">Active on Shelf</p>
              <p className="font-display font-extrabold text-2xl text-[#1d2433] tabular-nums mt-0.5">
                {activeCount}
              </p>
            </PaperCard>
            <PaperCard className="p-4">
              <p className="text-xs font-extrabold text-[#e2552d]">Items Sold</p>
              <p className="font-display font-extrabold text-2xl text-[#1d2433] tabular-nums mt-0.5">
                {totalSales}
              </p>
            </PaperCard>
            <PaperCard className="p-4">
              <p className="text-xs font-extrabold text-[#1d2433]/70">Chalkboard Deal</p>
              <p className="font-display font-extrabold text-base text-[#1d2433] truncate mt-1">
                {dailyDeal ? dailyDeal.name : 'Auto-rotated'}
              </p>
            </PaperCard>
          </div>

          {/* Toolbar: Search, Filter, Create, Sign Out */}
          <PaperCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-[#1d2433]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search items..."
                    aria-label="Search shop items"
                    className="w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'all' | ShopCategory)}
                  aria-label="Filter by category"
                  className="rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-1.5 text-sm font-bold text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2.5">
                <ChunkyButton
                  size="sm"
                  variant="orange"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={openCreateForm}
                >
                  Add Shop Item
                </ChunkyButton>
                <ChunkyButton
                  size="sm"
                  variant="cream"
                  icon={<LogOut className="w-4 h-4" />}
                  onClick={() => void handleSignOut()}
                >
                  Lock Panel
                </ChunkyButton>
              </div>
            </div>
          </PaperCard>

          {/* Create / Edit Item Form */}
          {showForm && (
            <PaperCard
              awningVariant="jungle"
              awningLabel={editingId ? 'Edit Shop Item' : 'Create New Shop Item'}
            >
              <form onSubmit={handleSaveForm} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                    {editingId ? 'Update Item Details' : 'Stock a New Malaysian Souvenir'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    aria-label="Close item form"
                    className="w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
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
                      placeholder="e.g. Songket Cap"
                      className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 text-sm font-bold text-[#1d2433]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-extrabold text-[#1d2433]/80">Category</span>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, category: e.target.value as ShopCategory }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 text-sm font-bold text-[#1d2433]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-extrabold text-[#1d2433]/80">Price (Coins)</span>
                    <input
                      type="number"
                      min={1}
                      max={9999}
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 text-sm font-bold text-[#1d2433] tabular-nums"
                    />
                  </label>
                </div>

                <div>
                  <span className="text-xs font-extrabold text-[#1d2433]/80 block mb-2">
                    Select Artwork Icon
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
                    {SHOP_ICON_OPTIONS.map((opt) => {
                      const active = form.icon === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          title={opt.label}
                          onClick={() => setForm((f) => ({ ...f, icon: opt.key }))}
                          className={`p-1.5 rounded-2xl border border-[#1d2433]/15 flex items-center justify-center cursor-pointer transition-transform ${
                            active
                              ? 'bg-[#e8a317] scale-105 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                              : 'bg-[#ffffff] hover:bg-[#fff9ec]'
                          }`}
                        >
                          <ShopItemIcon icon={opt.key} size={36} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-extrabold text-[#1d2433]/80">Description</span>
                  <textarea
                    rows={2}
                    maxLength={220}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Short storybook description for Kedai Kancil shoppers..."
                    className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-2 text-sm font-semibold text-[#1d2433]"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-5">
                  <label className="inline-flex items-center gap-2 text-sm font-bold text-[#1d2433] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                      className="w-4 h-4 accent-[#2f8f4e]"
                    />
                    Active on shop shelves
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm font-bold text-[#1d2433] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isDailyDeal}
                      onChange={(e) => setForm((f) => ({ ...f, isDailyDeal: e.target.checked }))}
                      className="w-4 h-4 accent-[#e2552d]"
                    />
                    Pin as today&apos;s chalkboard deal (-25%)
                  </label>
                </div>

                {formError && (
                  <p className="text-xs font-extrabold text-[#e2552d]">{formError}</p>
                )}

                <div className="flex justify-end gap-3">
                  <ChunkyButton variant="cream" onClick={() => setShowForm(false)}>
                    Cancel
                  </ChunkyButton>
                  <ChunkyButton
                    type="submit"
                    variant="jungle"
                    disabled={savingForm}
                    icon={<Check className="w-4 h-4" />}
                  >
                    {savingForm ? 'Saving...' : editingId ? 'Save Changes' : 'Create Item'}
                  </ChunkyButton>
                </div>
              </form>
            </PaperCard>
          )}

          {/* Inventory Table */}
          <PaperCard>
            {loadingItems && items.length === 0 ? (
              <p className="py-10 text-center text-sm font-bold text-[#1d2433]/70">
                Loading shop inventory...
              </p>
            ) : filteredItems.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="font-display font-bold text-lg text-[#1d2433]">
                  No shop items match your filter
                </p>
                <ChunkyButton size="sm" variant="orange" onClick={openCreateForm}>
                  Add First Item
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
                      <th className="py-2.5 px-3 text-right">Sold</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-[#fff9ec]/60">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl border border-[#1d2433]/15 bg-[#8fd3f4]/20 flex items-center justify-center shrink-0">
                              <ShopItemIcon icon={item.icon} size={34} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-display font-extrabold text-[#1d2433] truncate max-w-[230px]">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#1d2433]/65 truncate max-w-[260px]">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-bold text-xs text-[#0f7c8c] capitalize whitespace-nowrap">
                          {item.category === 'covers' ? 'Passport cover' : item.category}
                        </td>
                        <td className="py-3 px-3 text-right font-display font-extrabold tabular-nums whitespace-nowrap">
                          {item.price}c
                          {item.isDailyDeal && (
                            <span className="ml-1.5 text-xs text-[#e2552d]">
                              ({item.effectivePrice}c)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right font-bold tabular-nums">
                          {item.purchaseCount}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`text-xs font-extrabold ${
                              item.isActive ? 'text-[#2f8f4e]' : 'text-[#1d2433]/50'
                            }`}
                          >
                            {item.isActive ? 'Active' : 'Hidden'}
                          </span>
                          {item.isDailyDeal && (
                            <span className="ml-2 text-xs font-extrabold text-[#e2552d]">
                              · Deal
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Pin as today's chalkboard deal"
                              onClick={() => void handleQuickSetDeal(item)}
                              className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] cursor-pointer"
                            >
                              <Tag className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title={item.isActive ? 'Hide from shelves' : 'Show on shelves'}
                              onClick={() => void handleQuickToggleActive(item)}
                              className="px-2.5 py-1.5 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 text-xs font-bold cursor-pointer"
                            >
                              {item.isActive ? 'Hide' : 'Show'}
                            </button>
                            <button
                              type="button"
                              title="Edit item"
                              onClick={() => openEditForm(item)}
                              className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {confirmDeleteId === item.id ? (
                              <button
                                type="button"
                                onClick={() => void handleDeleteItem(item)}
                                className="px-2.5 py-1.5 rounded-xl border border-[#1d2433]/15 bg-[#e2552d] text-[#fbf4e4] text-xs font-extrabold cursor-pointer"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                title="Delete item"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e2552d]/20 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-[#e2552d]" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </PaperCard>
        </div>
      )}
    </div>
  );
};

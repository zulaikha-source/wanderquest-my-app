import React, { useMemo } from 'react';
import { Check, Shirt } from 'lucide-react';
import { PlayerAvatar, ShopItemIcon } from '../art';
import { PaperCard } from '../ui';
import type { ShopCategory, ShopItemDTO } from '../../utils/shopApi';

interface WardrobePanelProps {
  displayName: string;
  items: ShopItemDTO[];
  equippedHat: string | null;
  equippedOutfit: string | null;
  equippedCover: string | null;
  equippedStickers: string[];
  busyItemId: number | null;
  onToggleEquip: (item: ShopItemDTO) => void;
  title?: string;
}

const CATEGORY_ORDER: Array<{ key: ShopCategory; label: string }> = [
  { key: 'hat', label: 'Hats' },
  { key: 'outfit', label: 'Outfits' },
  { key: 'sticker', label: 'Stickers' },
  { key: 'cover', label: 'Passport Covers' },
];

export const getCoverThemeClasses = (coverIcon: string | null): {
  outerBg: string;
  accent: string;
  label: string;
} => {
  if (coverIcon === 'twin-towers-cover') {
    return {
      outerBg: 'bg-[#1d2c4d]',
      accent: 'text-[#f3c684]',
      label: 'Twin Towers Edition',
    };
  }
  if (coverIcon === 'melaka-red-cover') {
    return {
      outerBg: 'bg-[#b83b2a]',
      accent: 'text-[#f3d9a4]',
      label: 'Melaka Red Edition',
    };
  }
  return {
    outerBg: 'bg-[#0f7c8c]',
    accent: 'text-[#e8a317]',
    label: 'Classic Teal Edition',
  };
};

export const WardrobePanel: React.FC<WardrobePanelProps> = ({
  displayName,
  items,
  equippedHat,
  equippedOutfit,
  equippedCover,
  equippedStickers,
  busyItemId,
  onToggleEquip,
  title = 'Explorer Wardrobe',
}) => {
  const ownedItems = useMemo(() => items.filter((i) => i.owned), [items]);
  const coverTheme = getCoverThemeClasses(equippedCover);

  return (
    <PaperCard awningVariant="jungle" awningLabel={title}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Large Avatar + Mini Passport Preview */}
        <div className="lg:col-span-4 flex flex-col items-center gap-4 rounded-3xl border border-[#1d2433]/15 bg-gradient-to-b from-[#8fd3f4]/40 via-[#fbf4e4] to-[#e9c893]/45 p-5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0f7c8c]">
            <Shirt className="w-4 h-4" aria-hidden="true" />
            <span>{displayName}</span>
          </div>

          <div className="relative flex items-center justify-center rounded-full border border-[#1d2433]/15 bg-[#fffdf7] w-44 h-44 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
            <PlayerAvatar
              equippedHat={equippedHat}
              equippedOutfit={equippedOutfit}
              size={146}
            />
          </div>

          {/* Mini Passport Cover + Stickers Preview */}
          <div className="w-full rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-3 flex items-center gap-3">
            <div
              className={`relative w-12 h-16 rounded-lg border border-[#1d2433]/15 ${coverTheme.outerBg} flex flex-col items-center justify-center shrink-0 shadow-[0_1px_3px_rgba(29,36,51,0.12)]`}
              aria-label={`Equipped passport cover: ${coverTheme.label}`}
            >
              <div className="w-8 h-12 rounded-sm border border-[#e8a317]/80 flex items-center justify-center">
                <ShopItemIcon
                  icon={equippedCover || 'classic-teal-cover'}
                  size={34}
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display font-extrabold text-xs text-[#1d2433] truncate">
                {coverTheme.label}
              </p>
              <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                {equippedStickers.length > 0 ? (
                  equippedStickers.map((iconKey) => (
                    <span
                      key={iconKey}
                      className="w-7 h-7 rounded-lg border border-[#1d2433] bg-[#fbf4e4] flex items-center justify-center"
                      title={iconKey.replace(/-sticker$/, '')}
                    >
                      <ShopItemIcon icon={iconKey} size={22} />
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] font-bold text-[#1d2433]/55">
                    No stickers equipped yet
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Owned Items Grid */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
              Your Owned Items ({ownedItems.length})
            </h3>
            <span className="text-xs font-bold text-[#1d2433]/65">
              Tap an item to wear it or decorate your Passport
            </span>
          </div>

          <div className="space-y-4">
            {CATEGORY_ORDER.map(({ key, label }) => {
              const catItems = ownedItems.filter((i) => i.category === key);
              return (
                <div key={key} className="space-y-2">
                  <h4 className="font-display font-extrabold text-sm text-[#6b4423] border-b-2 border-[#c8a97e]/50 pb-1">
                    {label}
                  </h4>
                  {catItems.length === 0 ? (
                    <p className="text-xs font-semibold text-[#1d2433]/55 py-1">
                      Nothing owned in {label.toLowerCase()} yet. Visit Kedai Kancil to pick one up!
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {catItems.map((item) => {
                        const busy = busyItemId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={busy}
                            onClick={() => onToggleEquip(item)}
                            aria-pressed={item.equipped}
                            className={`rounded-2xl border-[2.5px] p-2.5 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                              item.equipped
                                ? 'border-[#2f8f4e] bg-[#e9f8ee] shadow-[0_3px_0_#2f8f4e]'
                                : 'border-[#1d2433] bg-[#fffdf7] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:-translate-y-0.5 hover:bg-[#fff9ec]'
                            }`}
                          >
                            <div className="w-14 h-14 rounded-xl border-2 border-[#1d2433]/15 bg-[#fbf4e4] flex items-center justify-center">
                              <ShopItemIcon icon={item.icon} size={46} />
                            </div>
                            <span className="font-display font-extrabold text-xs text-[#1d2433] leading-tight">
                              {item.name}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg border border-[#1d2433]/15 px-2 py-0.5 text-[10px] font-extrabold ${
                                item.equipped
                                  ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                                  : 'bg-[#e9c893] text-[#1d2433]'
                              }`}
                            >
                              {item.equipped ? (
                                <>
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                  Equipped
                                </>
                              ) : busy ? (
                                'Saving...'
                              ) : (
                                'Equip'
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PaperCard>
  );
};

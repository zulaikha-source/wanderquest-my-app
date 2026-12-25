import React, { useMemo, useState } from 'react';
import { Check, Shirt, ShoppingBag, Sparkles } from 'lucide-react';
import type { JourneyResponseDTO, OwnedShopItemDTO, ShopCategory } from '../../types/journey';
import {
  ChunkyButton,
  PaperCard,
  RibbonHeader,
  SpeechBubble,
  WoodenSignTab,
} from '../ui';
import { KancilMascot, PlayerAvatar, ShopItemIcon } from '../art';
import { audioEngine } from '../../utils/audio';

interface WardrobeViewProps {
  journey: JourneyResponseDTO;
  onEquipItem: (itemId: string, equipped: boolean) => Promise<void>;
  onOpenShop: () => void;
  onOpenPassport: () => void;
}

const WARDROBE_TABS: Array<{ id: 'all' | ShopCategory; label: string }> = [
  { id: 'all', label: 'All Owned' },
  { id: 'hats', label: 'Hats' },
  { id: 'outfits', label: 'Outfits' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'covers', label: 'Passport covers' },
];

export const WardrobeView: React.FC<WardrobeViewProps> = ({
  journey,
  onEquipItem,
  onOpenShop,
  onOpenPassport,
}) => {
  const [tab, setTab] = useState<'all' | ShopCategory>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const { traveller, ownedItems } = journey;

  const filteredItems = useMemo(() => {
    if (tab === 'all') return ownedItems;
    return ownedItems.filter((item) => item.category === tab);
  }, [ownedItems, tab]);

  const equippedCover = traveller.equipped.cover;
  const equippedStickers = traveller.equipped.stickers;

  const coverStyles =
    equippedCover === 'petronas-cover'
      ? 'bg-[#0f7c8c] text-[#fbf4e4]'
      : equippedCover === 'wau-bulan-cover'
      ? 'bg-[#e2552d] text-[#fbf4e4]'
      : equippedCover === 'rainforest-cover'
      ? 'bg-[#2f8f4e] text-[#fbf4e4]'
      : 'bg-[#e9c893] text-[#1d2433]';

  const handleToggle = async (item: OwnedShopItemDTO) => {
    audioEngine.playClick();
    setBusyId(item.itemId);
    try {
      await onEquipItem(item.itemId, !item.equipped);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col items-center text-center">
        <RibbonHeader
          title="Traveller's Wardrobe"
          subtitle="Equip hats and outfits for your explorer avatar, or decorate your passport with stickers and covers."
          tone="teal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Avatar & Passport Preview */}
        <div className="lg:col-span-5 space-y-5">
          <PaperCard awningVariant="orange" awningLabel="Live Explorer Dressing Room">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="w-36 h-36 rounded-3xl border border-[#1d2433]/15 bg-gradient-to-b from-[#8fd3f4]/40 to-[#d9ecc7]/65 flex items-center justify-center shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] shrink-0">
                <PlayerAvatar
                  hatColor={traveller.hatColor}
                  shirtColor={traveller.shirtColor}
                  equippedHat={traveller.equipped.hat}
                  equippedOutfit={traveller.equipped.outfit}
                  size={122}
                />
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <p className="font-display font-extrabold text-xl text-[#1d2433]">
                  {traveller.name}
                </p>
                <p className="text-xs font-extrabold text-[#0f7c8c]">
                  Hat: {traveller.equipped.hat ? traveller.equipped.hat.replace(/-/g, ' ') : 'Classic Cap'}
                </p>
                <p className="text-xs font-extrabold text-[#2f8f4e]">
                  Outfit: {traveller.equipped.outfit ? traveller.equipped.outfit.replace(/-/g, ' ') : 'Trail Shirt'}
                </p>
                <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-2">
                  <ChunkyButton
                    size="sm"
                    variant="gold"
                    icon={<ShoppingBag className="w-4 h-4" />}
                    onClick={onOpenShop}
                  >
                    Kedai Kancil
                  </ChunkyButton>
                  <ChunkyButton size="sm" variant="cream" onClick={onOpenPassport}>
                    View Passport
                  </ChunkyButton>
                </div>
              </div>
            </div>
          </PaperCard>

          {/* Passport Cover & Sticker Preview */}
          <PaperCard awningVariant="jungle" awningLabel="Passport Decoration Preview">
            <div
              className={`relative rounded-2xl border border-[#1d2433]/15 p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] min-h-[168px] flex flex-col items-center justify-center text-center overflow-hidden ${coverStyles}`}
            >
              <div className="flex items-center gap-3">
                {equippedCover && <ShopItemIcon icon={equippedCover} size={56} />}
                <div>
                  <p className="text-[11px] font-extrabold tracking-widest opacity-85">
                    PASSPORT MALAYSIA
                  </p>
                  <p className="font-display font-extrabold text-lg">
                    {traveller.name}&apos;s Book
                  </p>
                  <p className="text-xs font-bold opacity-85 mt-0.5">
                    {equippedStickers.length} sticker{equippedStickers.length === 1 ? '' : 's'} attached
                  </p>
                </div>
              </div>

              {/* Equipped Stickers floating at Passport Corners */}
              {equippedStickers.slice(0, 4).map((stickerIcon, idx) => {
                const cornerPos = [
                  'top-2 left-2 -rotate-12',
                  'top-2 right-2 rotate-12',
                  'bottom-2 left-3 rotate-6',
                  'bottom-2 right-3 -rotate-6',
                ][idx];
                return (
                  <div
                    key={`${stickerIcon}-${idx}`}
                    className={`absolute ${cornerPos} drop-shadow-[0_2px_0_rgba(29,36,51,0.35)]`}
                  >
                    <ShopItemIcon icon={stickerIcon} size={42} />
                  </div>
                );
              })}
            </div>
          </PaperCard>

          <div className="flex items-center gap-3">
            <KancilMascot pose="cheering" size={88} className="shrink-0" />
            <SpeechBubble speaker="Sang Kancil" tailPosition="left" className="flex-1">
              Whatever hat and outfit you equip here shows up on the Journey Map, HUD, and Leaderboard!
            </SpeechBubble>
          </div>
        </div>

        {/* Right: Owned Wardrobe Inventory */}
        <div className="lg:col-span-7 space-y-5">
          <nav
            aria-label="Wardrobe categories"
            className="flex flex-wrap items-center gap-2.5"
          >
            {WARDROBE_TABS.map((t) => (
              <WoodenSignTab
                key={t.id}
                label={t.label}
                active={tab === t.id}
                onClick={() => setTab(t.id)}
              />
            ))}
          </nav>

          {ownedItems.length === 0 ? (
            <PaperCard className="py-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-3xl border border-[#1d2433]/15 bg-[#e8a317]/25 flex items-center justify-center">
                <Shirt className="w-8 h-8 text-[#1d2433]" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                  Your Wardrobe Trunk Is Empty
                </h3>
                <p className="text-sm text-[#1d2433]/75 mt-1 max-w-md mx-auto">
                  Visit Kedai Kancil to spend your travel coins on straw sun hats, batik shirts, durian stickers, and passport covers!
                </p>
              </div>
              <ChunkyButton
                variant="orange"
                icon={<ShoppingBag className="w-4 h-4" />}
                onClick={onOpenShop}
              >
                Visit Kedai Kancil
              </ChunkyButton>
            </PaperCard>
          ) : filteredItems.length === 0 ? (
            <PaperCard className="py-10 text-center space-y-3">
              <p className="font-display font-extrabold text-lg text-[#1d2433]">
                No items in this category yet
              </p>
              <ChunkyButton size="sm" variant="gold" onClick={onOpenShop}>
                Browse {WARDROBE_TABS.find((t) => t.id === tab)?.label} in Shop
              </ChunkyButton>
            </PaperCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <PaperCard
                  key={item.itemId}
                  awningVariant={item.equipped ? 'jungle' : 'teal'}
                  className="flex flex-col justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-20 h-20 rounded-2xl border border-[#1d2433]/15 bg-[#8fd3f4]/25 flex items-center justify-center shrink-0">
                      <ShopItemIcon icon={item.icon} size={60} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-extrabold text-[#0f7c8c] capitalize">
                        {item.category === 'covers' ? 'Passport cover' : item.category.slice(0, -1)}
                      </p>
                      <h3 className="font-display font-extrabold text-base text-[#1d2433] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#1d2433]/75 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t-2 border-[#1d2433]/10 flex items-center justify-between gap-3">
                    <span className="text-xs font-extrabold text-[#1d2433]/65">
                      {item.equipped ? 'Currently Equipped' : 'In Trunk'}
                    </span>

                    <ChunkyButton
                      size="sm"
                      variant={item.equipped ? 'cream' : 'jungle'}
                      disabled={busyId === item.itemId}
                      icon={
                        item.equipped ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )
                      }
                      onClick={() => void handleToggle(item)}
                    >
                      {busyId === item.itemId
                        ? 'Saving...'
                        : item.equipped
                        ? 'Unequip'
                        : 'Equip'}
                    </ChunkyButton>
                  </div>
                </PaperCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

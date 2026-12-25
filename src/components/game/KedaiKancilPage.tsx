import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Coins, Sparkles, Store, Tag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ShopItemIcon, TokPenyuSVG, type TokPenyuMood } from '../art';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { audioEngine } from '../../utils/audio';
import type { AuthUserDTO } from '../../utils/authApi';
import {
  buyShopItem,
  equipShopItemApi,
  fetchShopCatalog,
  ShopClientError,
  type ShopCatalogDTO,
  type ShopCategory,
  type ShopItemDTO,
} from '../../utils/shopApi';
import { WardrobePanel } from './WardrobePanel';

interface KedaiKancilPageProps {
  user: AuthUserDTO;
  onUserUpdated: (user: AuthUserDTO) => void;
  onToast: (
    title: string,
    message: string,
    tone?: 'jungle' | 'teal' | 'gold' | 'sunset'
  ) => void;
}

const CATEGORY_TABS: Array<{ key: 'all' | ShopCategory; label: string }> = [
  { key: 'all', label: 'All Shelves' },
  { key: 'hat', label: 'Hats' },
  { key: 'outfit', label: 'Outfits' },
  { key: 'sticker', label: 'Stickers' },
  { key: 'cover', label: 'Passport Covers' },
];

const SHOWER_COINS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 19) % 84)}%`,
  delay: (i % 6) * 0.06,
  duration: 0.95 + (i % 4) * 0.14,
  drift: ((i % 5) - 2) * 18,
  rotate: (i % 2 === 0 ? 1 : -1) * (180 + (i % 3) * 120),
}));

export const KedaiKancilPage: React.FC<KedaiKancilPageProps> = ({
  user,
  onUserUpdated,
  onToast,
}) => {
  const reducedMotion = useReducedMotion();
  const [catalog, setCatalog] = useState<ShopCatalogDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | ShopCategory>('all');
  const [busyItemId, setBusyItemId] = useState<number | null>(null);
  const [coinShowerKey, setCoinShowerKey] = useState(0);
  const [showCoinShower, setShowCoinShower] = useState(false);

  const [tokMood, setTokMood] = useState<TokPenyuMood>('greeting');
  const [tokSpeech, setTokSpeech] = useState<string>(
    'Selamat datang to Kedai Kancil! Take a look at our shelves, and check the chalkboard for Today’s Deal!'
  );

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchShopCatalog();
      setCatalog(data);
      onUserUpdated({
        ...user,
        coins: data.coins,
        equipped: data.equipped,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to open Kedai Kancil right now.'
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const dealItem = useMemo(
    () => catalog?.items.find((i) => i.isDeal) ?? null,
    [catalog]
  );

  const filteredItems = useMemo(() => {
    if (!catalog) return [];
    if (activeCategory === 'all') return catalog.items;
    return catalog.items.filter((i) => i.category === activeCategory);
  }, [catalog, activeCategory]);

  const triggerCoinShower = () => {
    audioEngine.playCoinShower();
    if (reducedMotion) return;
    setCoinShowerKey((k) => k + 1);
    setShowCoinShower(true);
    window.setTimeout(() => setShowCoinShower(false), 1500);
  };

  const handleBuy = async (item: ShopItemDTO) => {
    if (busyItemId !== null) return;
    setBusyItemId(item.id);
    try {
      const res = await buyShopItem(item.id);
      setCatalog((prev) =>
        prev
          ? {
              ...prev,
              coins: res.coins,
              equipped: res.equipped,
              items: prev.items.map((it) =>
                it.id === item.id ? { ...it, owned: true, equipped: false } : it
              ),
            }
          : prev
      );
      onUserUpdated({
        ...user,
        coins: res.coins,
        equipped: res.equipped,
      });
      setTokMood('happy');
      setTokSpeech(
        res.wasDeal
          ? `Terima kasih! What a bargain — enjoy your ${res.item.name} from Today’s Deal! Try it on in your Wardrobe below!`
          : `Terima kasih! Enjoy your shiny new ${res.item.name}, ${user.displayName}! Try it on in your Wardrobe below!`
      );
      triggerCoinShower();
      onToast(
        'Purchased!',
        `You bought ${res.item.name} for ${res.pricePaid} coin${res.pricePaid === 1 ? '' : 's'}.`,
        'gold'
      );
    } catch (err) {
      if (err instanceof ShopClientError && err.code === 'INSUFFICIENT_COINS') {
        audioEngine.playWrong();
        setTokMood('sorry');
        setTokSpeech(err.message);
        onToast('Need More Coins', err.message, 'sunset');
      } else {
        const msg =
          err instanceof Error ? err.message : 'Purchase could not be completed.';
        setTokMood('sorry');
        setTokSpeech(msg);
        onToast('Could Not Buy', msg, 'sunset');
      }
    } finally {
      setBusyItemId(null);
    }
  };

  const handleToggleEquip = async (item: ShopItemDTO) => {
    if (busyItemId !== null) return;
    const nextEquipped = item.category === 'sticker' ? !item.equipped : true;
    // Allow unequipping hats and outfits by tapping Equipped again; keep one cover worn
    const desired =
      item.category === 'cover' ? true : item.equipped ? false : nextEquipped;

    if (item.category === 'cover' && item.equipped) {
      setTokMood('greeting');
      setTokSpeech(`${item.name} is already protecting your Passport! Pick another cover to swap.`);
      return;
    }

    setBusyItemId(item.id);
    try {
      const res = await equipShopItemApi(item.id, desired);
      audioEngine.playClick();
      setCatalog((prev) =>
        prev
          ? {
              ...prev,
              equipped: res.equipped,
              items: prev.items.map((it) => {
                if (it.id === item.id) {
                  return { ...it, equipped: res.equippedState };
                }
                if (
                  res.equippedState &&
                  (item.category === 'hat' ||
                    item.category === 'outfit' ||
                    item.category === 'cover') &&
                  it.category === item.category
                ) {
                  return { ...it, equipped: false };
                }
                return it;
              }),
            }
          : prev
      );
      onUserUpdated({
        ...user,
        equipped: res.equipped,
      });
      setTokMood('happy');
      setTokSpeech(
        res.equippedState
          ? `Wah, very smart! ${item.name} looks wonderful on you!`
          : `All tucked away! ${item.name} is safe in your Wardrobe.`
      );
    } catch (err) {
      onToast(
        'Equip Failed',
        err instanceof Error ? err.message : 'Unable to equip item.',
        'sunset'
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const currentCoins = catalog ? catalog.coins : user.coins;

  return (
    <section className="relative max-w-[1220px] mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-8 overflow-x-clip">
      {/* Coin Shower Celebration Overlay */}
      <AnimatePresence>
        {showCoinShower && (
          <div
            key={coinShowerKey}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[900] overflow-hidden"
          >
            {SHOWER_COINS.map((coin) => (
              <motion.div
                key={coin.id}
                initial={{ y: -40, x: 0, opacity: 1, rotate: 0, scale: 0.9 }}
                animate={{
                  y: '108vh',
                  x: coin.drift,
                  opacity: [1, 1, 0],
                  rotate: coin.rotate,
                  scale: [1, 1.15, 0.95],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: coin.duration,
                  delay: coin.delay,
                  ease: [0.22, 0.8, 0.35, 1],
                }}
                style={{ left: coin.left }}
                className="absolute top-0 w-8 h-8 rounded-full border border-[#1d2433]/15 bg-[#f7c948] shadow-[0_3px_0_#b37400] flex items-center justify-center"
              >
                <span className="font-display font-extrabold text-[11px] text-[#7a4b00]">
                  $
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Cartoon Shop Front with Striped Awning */}
      <div className="rounded-[34px] border border-[#1d2433]/15 bg-[#f7ebd0] shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden">
        {/* Striped Scalloped Awning */}
        <div className="relative bg-[#e2552d] border-b-[3.5px] border-[#1d2433]">
          <div
            aria-hidden="true"
            className="h-14 w-full"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #e2552d 0px, #e2552d 44px, #fbf4e4 44px, #fbf4e4 88px)',
            }}
          />
          {/* Wooden Shop Signboard */}
          <div className="absolute inset-0 flex items-center justify-center px-4">
            <div className="rounded-2xl border border-[#1d2433]/15 bg-[#7a4e26] px-6 py-2 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex items-center gap-2.5 text-[#fff6dc]">
              <Store className="w-6 h-6 text-[#f7c948]" aria-hidden="true" />
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-none">
                Kedai Kancil
              </h1>
            </div>
          </div>
          {/* Scalloped Trim */}
          <div
            aria-hidden="true"
            className="h-3 w-full border-t-2 border-[#1d2433]/25"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #b83b2a 0px, #b83b2a 44px, #e9d9b7 44px, #e9d9b7 88px)',
            }}
          />
        </div>

        {/* Interior Header: Tok Penyu + Speech Bubble + Today's Deal Chalkboard */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center bg-gradient-to-b from-[#fff7e3] to-[#f4e3bd]">
          {/* Tok Penyu Shopkeeper & Speech Bubble */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-4">
            <div className="shrink-0 flex flex-col items-center">
              <div className="rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/40 p-2 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
                <TokPenyuSVG size={118} mood={tokMood} />
              </div>
              <span className="mt-1.5 rounded-lg border border-[#1d2433]/15 bg-[#2f8f4e] px-2.5 py-0.5 font-display font-extrabold text-xs text-[#fbf4e4]">
                Tok Penyu
              </span>
            </div>

            <div className="flex-1 space-y-3 w-full">
              <div
                role="status"
                aria-live="polite"
                className={`relative rounded-3xl border border-[#1d2433]/15 p-4 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] ${
                  tokMood === 'sorry'
                    ? 'bg-[#ffe8dc]'
                    : tokMood === 'happy'
                      ? 'bg-[#e7f7ec]'
                      : 'bg-[#fffdf7]'
                }`}
              >
                <p className="font-display font-bold text-base sm:text-lg text-[#1d2433] leading-snug">
                  “{tokSpeech}”
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm font-extrabold text-[#1d2433]">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 bg-[#f7c948] px-3 py-1 shadow-[0_1px_3px_rgba(29,36,51,0.12)] tabular-nums">
                  <Coins className="w-4 h-4 text-[#7a4b00]" aria-hidden="true" />
                  <span>{currentCoins} coins available</span>
                </span>
                <span className="text-xs font-bold text-[#1d2433]/70">
                  Earn 1 coin for every 10 points!
                </span>
              </div>
            </div>
          </div>

          {/* Chalkboard: Today's Deal (20% off) */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-[6px] border-[#7a4e26] bg-[#223d31] p-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] text-[#fbf4e4] space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#fbf4e4]/35 pb-2">
                <span className="inline-flex items-center gap-1.5 font-display font-extrabold text-lg text-[#f7c948]">
                  <Tag className="w-4 h-4" aria-hidden="true" />
                  Today’s Deal
                </span>
                <span className="rounded-lg border border-[#f7c948] bg-[#e2552d] px-2 py-0.5 text-[11px] font-extrabold text-[#fffdf7]">
                  20% OFF
                </span>
              </div>

              {dealItem ? (
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl border-2 border-[#fbf4e4]/35 bg-[#fbf4e4] flex items-center justify-center shrink-0">
                    <ShopItemIcon icon={dealItem.icon} size={52} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-display font-extrabold text-lg leading-tight truncate">
                      {dealItem.name}
                    </p>
                    <p className="text-xs font-bold text-[#fbf4e4]/80 line-clamp-2 leading-snug">
                      {dealItem.description}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums">
                        <span className="line-through text-[#fbf4e4]/55 text-xs">
                          {dealItem.price}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#f7c948]">
                          <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                          {dealItem.effectivePrice}
                        </span>
                      </span>

                      {dealItem.owned ? (
                        <button
                          type="button"
                          onClick={() => void handleToggleEquip(dealItem)}
                          disabled={busyItemId === dealItem.id}
                          className="rounded-xl border border-[#1d2433]/15 bg-[#2f8f4e] px-3 py-1 font-display font-extrabold text-xs text-[#fbf4e4] cursor-pointer hover:bg-[#38a45b]"
                        >
                          {dealItem.equipped ? 'Equipped' : 'Equip'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleBuy(dealItem)}
                          disabled={busyItemId === dealItem.id}
                          className="rounded-xl border border-[#1d2433]/15 bg-[#f7c948] px-3 py-1 font-display font-extrabold text-xs text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)] cursor-pointer hover:bg-[#ffda6e] active:translate-y-[1px]"
                        >
                          {busyItemId === dealItem.id ? 'Buying...' : 'Grab Deal'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-[#fbf4e4]/75 py-3 text-center">
                  No deal chalked up today — check back tomorrow!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Wooden-Sign Category Tabs */}
        <div className="px-5 sm:px-7 py-4 border-y border-[#1d2433]/10 bg-[#b88652]">
          <div
            role="tablist"
            aria-label="Shop item categories"
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    audioEngine.playClick();
                    setActiveCategory(tab.key);
                  }}
                  className={`relative rounded-xl border border-[#1d2433]/15 px-4 py-2 font-display font-extrabold text-sm cursor-pointer transition-all ${
                    active
                      ? 'bg-[#e8a317] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] -translate-y-0.5'
                      : 'bg-[#7a4e26] text-[#fff4d6] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#8d5c2f]'
                  }`}
                >
                  {/* Tiny nail dots for wooden sign feel */}
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#1d2433]/45"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#1d2433]/45"
                  />
                  <span className="px-2">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Shop Shelves & Item Cards */}
        <div className="p-5 sm:p-7 bg-[#efe0be]">
          {loading ? (
            <p className="py-12 text-center font-display font-bold text-lg text-[#1d2433]/75">
              Tok Penyu is arranging the shelves...
            </p>
          ) : error ? (
            <p role="alert" className="py-8 text-center font-bold text-[#e2552d]">
              {error}
            </p>
          ) : filteredItems.length === 0 ? (
            <p className="py-10 text-center font-display font-bold text-base text-[#1d2433]/70">
              This shelf is empty right now — check another category!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-7">
              {filteredItems.map((item) => {
                const busy = busyItemId === item.id;
                return (
                  <div key={item.id} className="flex flex-col">
                    <article
                      className={`relative flex-1 rounded-2xl border border-[#1d2433]/15 p-4 flex flex-col justify-between gap-3 transition-transform ${
                        item.equipped
                          ? 'bg-[#e9f8ee] shadow-[0_5px_0_#2f8f4e]'
                          : 'bg-[#fffdf7] shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]'
                      }`}
                    >
                      {item.isDeal && (
                        <span className="absolute -top-3 right-3 inline-flex items-center gap-1 rounded-lg border border-[#1d2433]/15 bg-[#e2552d] px-2 py-0.5 text-[10px] font-extrabold text-[#fbf4e4] shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          20% OFF
                        </span>
                      )}

                      <div className="flex items-start gap-3.5">
                        <div className="w-20 h-20 rounded-2xl border-2 border-[#1d2433]/20 bg-[#fbf4e4] flex items-center justify-center shrink-0">
                          <ShopItemIcon icon={item.icon} size={64} />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <h2 className="font-display font-extrabold text-lg text-[#1d2433] leading-tight">
                            {item.name}
                          </h2>
                          <p className="text-xs font-semibold text-[#1d2433]/75 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t-2 border-dashed border-[#1d2433]/15 flex items-center justify-between gap-2">
                        {/* Price Tag */}
                        <div className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm tabular-nums text-[#7a4b00]">
                          {item.owned ? (
                            <span className="text-[#2f8f4e] text-xs uppercase tracking-wide">
                              Owned
                            </span>
                          ) : item.effectivePrice === 0 ? (
                            <span className="text-[#2f8f4e] text-sm uppercase">
                              Free
                            </span>
                          ) : (
                            <>
                              <Coins className="w-4 h-4 text-[#e8a317] fill-[#f7c948]" aria-hidden="true" />
                              {item.isDeal && (
                                <span className="line-through text-[#1d2433]/40 text-xs">
                                  {item.price}
                                </span>
                              )}
                              <span>{item.effectivePrice}</span>
                            </>
                          )}
                        </div>

                        {/* Buy / Equip / Equipped Button */}
                        {item.owned ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleEquip(item)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 px-4 py-1.5 font-display font-extrabold text-xs shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] cursor-pointer active:translate-y-[1px] ${
                              item.equipped
                                ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                                : 'bg-[#0f7c8c] text-[#fbf4e4] hover:bg-[#1391a3]'
                            }`}
                          >
                            {item.equipped ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                Equipped
                              </>
                            ) : busy ? (
                              'Saving...'
                            ) : (
                              'Equip'
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleBuy(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1d2433]/15 bg-[#f7c948] text-[#1d2433] px-4 py-1.5 font-display font-extrabold text-xs shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] hover:bg-[#ffd866] active:translate-y-[1px] cursor-pointer disabled:opacity-60"
                          >
                            <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                            {busy ? 'Buying...' : 'Buy'}
                          </button>
                        )}
                      </div>
                    </article>

                    {/* Wooden shelf ledge underneath each card */}
                    <div
                      aria-hidden="true"
                      className="h-3 mx-1 rounded-b-lg border-x-[2.5px] border-b border-[#1d2433]/10 bg-[#8f5b2e]"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Wardrobe Panel on the Shop Page */}
      {catalog && (
        <WardrobePanel
          displayName={user.displayName}
          items={catalog.items}
          equippedHat={catalog.equipped.hat}
          equippedOutfit={catalog.equipped.outfit}
          equippedCover={catalog.equipped.cover}
          equippedStickers={catalog.equipped.stickers}
          busyItemId={busyItemId}
          onToggleEquip={(item) => void handleToggleEquip(item)}
        />
      )}
    </section>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Coins, Shirt, Sparkles, Tag } from 'lucide-react';
import type { ShopCategory, ShopItemDTO, ShopResponseDTO } from '../../types/journey';
import {
  ChunkyButton,
  PaperCard,
  RibbonHeader,
  SpeechBubble,
  WoodenSignTab,
} from '../ui';
import { ShopItemIcon, ShopkeeperSVG, SleepingCatSVG } from '../art';
import { useCountUp } from '../../hooks/useCountUp';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { audioEngine } from '../../utils/audio';

interface ShopViewProps {
  coins: number;
  shopData: ShopResponseDTO | null;
  loading: boolean;
  onRefreshShop: () => Promise<void>;
  onBuyItem: (item: ShopItemDTO) => Promise<{ ok: boolean; message: string }>;
  onOpenWardrobe: () => void;
}

type ShopCategoryFilter = 'all' | ShopCategory;

const CATEGORY_TABS: Array<{ id: ShopCategoryFilter; label: string }> = [
  { id: 'all', label: 'All Shelves' },
  { id: 'hats', label: 'Hats' },
  { id: 'outfits', label: 'Outfits' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'covers', label: 'Passport covers' },
];

const IDLE_GREETINGS = [
  'Nice weather today! What would you like?',
  'Selamat datang to Kedai Kancil! Check the chalkboard for today’s special!',
  'Every 10 quest points puts 1 shiny coin into your pouch!',
  'Hats and outfits dress your explorer on the map and leaderboard!',
];

const COIN_SHOWER_DROPS = [
  { left: '8%', delay: 0, rot: 140 },
  { left: '16%', delay: 0.08, rot: -110 },
  { left: '25%', delay: 0.04, rot: 200 },
  { left: '34%', delay: 0.14, rot: -180 },
  { left: '43%', delay: 0.02, rot: 160 },
  { left: '52%', delay: 0.1, rot: -145 },
  { left: '61%', delay: 0.06, rot: 220 },
  { left: '70%', delay: 0.16, rot: -160 },
  { left: '79%', delay: 0.03, rot: 185 },
  { left: '88%', delay: 0.12, rot: -130 },
  { left: '94%', delay: 0.07, rot: 170 },
];

export const ShopView: React.FC<ShopViewProps> = ({
  coins,
  shopData,
  loading,
  onRefreshShop,
  onBuyItem,
  onOpenWardrobe,
}) => {
  const reducedMotion = useReducedMotion();
  const animatedCoins = useCountUp(coins, 450);

  const [categoryFilter, setCategoryFilter] = useState<ShopCategoryFilter>('all');
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [customBubble, setCustomBubble] = useState<string | null>(null);
  const [shopkeeperHappy, setShopkeeperHappy] = useState(false);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [showCoinShower, setShowCoinShower] = useState(false);

  useEffect(() => {
    void onRefreshShop();
  }, [onRefreshShop]);

  const items = shopData?.items || [];
  const dailyDealItem = useMemo(
    () => items.find((i) => i.isDailyDeal) || items[0] || null,
    [items]
  );

  const filteredItems = useMemo(() => {
    if (categoryFilter === 'all') return items;
    return items.filter((item) => item.category === categoryFilter);
  }, [categoryFilter, items]);

  const activeSpeech = customBubble || IDLE_GREETINGS[greetingIndex % IDLE_GREETINGS.length];

  const handleTapShopkeeper = () => {
    audioEngine.playClick();
    setCustomBubble(null);
    setGreetingIndex((prev) => (prev + 1) % IDLE_GREETINGS.length);
  };

  const handleSelectCategory = (cat: ShopCategoryFilter) => {
    setCategoryFilter(cat);
    const catMessages: Record<ShopCategoryFilter, string> = {
      all: 'Nice weather today! What would you like?',
      hats: 'Try a straw sun hat or royal songkok for your travels!',
      outfits: 'Fresh batik shirts and ranger vests straight from the tailor!',
      stickers: 'Decorate your passport pages with durian, hibiscus, and roti canai!',
      covers: 'Give your passport a gleaming Malaysian cover!',
    };
    setCustomBubble(catMessages[cat]);
  };

  const handlePurchase = async (item: ShopItemDTO) => {
    setBuyingId(item.id);
    try {
      const res = await onBuyItem(item);
      if (res.ok) {
        setShopkeeperHappy(true);
        setCustomBubble(
          `Terima kasih! ${item.name} is yours—head to your Wardrobe to equip it!`
        );
        if (!reducedMotion) {
          setShowCoinShower(true);
          window.setTimeout(() => setShowCoinShower(false), 1400);
        }
        window.setTimeout(() => setShopkeeperHappy(false), 1800);
      } else {
        audioEngine.playWrong();
        setShopkeeperHappy(false);
        setCustomBubble(res.message);
      }
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div className="relative max-w-[1260px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Coin-Shower Celebration Overlay */}
      <AnimatePresence>
        {showCoinShower && !reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            {COIN_SHOWER_DROPS.map((drop, idx) => (
              <motion.div
                key={idx}
                initial={{ y: -40, opacity: 1, rotate: 0, scale: 0.9 }}
                animate={{ y: '105vh', opacity: 0.25, rotate: drop.rot, scale: 1.15 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.25, delay: drop.delay, ease: 'easeIn' }}
                style={{ left: drop.left }}
                className="absolute top-0 w-9 h-9 rounded-full border border-[#1d2433]/15 bg-[#e8a317] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] flex items-center justify-center font-display font-extrabold text-sm text-[#1d2433]"
              >
                $
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Shop Header */}
      <div className="flex flex-col items-center text-center">
        <RibbonHeader
          title="Kedai Kancil"
          subtitle="Malaysia's cosiest roadside souvenir shop. Earn 1 coin for every 10 quest points!"
          tone="orange"
        />
      </div>

      {/* Cartoon Striped-Awning Shopfront + Shopkeeper + Daily Deal Chalkboard */}
      <section className="rounded-[28px] border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden">
        {/* Striped Shop Awning & Scalloped Valance */}
        <div className="border-b border-[#1d2433]/10">
          <div className="h-9 w-full awning-stripes-teal flex items-center justify-center">
            <span className="px-4 py-0.5 rounded-full border border-[#1d2433]/15 bg-[#fbf4e4] font-display font-extrabold text-xs text-[#1d2433] shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
              KEDAI KANCIL · SOUVENIR BAZAAR
            </span>
          </div>
          <div
            aria-hidden="true"
            className="h-3 bg-[#fbf4e4] border-t-2 border-[#1d2433]/20 flex justify-around px-2"
          >
            {Array.from({ length: 18 }).map((_, idx) => (
              <span
                key={idx}
                className="w-7 h-2.5 rounded-b-full border-b-2 border-x border-[#1d2433]/25 bg-[#fbf4e4]"
              />
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center paper-grain">
          {/* Left: Shopkeeper behind counter + Speech Bubble */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-4">
            <button
              type="button"
              onClick={handleTapShopkeeper}
              title="Tap shopkeeper to chat"
              className="shrink-0 flex flex-col items-center cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-2xl p-1"
            >
              <ShopkeeperSVG
                size={122}
                happy={shopkeeperHappy}
                className="transition-transform group-hover:scale-105"
              />
              {/* Wooden Shop Counter Ledge */}
              <div className="w-32 h-4 -mt-2 rounded-xl border border-[#1d2433]/15 bg-[#d9b27c] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]" />
            </button>

            <div className="flex-1 space-y-3 w-full">
              <SpeechBubble speaker="Pak Cik Kancil · Shopkeeper" tailPosition="left">
                {activeSpeech}
              </SpeechBubble>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1d2433]/15 bg-[#e8a317] px-4 py-2 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
                  <Coins className="w-5 h-5 text-[#1d2433]" />
                  <span className="font-display font-extrabold text-lg text-[#1d2433] tabular-nums">
                    {animatedCoins} Coins
                  </span>
                </div>

                <ChunkyButton
                  size="sm"
                  variant="teal"
                  icon={<Shirt className="w-4 h-4" />}
                  onClick={onOpenWardrobe}
                >
                  Open Wardrobe
                </ChunkyButton>

                <div className="hidden sm:block ml-auto">
                  <SleepingCatSVG size={62} />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Little Wooden-Framed Chalkboard with Today's Discounted Item */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border-[6px] border-[#9c6b3b] outline outline-[2.5px] outline-[#1d2433] bg-[#243731] text-[#fbf4e4] p-4 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] relative">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[#fbf4e4]/30">
                <span className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm text-[#e8a317]">
                  <Tag className="w-4 h-4" />
                  Today&apos;s Chalkboard Deal
                </span>
                {dailyDealItem && (
                  <span className="px-2 py-0.5 rounded-lg bg-[#e2552d] text-[#fbf4e4] font-display font-extrabold text-xs">
                    -{dailyDealItem.discountPercent}% OFF
                  </span>
                )}
              </div>

              {dailyDealItem ? (
                <div className="mt-3 flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl border-2 border-[#fbf4e4]/30 bg-[#fbf4e4]/10 flex items-center justify-center shrink-0">
                    <ShopItemIcon icon={dailyDealItem.icon} size={54} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-extrabold text-base text-[#fbf4e4] truncate">
                      {dailyDealItem.name}
                    </p>
                    <p className="text-xs text-[#fbf4e4]/75 line-clamp-2 mt-0.5">
                      {dailyDealItem.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="font-display font-extrabold text-lg text-[#e8a317]">
                          {dailyDealItem.effectivePrice} Coins
                        </span>
                        <span className="text-xs line-through text-[#fbf4e4]/55">
                          {dailyDealItem.price}
                        </span>
                      </div>

                      {dailyDealItem.owned ? (
                        <span className="text-xs font-extrabold text-[#8fd3f4]">
                          Owned ✓
                        </span>
                      ) : (
                        <ChunkyButton
                          size="sm"
                          variant="gold"
                          disabled={buyingId === dailyDealItem.id}
                          onClick={() => void handlePurchase(dailyDealItem)}
                        >
                          {buyingId === dailyDealItem.id ? 'Buying...' : 'Grab Deal'}
                        </ChunkyButton>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="py-5 text-center text-xs text-[#fbf4e4]/75">
                  Writing today&apos;s chalkboard specials...
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Wooden-Sign Category Tabs */}
      <nav
        aria-label="Shop categories"
        className="flex flex-wrap items-center justify-center gap-3"
      >
        {CATEGORY_TABS.map((tab) => (
          <WoodenSignTab
            key={tab.id}
            label={tab.label}
            active={categoryFilter === tab.id}
            onClick={() => handleSelectCategory(tab.id)}
          />
        ))}
      </nav>

      {/* Wooden Shelf Grid of Item Cards */}
      {loading && items.length === 0 ? (
        <PaperCard className="py-12 text-center font-display font-bold text-lg">
          Stocking Kedai Kancil shelves...
        </PaperCard>
      ) : filteredItems.length === 0 ? (
        <PaperCard className="py-12 text-center space-y-2">
          <p className="font-display font-extrabold text-xl text-[#1d2433]">
            This shelf is empty right now
          </p>
          <p className="text-sm text-[#1d2433]/75">
            Check another wooden sign tab or ask an Admin to stock new items!
          </p>
        </PaperCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => {
            const canAfford = coins >= item.effectivePrice;
            const awning =
              idx % 3 === 0 ? 'teal' : idx % 3 === 1 ? 'orange' : 'jungle';

            return (
              <div key={item.id} className="flex flex-col">
                <PaperCard
                  awningVariant={awning}
                  interactive
                  className="flex-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative flex items-center justify-center h-28 rounded-2xl bg-[#8fd3f4]/25 border border-[#1d2433]/15 mb-3.5 overflow-hidden">
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-[#2f8f4e]/15" />
                      {item.isDailyDeal && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg border border-[#1d2433]/15 bg-[#e2552d] text-[#fbf4e4] font-display font-extrabold text-[11px] shadow-[0_1px_3px_rgba(29,36,51,0.12)]">
                          Deal -{item.discountPercent}%
                        </span>
                      )}
                      <div className="relative z-10 transition-transform duration-200 hover:scale-105">
                        <ShopItemIcon icon={item.icon} size={74} />
                      </div>
                    </div>

                    <p className="text-xs font-extrabold text-[#0f7c8c] capitalize">
                      {item.category === 'covers' ? 'Passport cover' : item.category.slice(0, -1)}
                    </p>
                    <h3 className="font-display font-extrabold text-lg text-[#1d2433] leading-snug">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[#1d2433]/80 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t-2 border-[#1d2433]/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 font-display font-extrabold text-base text-[#1d2433] tabular-nums">
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#e8a317] border border-[#1d2433]/15 text-[10px]"
                      >
                        ★
                      </span>
                      <span>{item.effectivePrice} Coins</span>
                      {item.isDailyDeal && (
                        <span className="text-xs line-through text-[#1d2433]/45">
                          {item.price}
                        </span>
                      )}
                    </div>

                    {item.owned ? (
                      <ChunkyButton
                        size="sm"
                        variant="teal"
                        icon={<Check className="w-3.5 h-3.5" />}
                        onClick={onOpenWardrobe}
                      >
                        {item.equipped ? 'Equipped' : 'In Wardrobe'}
                      </ChunkyButton>
                    ) : (
                      <ChunkyButton
                        size="sm"
                        variant={canAfford ? 'gold' : 'cream'}
                        disabled={buyingId === item.id}
                        icon={<Sparkles className="w-3.5 h-3.5" />}
                        onClick={() => void handlePurchase(item)}
                      >
                        {buyingId === item.id
                          ? 'Buying...'
                          : canAfford
                          ? 'Buy'
                          : `Need ${item.effectivePrice - coins}`}
                      </ChunkyButton>
                    )}
                  </div>
                </PaperCard>
                {/* Wooden Shelf Plank Accent under each card */}
                <div
                  aria-hidden="true"
                  className="mx-3 h-2.5 rounded-b-xl border-x-[2.5px] border-b border-[#1d2433]/10 bg-[#d9b27c] shadow-[0_3px_0_rgba(29,36,51,0.2)]"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

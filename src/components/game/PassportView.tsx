import React, { useState } from 'react';
import { Shirt, Sparkles } from 'lucide-react';
import type { JourneyDestinationDTO, JourneyResponseDTO } from '../../types/journey';
import {
  HAT_SWATCHES,
  LandmarkId,
  SHIRT_SWATCHES,
} from '../../data/travelData';
import {
  BadgeMedal,
  ChunkyButton,
  PaperCard,
  ProgressRing,
  RibbonHeader,
  SpeechBubble,
  XPBar,
} from '../ui';
import {
  KancilMascot,
  KancilPose,
  LandmarkIllustration,
  PlayerAvatar,
  ShopItemIcon,
} from '../art';
import { audioEngine } from '../../utils/audio';

interface PassportViewProps {
  journey: JourneyResponseDTO;
  onUpdateProfile: (payload: {
    name?: string;
    hatColor?: string;
    shirtColor?: string;
  }) => void;
  onSelectDestination: (dest: JourneyDestinationDTO) => void;
  onOpenWardrobe: () => void;
  onSignOut: () => void;
}

const POSES: Array<{ id: KancilPose; label: string }> = [
  { id: 'waving', label: 'Waving' },
  { id: 'pointing', label: 'Pointing' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'cheering', label: 'Cheering' },
  { id: 'sleeping', label: 'Sleeping' },
];

export const PassportView: React.FC<PassportViewProps> = ({
  journey,
  onUpdateProfile,
  onSelectDestination,
  onOpenWardrobe,
  onSignOut,
}) => {
  const [kancilPose, setKancilPose] = useState<KancilPose>('waving');

  const { traveller, stats, destinations, ownedItems } = journey;
  const equippedCover = traveller.equipped.cover;
  const equippedStickers = traveller.equipped.stickers;

  const passportCoverTheme =
    equippedCover === 'petronas-cover'
      ? 'bg-[#0f7c8c] text-[#fbf4e4]'
      : equippedCover === 'wau-bulan-cover'
      ? 'bg-[#e2552d] text-[#fbf4e4]'
      : equippedCover === 'rainforest-cover'
      ? 'bg-[#2f8f4e] text-[#fbf4e4]'
      : 'bg-[#e9c893] text-[#1d2433]';

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col items-center text-center">
        <RibbonHeader
          title="Traveller's Passport"
          subtitle="Admire your passport cover, stickers, landmark stamps, and keepsakes."
          tone="teal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-6">
          <PaperCard awningVariant="orange" awningLabel="Traveller Profile & Outfit">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/30 p-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] shrink-0">
                <PlayerAvatar
                  hatColor={traveller.hatColor}
                  shirtColor={traveller.shirtColor}
                  equippedHat={traveller.equipped.hat}
                  equippedOutfit={traveller.equipped.outfit}
                  size={116}
                />
              </div>

              <div className="flex-1 w-full space-y-3">
                <label className="block">
                  <span className="text-xs font-extrabold text-[#1d2433]/75">
                    Traveller Name
                  </span>
                  <input
                    type="text"
                    maxLength={24}
                    value={traveller.name}
                    onChange={(e) => onUpdateProfile({ name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-[#ffffff] px-3 py-1.5 font-display font-bold text-base text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                </label>

                <XPBar
                  xp={stats.xp}
                  level={stats.level}
                  xpIntoLevel={stats.xpIntoLevel}
                  xpPerLevel={stats.xpPerLevel}
                />

                <div className="flex items-center justify-between text-xs font-extrabold text-[#1d2433]/80 pt-1 tabular-nums">
                  <span>{stats.coins} Coins · {stats.points} pts</span>
                  <span>{ownedItems.length} Wardrobe Items</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t-2 border-[#1d2433]/10 space-y-4">
              <div>
                <p className="font-display font-bold text-sm text-[#1d2433] mb-2">
                  Base Hat Colour
                </p>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {HAT_SWATCHES.map((swatch) => {
                    const active = traveller.hatColor.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        aria-label={`Set hat colour to ${swatch.label}`}
                        title={swatch.label}
                        onClick={() => {
                          audioEngine.playClick();
                          onUpdateProfile({ hatColor: swatch.hex });
                        }}
                        style={{ backgroundColor: swatch.hex }}
                        className={`w-9 h-9 rounded-full border border-[#1d2433]/15 transition-transform cursor-pointer ${
                          active
                            ? 'scale-110 ring-3 ring-[#0f7c8c] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                            : 'hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="font-display font-bold text-sm text-[#1d2433] mb-2">
                  Base Shirt Colour
                </p>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {SHIRT_SWATCHES.map((swatch) => {
                    const active = traveller.shirtColor.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        aria-label={`Set shirt colour to ${swatch.label}`}
                        title={swatch.label}
                        onClick={() => {
                          audioEngine.playClick();
                          onUpdateProfile({ shirtColor: swatch.hex });
                        }}
                        style={{ backgroundColor: swatch.hex }}
                        className={`w-9 h-9 rounded-full border border-[#1d2433]/15 transition-transform cursor-pointer ${
                          active
                            ? 'scale-110 ring-3 ring-[#e2552d] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                            : 'hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <ChunkyButton
                  size="sm"
                  variant="teal"
                  icon={<Shirt className="w-4 h-4" />}
                  onClick={onOpenWardrobe}
                >
                  Open Wardrobe
                </ChunkyButton>

                {traveller.isLoggedIn && (
                  <ChunkyButton size="sm" variant="cream" onClick={onSignOut}>
                    Log Out
                  </ChunkyButton>
                )}
              </div>
            </div>
          </PaperCard>

          <PaperCard awningVariant="jungle" awningLabel="Travel Companion">
            <div className="flex items-center gap-3">
              <KancilMascot pose={kancilPose} size={110} className="shrink-0" />
              <SpeechBubble speaker="Sang Kancil" tailPosition="left" className="flex-1">
                {kancilPose === 'sleeping'
                  ? 'Zzz... dreaming of crispy kaya toast after a long walk...'
                  : kancilPose === 'cheering'
                  ? 'Woohoo! You look great in that explorer outfit!'
                  : kancilPose === 'thinking'
                  ? 'Hmm... which Malaysian landmark should we sketch next?'
                  : kancilPose === 'pointing'
                  ? 'Right that way! Adventure waits down the Penang-to-Melaka trail!'
                  : `Hello, ${traveller.name}! Tap a pose below to see me stretch my hooves!`}
              </SpeechBubble>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {POSES.map((p) => (
                <ChunkyButton
                  key={p.id}
                  size="sm"
                  variant={kancilPose === p.id ? 'gold' : 'cream'}
                  onClick={() => setKancilPose(p.id)}
                >
                  {p.label}
                </ChunkyButton>
              ))}
            </div>
          </PaperCard>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Decorated Passport Cover Frame + Stickers */}
          <div
            className={`relative rounded-[28px] border border-[#1d2433]/15 p-4 sm:p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] ${passportCoverTheme}`}
          >
            {/* Passport Cover Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
              <div className="flex items-center gap-3">
                {equippedCover && (
                  <div className="rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] p-1">
                    <ShopItemIcon icon={equippedCover} size={38} />
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-extrabold tracking-widest opacity-85">
                    OFFICIAL PASSPORT BOOK
                  </p>
                  <p className="font-display font-extrabold text-lg">
                    {equippedCover
                      ? equippedCover.replace(/-/g, ' ')
                      : 'Classic Malaysian Cream Cover'}
                  </p>
                </div>
              </div>

              {/* Equipped Stickers Row */}
              <div className="flex items-center gap-2">
                {equippedStickers.length > 0 ? (
                  equippedStickers.map((s, idx) => (
                    <div
                      key={`${s}-${idx}`}
                      className={`p-1 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_1px_3px_rgba(29,36,51,0.12)] ${
                        idx % 2 === 0 ? '-rotate-6' : 'rotate-6'
                      }`}
                      title={`Sticker: ${s.replace(/-/g, ' ')}`}
                    >
                      <ShopItemIcon icon={s} size={34} />
                    </div>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={onOpenWardrobe}
                    className="px-3 py-1 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] text-[#1d2433] font-display font-bold text-xs cursor-pointer hover:bg-[#e8a317]"
                  >
                    + Add Stickers
                  </button>
                )}
              </div>
            </div>

            <PaperCard>
              <div className="flex items-center justify-between gap-4 pb-3 border-b-2 border-[#1d2433]/10">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                    Landmark Stamp Collection
                  </h3>
                  <p className="text-sm text-[#1d2433]/75">
                    Click any stamp medal to teleport to that landmark.
                  </p>
                </div>
                <ProgressRing percent={stats.totalPercentExplored} size={62} strokeWidth={6} />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-5">
                {destinations.map((dest) => (
                  <BadgeMedal
                    key={dest.id}
                    title={dest.badgeTitle}
                    subtitle={dest.state}
                    unlocked={dest.completed}
                    icon={<LandmarkIllustration id={dest.id as LandmarkId} size={32} />}
                    onClick={() => {
                      audioEngine.playOpen();
                      onSelectDestination(dest);
                    }}
                  />
                ))}
              </div>
            </PaperCard>
          </div>

          <PaperCard>
            <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#1d2433]/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#e8a317]" />
                <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                  Kedai Kancil Keepsakes
                </h3>
              </div>
              <ChunkyButton size="sm" variant="cream" onClick={onOpenWardrobe}>
                Manage Wardrobe
              </ChunkyButton>
            </div>

            {ownedItems.length === 0 ? (
              <p className="text-sm font-semibold text-[#1d2433]/70 py-6 text-center">
                Your keepsake shelf is ready! Earn coins from quests and visit Kedai Kancil.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4">
                {ownedItems.map((item) => (
                  <div
                    key={item.itemId}
                    className="rounded-2xl border border-[#1d2433]/15 bg-[#ffffff]/70 p-3 flex flex-col items-center text-center shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]"
                  >
                    <ShopItemIcon icon={item.icon} size={56} />
                    <p className="font-display font-bold text-sm text-[#1d2433] mt-2 leading-tight">
                      {item.name}
                    </p>
                    <p className="text-[11px] font-semibold text-[#0f7c8c] mt-0.5">
                      {item.equipped ? 'Equipped ✓' : 'Owned'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </PaperCard>
        </div>
      </div>
    </div>
  );
};

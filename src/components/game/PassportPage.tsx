import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Clock,
  Edit3,
  Flame,
  Lock,
  Medal,
  Percent,
  Star,
  Target,
} from 'lucide-react';
import {
  fetchPassportData,
  updatePassportDisplayName,
  type AuthUserDTO,
  type PassportDataDTO,
} from '../../utils/authApi';
import type { LandmarkId } from '../../data/travelData';
import { LandmarkIllustration, PlayerAvatar, ShopItemIcon } from '../art';
import { BadgeMedal, ChunkyButton, PaperCard, RibbonHeader } from '../ui';
import { getBadgeAccentColor, getBadgeIconNode } from './BadgeIcon';
import { MelakaSouvenirIllustration, resolveMelakaSceneKey } from './MelakaScenes';
import { ExtraSouvenirIllustration, resolveExtraSceneKey } from './CityScenes';
import {
  NewCitySouvenirIllustration,
  resolveDestinationCardSceneKey,
  resolveNewCitySceneKey,
} from './NewCityScenes';
import {
  EastCoastBorneoSouvenirIllustration,
  resolveEastCoastBorneoCardKey,
  resolveEastCoastBorneoSceneKey,
} from './EastCoastBorneoScenes';
import { audioEngine } from '../../utils/audio';
import { getXpProgress } from '../../utils/levelProgress';
import { PassportPostcardsSection } from './PassportPostcardsSection';
import { TripPlannerSection } from './TripPlannerSection';

interface PassportPageProps {
  user: AuthUserDTO;
  onUserUpdated: (user: AuthUserDTO) => void;
  onToast: (title: string, message: string, tone?: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

function resolveStampArtwork(name: string): LandmarkId {
  const lower = name.toLowerCase();
  if (lower.includes('kek lok si')) return 'kek-lok-si';
  if (lower.includes('penang hill')) return 'penang-hill';
  if (lower.includes('george town') || lower.includes('penang') || lower.includes('armenian')) {
    return 'penang-shophouses';
  }
  if (lower.includes('famosa')) return 'a-famosa';
  if (lower.includes('christ church') || lower.includes('dutch square') || lower.includes('melaka')) {
    return 'christ-church';
  }
  if (lower.includes('merdeka') || lower.includes('abdul samad')) return 'merdeka-square';
  return 'petronas-towers';
}

function formatSouvenirTime(sec: number): string {
  const clamped = Math.max(0, Math.round(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

const STAMP_ROTATIONS = ['-rotate-6', 'rotate-3', '-rotate-3'];
const STAMP_INK_PALETTES = [
  'border-[#2f8f4e] text-[#2f8f4e]',
  'border-[#0f7c8c] text-[#0f7c8c]',
  'border-[#e2552d] text-[#e2552d]',
];

// Passport cover colours match the Kedai Kancil cover artwork
const COVER_COLOURS: Record<string, string> = {
  'classic-teal-cover': '#0f7c8c',
  'twin-towers-cover': '#1d2c4d',
  'petronas-cover': '#1d2c4d',
  'melaka-red-cover': '#b83b2a',
  'wau-bulan-cover': '#b83b2a',
  'rainforest-cover': '#2f8f4e',
};

export const PassportPage: React.FC<PassportPageProps> = ({
  user,
  onUserUpdated,
  onToast,
}) => {
  const [passport, setPassport] = useState<PassportDataDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayNameInput, setDisplayNameInput] = useState(user.displayName);
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setDisplayNameInput(user.displayName);
  }, [user.displayName]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void fetchPassportData()
      .then((data) => {
        if (!active) return;
        setPassport(data);
        setDisplayNameInput(data.profile.displayName);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load your travel passport.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = displayNameInput.trim();
    if (cleaned.length < 2 || cleaned.length > 40) {
      onToast(
        'Invalid Display Name',
        'Display name must be between 2 and 40 characters.',
        'sunset'
      );
      return;
    }

    setSavingName(true);
    try {
      const updatedUser = await updatePassportDisplayName(cleaned);
      audioEngine.playCorrect();
      onUserUpdated(updatedUser);
      setPassport((prev) =>
        prev
          ? {
              ...prev,
              profile: {
                ...prev.profile,
                displayName: updatedUser.displayName,
              },
            }
          : prev
      );
      onToast(
        'Passport Updated',
        `Your traveller name is now "${updatedUser.displayName}".`,
        'jungle'
      );
    } catch (err) {
      onToast(
        'Update Failed',
        err instanceof Error ? err.message : 'Could not update display name.',
        'sunset'
      );
    } finally {
      setSavingName(false);
    }
  };

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl border border-[#1d2433]/15 paper-grain p-8 text-center font-display font-extrabold text-lg shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
          Opening your WanderQuest MY passport book...
        </div>
      </section>
    );
  }

  if (error || !passport) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <PaperCard awningVariant="orange" awningLabel="Passport Desk">
          <p className="text-center font-bold text-[#e2552d] py-6">
            {error ?? 'Passport details unavailable.'}
          </p>
        </PaperCard>
      </section>
    );
  }

  const { profile, stamps, badges, souvenirs = [] } = passport;
  const collectedStamps = stamps.filter((s) => s.stamped).length;
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const unlockedSouvenirsCount = souvenirs.filter((s) => s.unlocked).length;
  const xpInfo = getXpProgress(profile.xp);

  return (
    <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex justify-center">
        <RibbonHeader
          title="Explorer Passport"
          subtitle={`${profile.displayName} · Lv.${xpInfo.level} ${xpInfo.title} · ${collectedStamps}/${stamps.length} Stamps`}
          tone="teal"
        />
      </div>

      {/* Top Stats Strip: Points, Rank, Accuracy */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fbf4e4] p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl border border-[#1d2433]/15 bg-[#e8a317] flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 text-[#1d2433]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#1d2433]/65 uppercase tracking-wide">
              Total Points
            </p>
            <p className="font-display font-extrabold text-3xl text-[#1d2433] tabular-nums">
              {profile.totalPoints}
            </p>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fbf4e4] p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl border border-[#1d2433]/15 bg-[#8fd3f4] flex items-center justify-center shrink-0">
            <Medal className="w-6 h-6 text-[#1d2433]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#1d2433]/65 uppercase tracking-wide">
              Malaysia Rank
            </p>
            <p className="font-display font-extrabold text-3xl text-[#1d2433] tabular-nums">
              #{profile.rank}
            </p>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#1d2433]/15 bg-[#fbf4e4] p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl border border-[#1d2433]/15 bg-[#2f8f4e] flex items-center justify-center shrink-0">
            <Percent className="w-6 h-6 text-[#fbf4e4]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#1d2433]/65 uppercase tracking-wide">
              Answer Accuracy
            </p>
            <p className="font-display font-extrabold text-3xl text-[#1d2433] tabular-nums">
              {profile.accuracyPercent}%
            </p>
            <p className="text-[11px] font-bold text-[#1d2433]/65">
              {profile.correctAttempts} / {profile.totalAttempts} attempts
            </p>
          </div>
        </div>
      </div>

      {/* Two-Page Passport Book: Profile/Name Editor + Ink Stamp Slots */}
      <div
        className="rounded-[32px] border border-[#1d2433]/15 p-4 sm:p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] transition-colors duration-500"
        style={{ backgroundColor: COVER_COLOURS[user.equipped?.cover ?? ''] ?? '#0f7c8c' }}
      >
        <div className="relative grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-[#1d2433]/15 paper-grain overflow-hidden">
          {/* Spine Shadow */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-[38%] w-5 bg-gradient-to-r from-[#1d2433]/10 via-[#1d2433]/20 to-[#1d2433]/10 pointer-events-none"
          />

          {/* Left Passport Page: Identity + Edit Display Name Form */}
          <div className="lg:col-span-5 p-6 sm:p-7 border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-[#1d2433]/20 flex flex-col justify-between gap-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-[#0f7c8c]">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                MALAYSIA EXPLORER BOOKLET
              </span>

              <div className="relative rounded-3xl border border-[#1d2433]/15 bg-[#8fd3f4]/35 p-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]">
                <PlayerAvatar
                  hatColor="#e8a317"
                  shirtColor="#0f7c8c"
                  size={96}
                  equippedHat={user.equipped?.hat ?? null}
                  equippedOutfit={user.equipped?.outfit ?? null}
                />
              </div>

              {(user.equipped?.stickers?.length ?? 0) > 0 && (
                <div
                  className="flex flex-wrap items-center justify-center gap-1.5"
                  aria-label="Passport stickers from Kedai Kancil"
                >
                  {user.equipped!.stickers.map((sticker, idx) => (
                    <span
                      key={sticker}
                      className="inline-flex"
                      style={{ transform: `rotate(${idx % 2 === 0 ? -8 : 7}deg)` }}
                    >
                      <ShopItemIcon icon={sticker} size={40} />
                    </span>
                  ))}
                </div>
              )}

              <div className="w-full space-y-2">
                <h2 className="font-display font-extrabold text-2xl text-[#1d2433]">
                  {profile.displayName}
                </h2>
                <p className="text-xs font-bold text-[#1d2433]/75 flex items-center justify-center gap-2 flex-wrap">
                  <span>@{profile.username}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Lv.{xpInfo.level} {xpInfo.title}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#e2552d] font-extrabold">
                    <Flame className="w-3.5 h-3.5 fill-[#e8a317]" aria-hidden="true" />
                    {profile.streakDays}d streak
                  </span>
                </p>
                <div className="max-w-[230px] mx-auto pt-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#0f7c8c] tabular-nums">
                    <span>{xpInfo.xp} XP</span>
                    <span>
                      {xpInfo.isMaxLevel
                        ? 'Max Rank!'
                        : `${xpInfo.nextLevelMinXp} XP next`}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full border border-[#1d2433]/15 bg-[#e9dcc0] overflow-hidden">
                    <div
                      className="h-full bg-[#2f8f4e] transition-all duration-300"
                      style={{ width: `${xpInfo.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => void handleSaveDisplayName(e)}
              className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-4 space-y-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]"
            >
              <label
                htmlFor="passport-display-name"
                className="flex items-center gap-1.5 text-xs font-extrabold text-[#1d2433]"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#0f7c8c]" aria-hidden="true" />
                Edit Display Name
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="passport-display-name"
                  type="text"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  minLength={2}
                  maxLength={40}
                  required
                  className="flex-1 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] px-3 py-2 text-sm font-bold text-[#1d2433] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                  placeholder="Enter display name"
                />
                <ChunkyButton
                  type="submit"
                  size="sm"
                  variant="jungle"
                  disabled={savingName}
                >
                  {savingName ? 'Saving...' : 'Save'}
                </ChunkyButton>
              </div>
            </form>
          </div>

          {/* Right Passport Page: Destination Stamp Slots */}
          <div className="lg:col-span-7 p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433] flex items-center gap-2">
                <Target className="w-5 h-5 text-[#2f8f4e]" aria-hidden="true" />
                Destination Ink Stamps
              </h3>
              <span className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
                {collectedStamps} of {stamps.length} collected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stamps.map((slot, idx) => {
                const rotation = STAMP_ROTATIONS[idx % STAMP_ROTATIONS.length];
                const inkClass = STAMP_INK_PALETTES[idx % STAMP_INK_PALETTES.length];
                const artwork = resolveStampArtwork(slot.name);
                // Newer destinations (Langkawi, Ipoh, Borneo...) use their own scene art
                const stampSceneKey = resolveDestinationCardSceneKey(slot.name);
                const stampBorneoKey = stampSceneKey ? null : resolveEastCoastBorneoCardKey(slot.name);

                return (
                  <div
                    key={slot.destinationId}
                    className="rounded-2xl border-2 border-[#1d2433]/20 bg-[#fffdf7]/70 p-4 flex flex-col items-center justify-center text-center min-h-[205px]"
                  >
                    {slot.stamped ? (
                      <div
                        className={`w-36 h-36 rounded-full border-[3.5px] ${inkClass} bg-[#fbf4e4]/95 shadow-[0_3px_0_rgba(29,36,51,0.18)] flex flex-col items-center justify-center p-2 ${rotation}`}
                      >
                        <div className="w-30 h-30 rounded-full border-2 border-dashed border-current flex flex-col items-center justify-center px-1.5">
                          {stampSceneKey ? (
                            <span className="block w-11 h-11 rounded-full overflow-hidden border-2 border-current">
                              <NewCitySouvenirIllustration sceneKey={stampSceneKey} attractionName={slot.name} />
                            </span>
                          ) : stampBorneoKey ? (
                            <span className="block w-11 h-11 rounded-full overflow-hidden border-2 border-current">
                              <EastCoastBorneoSouvenirIllustration sceneKey={stampBorneoKey} attractionName={slot.name} />
                            </span>
                          ) : (
                            <LandmarkIllustration id={artwork} size={40} />
                          )}
                          <span className="font-display font-extrabold text-xs leading-tight mt-0.5">
                            {slot.name}
                          </span>
                          <span className="text-[10px] font-extrabold inline-flex items-center gap-0.5 mt-0.5">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            STAMPED
                          </span>
                          {slot.stampedAt && (
                            <span className="text-[9px] font-bold opacity-80">
                              {new Date(slot.stampedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="w-36 h-36 rounded-full border-2 border-dashed border-[#1d2433]/35 bg-[#f2e8cf]/65 flex flex-col items-center justify-center px-3 text-[#1d2433]/60">
                        <span className="font-display font-extrabold text-sm leading-tight">
                          {slot.name}
                        </span>
                        <span className="text-[11px] font-bold mt-0.5">{slot.state}</span>
                        <span className="mt-2 rounded-full border border-[#1d2433]/25 bg-[#fbf4e4] px-2 py-0.5 text-[10px] font-extrabold tabular-nums">
                          {slot.challengesSolved}/{slot.challengesTotal} solved
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Badge Collection Grid */}
      <PaperCard awningVariant="orange" awningLabel="Explorer Honours">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-extrabold text-2xl text-[#1d2433] flex items-center gap-2">
              <Award className="w-6 h-6 text-[#e8a317]" aria-hidden="true" />
              Badge Collection
            </h3>
            <span className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
              {unlockedBadgesCount} / {badges.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-2xl border-[2.5px] p-4 flex items-center gap-4 transition-colors ${
                  badge.unlocked
                    ? 'border-[#1d2433] bg-[#fffdf7] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                    : 'border-[#1d2433]/25 bg-[#f1e7cf]/75 opacity-75'
                }`}
              >
                <div className="shrink-0">
                  <BadgeMedal
                    title={badge.name}
                    unlocked={badge.unlocked}
                    compact
                    accentColor={getBadgeAccentColor(badge.icon)}
                    icon={getBadgeIconNode(badge.icon, 'w-5 h-5')}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-base text-[#1d2433] leading-tight">
                    {badge.name}
                  </p>
                  <p className="text-xs font-semibold text-[#1d2433]/75 mt-1 leading-snug">
                    {badge.description}
                  </p>
                  <p className="text-[11px] font-extrabold mt-1.5 text-[#0f7c8c]">
                    {badge.unlocked && badge.earnedAt
                      ? `Unlocked ${new Date(badge.earnedAt).toLocaleDateString()}`
                      : 'Locked — keep exploring!'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PaperCard>

      {/* Collectible Souvenirs Section */}
      {souvenirs.length > 0 && (
        <PaperCard awningVariant="teal" awningLabel="Souvenir Album">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-extrabold text-2xl text-[#1d2433] flex items-center gap-2">
                <Star className="w-6 h-6 text-[#e8a317] fill-[#e8a317]" aria-hidden="true" />
                Souvenirs
              </h3>
              <span className="text-xs font-extrabold text-[#0f7c8c] tabular-nums">
                {unlockedSouvenirsCount} / {souvenirs.length} collected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {souvenirs.map((card) => {
                const melakaSceneKey = resolveMelakaSceneKey(card.attractionName);
                const extraSceneKey = melakaSceneKey
                  ? null
                  : resolveExtraSceneKey(card.attractionName);
                const newCitySceneKey =
                  melakaSceneKey || extraSceneKey
                    ? null
                    : resolveNewCitySceneKey(card.attractionName);
                const borneoSceneKey =
                  melakaSceneKey || extraSceneKey || newCitySceneKey
                    ? null
                    : resolveEastCoastBorneoSceneKey(card.attractionName);
                const fallbackArt = resolveStampArtwork(card.attractionName);
                return (
                  <article
                    key={card.attractionId}
                    className={`rounded-2xl border-[2.5px] overflow-hidden flex flex-col transition-all ${
                      card.unlocked
                        ? 'border-[#1d2433] bg-[#fffdf7] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                        : 'border-[#1d2433]/25 bg-[#ebe2cb] opacity-65 grayscale'
                    }`}
                  >
                    <div className="relative h-28 w-full border-b-2 border-[#1d2433]/20 bg-[#dfeaf0] flex items-center justify-center overflow-hidden">
                      {melakaSceneKey ? (
                        <MelakaSouvenirIllustration
                          sceneKey={melakaSceneKey}
                          attractionName={card.attractionName}
                        />
                      ) : extraSceneKey ? (
                        <ExtraSouvenirIllustration
                          sceneKey={extraSceneKey}
                          attractionName={card.attractionName}
                        />
                      ) : newCitySceneKey ? (
                        <NewCitySouvenirIllustration
                          sceneKey={newCitySceneKey}
                          attractionName={card.attractionName}
                        />
                      ) : borneoSceneKey ? (
                        <EastCoastBorneoSouvenirIllustration
                          sceneKey={borneoSceneKey}
                          attractionName={card.attractionName}
                        />
                      ) : (
                        <LandmarkIllustration id={fallbackArt} size={82} />
                      )}
                      {!card.unlocked && (
                        <div className="absolute inset-0 bg-[#1d2433]/35 flex items-center justify-center">
                          <span className="w-9 h-9 rounded-full border-2 border-[#fbf4e4] bg-[#1d2433]/75 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-[#fbf4e4]" aria-hidden="true" />
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 flex flex-col flex-1 justify-between gap-2">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display font-extrabold text-sm text-[#1d2433] leading-tight">
                            {card.attractionName}
                          </h4>
                          <span className="text-[10px] font-extrabold text-[#0f7c8c] shrink-0">
                            {card.state}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#1d2433]/75 mt-1 leading-snug">
                          {card.unlocked
                            ? card.funFact
                            : 'Complete this attraction’s hidden-object hunt to unlock this souvenir card.'}
                        </p>
                      </div>

                      {card.unlocked && (
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1d2433]/12 text-[11px] font-extrabold tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[#0f7c8c]">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            Best {formatSouvenirTime(card.bestTimeSec ?? 0)}
                          </span>
                          <span
                            className="inline-flex items-center gap-0.5"
                            aria-label={`${card.bestStars ?? 1} out of 3 stars`}
                          >
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`w-3.5 h-3.5 ${
                                  n <= (card.bestStars ?? 1)
                                    ? 'fill-[#e8a317] text-[#1d2433]'
                                    : 'text-[#1d2433]/25'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </PaperCard>
      )}

      {/* AI Travel Postcards */}
      <PassportPostcardsSection stamps={stamps} onToast={onToast} />

      {/* Real-Trip Planner */}
      <TripPlannerSection onToast={onToast} />
    </section>
  );
};

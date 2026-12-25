import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, LogIn, MapPin, Search, Sparkles } from 'lucide-react';
import type { LandmarkId } from '../../data/travelData';
import {
  ChunkyButton,
  PaperCard,
  RibbonHeader,
  SpeechBubble,
} from '../ui';
import {
  HeroPanorama,
  KancilMascot,
  LandmarkIllustration,
} from '../art';
import { audioEngine } from '../../utils/audio';
import { usePlacePhotos } from '../../hooks/usePlacePhotos';
import { LandingHeroPhotos, type HeroPhotoSlide } from './LandingHeroPhotos';
import { fetchPublicDestinations, type PublicDestinationItem } from '../../utils/authApi';

interface LandingPageProps {
  isLoggedIn: boolean;
  travellerName: string;
  xp: number;
  level: number;
  onStartRegister: () => void;
  onStartLogin: () => void;
  onContinueJourney: () => void;
}

const STATE_CHIPS = [
  'All',
  'Penang',
  'Melaka',
  'Kuala Lumpur',
  'Selangor',
  'Sabah',
  'Sarawak',
  'Perak',
  'Kelantan',
] as const;

const COMING_SOON_BLURBS: Record<string, string> = {
  Selangor: 'Batu Caves rainbow steps and royal Klang trails are coming soon.',
  Sabah: 'Mount Kinabalu cloud trails and Borneo hornbill sanctuaries are being sketched by Kancil.',
  Sarawak: 'Kuching riverside boardwalks and Sarawak longhouse quests are arriving in the next chapter.',
  Perak: 'Ipoh limestone caves and Royal Belum rainforest trails are next on our drafting desk.',
  Kelantan: 'Wau Bulan kite workshops and colourful Kota Bharu markets are coming soon.',
};

const LATEST_NEWS = [
  {
    kicker: 'First Trails Ready',
    date: 'Phase 1',
    title: 'George Town, Melaka City & KL Seeded',
    summary:
      'Explore three iconic Malaysian cities and nine real heritage attractions stored securely in Cloud SQL.',
    tone: 'orange' as const,
  },
  {
    kicker: 'Secure Passport',
    date: 'Foundation',
    title: 'Protected Server Sessions',
    summary:
      'Every explorer account uses strong password rules, bcrypt hashing, and HttpOnly server sessions.',
    tone: 'teal' as const,
  },
  {
    kicker: 'Coming Next',
    date: 'Phase 2',
    title: 'Interactive Map & Quests',
    summary:
      'Next up: live landmark challenges, passport ink stamps, badges, and Kancil’s souvenir shop.',
    tone: 'jungle' as const,
  },
];

function resolveLandmarkArtwork(name: string): LandmarkId | null {
  const lower = name.toLowerCase();
  if (lower.includes('george town') || lower.includes('penang')) return 'penang-shophouses';
  if (lower.includes('melaka')) return 'a-famosa';
  if (lower.includes('kuala lumpur')) return 'petronas-towers';
  return null;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isLoggedIn,
  travellerName,
  xp,
  level,
  onStartRegister,
  onStartLogin,
  onContinueJourney,
}) => {
  const [destinations, setDestinations] = useState<PublicDestinationItem[]>([]);
  const placePhotos = usePlacePhotos();
  const heroSlides = useMemo<HeroPhotoSlide[]>(
    () =>
      destinations.flatMap((dest) => {
        const photo = placePhotos.destinations[String(dest.id)];
        return photo ? [{ key: String(dest.id), name: dest.name, state: dest.state, photo }] : [];
      }),
    [destinations, placePhotos]
  );
  const [loadingDestinations, setLoadingDestinations] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedState, setSelectedState] = useState<string>('All');
  const [kancilWaveNote, setKancilWaveNote] = useState(false);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const stateSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    void fetchPublicDestinations()
      .then((list) => {
        if (active) setDestinations(list);
      })
      .catch(() => {
        if (active) setDestinations([]);
      })
      .finally(() => {
        if (active) setLoadingDestinations(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return destinations.slice(0, 4);
    return destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q)
    );
  }, [destinations, searchQuery]);

  const carouselDestinations = useMemo(() => {
    if (selectedState === 'All') return destinations;
    return destinations.filter(
      (d) => d.state.toLowerCase() === selectedState.toLowerCase()
    );
  }, [destinations, selectedState]);

  const scrollCarousel = (direction: -1 | 1) => {
    audioEngine.playClick();
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: direction * 320,
      behavior: 'smooth',
    });
  };

  const handleSuggestionPick = (dest: PublicDestinationItem) => {
    audioEngine.playOpen();
    setSearchQuery(dest.name);
    setSearchFocused(false);
    setSelectedState(dest.state);
    stateSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-14 sm:space-y-16 pb-6">
      {/* 1. HERO: real destination photo slideshow over the illustrated panorama */}
      <section className="relative min-h-[580px] sm:min-h-[630px] flex items-center justify-center px-4 sm:px-6 py-14 border-b border-[#1d2433]/10 overflow-hidden">
        <HeroPanorama onKancilClick={() => setKancilWaveNote((prev) => !prev)} />
        {/* Real destination photos cover the illustration once they load (offline: illustration stays) */}
        <LandingHeroPhotos
          slides={heroSlides}
          onKancilClick={() => setKancilWaveNote((prev) => !prev)}
        />

        {kancilWaveNote && (
          <div className="hidden sm:block absolute bottom-36 right-[14%] z-20 max-w-[220px]">
            <SpeechBubble speaker="Sang Kancil" tailPosition="bottom">
              Jom! Tap &ldquo;{isLoggedIn ? 'Continue your journey' : 'Start your adventure'}&rdquo; to begin!
            </SpeechBubble>
          </div>
        )}

        <div className="relative z-20 w-full max-w-2xl mx-auto text-center">
          <div className="paper-grain rounded-[28px] border border-[#1d2433]/15 bg-[#fbf4e4]/92 backdrop-blur-md px-6 py-8 sm:px-10 sm:py-9 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
            <h1 className="font-display font-extrabold text-[clamp(2.35rem,4.5vw,3.75rem)] leading-[1.08] tracking-tight text-[#1d2433] text-balance">
              WanderQuest MY
            </h1>
            <p className="mt-2.5 text-base sm:text-lg font-bold text-[#0f7c8c] text-balance">
              Jom jalan-jalan! Explore Malaysia, one quest at a time
            </p>

            {/* Rounded Search Bar with live destination suggestions */}
            <div className="relative mt-6 max-w-lg mx-auto text-left">
              <div className="relative">
                <Search
                  className="w-5 h-5 text-[#1d2433]/60 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => {
                    window.setTimeout(() => setSearchFocused(false), 160);
                  }}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Where do you want to go?"
                  aria-label="Where do you want to go?"
                  className="w-full rounded-full border border-[#1d2433]/15 bg-[#ffffff] pl-11 pr-5 py-3 text-sm sm:text-base font-bold text-[#1d2433] placeholder:text-[#1d2433]/50 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                />
              </div>

              {searchFocused && (
                <div
                  role="listbox"
                  aria-label="Destination suggestions"
                  className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden z-30"
                >
                  {loadingDestinations ? (
                    <p className="px-4 py-3 text-sm font-bold text-[#1d2433]/65">
                      Looking up destinations...
                    </p>
                  ) : searchSuggestions.length === 0 ? (
                    <p className="px-4 py-3 text-sm font-bold text-[#1d2433]/70">
                      No stops match &ldquo;{searchQuery}&rdquo; yet — check our Pick a State carousel below!
                    </p>
                  ) : (
                    searchSuggestions.slice(0, 5).map((dest) => (
                      <button
                        key={dest.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSuggestionPick(dest);
                        }}
                        className="w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#e8a317]/25 transition-colors border-b border-[#1d2433]/10 last:border-b-0 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="font-display font-extrabold text-sm text-[#1d2433] truncate">
                            {dest.name}
                          </p>
                          <p className="text-xs font-semibold text-[#1d2433]/70 truncate">
                            {dest.shortDescription}
                          </p>
                        </div>
                        <span className="text-xs font-extrabold text-[#0f7c8c] whitespace-nowrap shrink-0">
                          {dest.state}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col items-center gap-3">
              {isLoggedIn ? (
                <>
                  <ChunkyButton
                    size="lg"
                    variant="jungle"
                    icon={<Compass className="w-5 h-5" />}
                    onClick={onContinueJourney}
                  >
                    Continue your journey
                  </ChunkyButton>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1d2433]/80 tabular-nums">
                    Welcome back, {travellerName} · Level {level} · {xp} XP
                  </p>
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <ChunkyButton
                    size="lg"
                    variant="orange"
                    icon={<Sparkles className="w-5 h-5" />}
                    onClick={onStartRegister}
                  >
                    Start your adventure
                  </ChunkyButton>
                  <ChunkyButton
                    size="lg"
                    variant="cream"
                    icon={<LogIn className="w-5 h-5" />}
                    onClick={onStartLogin}
                  >
                    Log in
                  </ChunkyButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. LATEST NEWS: 3 Small Storybook Notice Cards */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col items-center text-center">
          <RibbonHeader
            title="Latest News"
            subtitle="Fresh trail dispatches from Kancil's field notebook."
            tone="teal"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LATEST_NEWS.map((item) => (
            <PaperCard
              key={item.title}
              awningVariant={item.tone}
              interactive
              className="flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-bold text-[#0f7c8c]">
                  {item.kicker} · {item.date}
                </p>
                <h3 className="font-display font-extrabold text-xl text-[#1d2433] mt-1 leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-[#1d2433]/80 mt-2 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            </PaperCard>
          ))}
        </div>
      </section>

      {/* 3. PICK A STATE: Filter Chips + Seeded PostgreSQL Destinations Carousel */}
      <section
        ref={stateSectionRef}
        className="max-w-[1220px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-24"
      >
        <div className="flex flex-col items-center text-center gap-4">
          <RibbonHeader
            title="Pick a State"
            subtitle="Explore our seeded Malaysian cities and their three signature attractions."
            tone="orange"
          />

          <div className="flex flex-wrap items-center justify-center gap-2">
            {STATE_CHIPS.map((state) => {
              const active = selectedState === state;
              const hasStops =
                state === 'All' ||
                destinations.some((d) => d.state.toLowerCase() === state.toLowerCase());

              return (
                <button
                  key={state}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedState(state);
                    if (carouselRef.current) {
                      carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                    }
                  }}
                  className={`px-4 py-1.5 rounded-2xl border border-[#1d2433]/15 font-display font-bold text-sm shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-all cursor-pointer active:translate-y-[1px] active:shadow-[0_1px_3px_rgba(29,36,51,0.12)] whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#e8a317] text-[#1d2433]'
                      : 'bg-[#fbf4e4] text-[#1d2433] hover:bg-[#fff9ec]'
                  }`}
                >
                  {state}
                  {!hasStops && (
                    <span className="ml-1.5 text-[11px] font-extrabold text-[#e2552d]">
                      · Soon
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative">
          {carouselDestinations.length > 0 && (
            <div className="flex justify-end gap-2 mb-3">
              <ChunkyButton
                size="sm"
                variant="cream"
                aria-label="Slide carousel left"
                icon={<ChevronLeft className="w-4 h-4" />}
                onClick={() => scrollCarousel(-1)}
              >
                Prev
              </ChunkyButton>
              <ChunkyButton
                size="sm"
                variant="cream"
                aria-label="Slide carousel right"
                icon={<ChevronRight className="w-4 h-4" />}
                onClick={() => scrollCarousel(1)}
              >
                Next
              </ChunkyButton>
            </div>
          )}

          {loadingDestinations ? (
            <PaperCard>
              <p className="text-sm font-bold text-[#1d2433]/75 text-center py-4">
                Loading Malaysian destinations...
              </p>
            </PaperCard>
          ) : carouselDestinations.length > 0 ? (
            <div
              ref={carouselRef}
              className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
            >
              {carouselDestinations.map((dest, idx) => {
                const awning = idx % 3 === 0 ? 'teal' : idx % 3 === 1 ? 'orange' : 'jungle';
                const artworkId = resolveLandmarkArtwork(dest.name);
                return (
                  <div
                    key={dest.id}
                    className="snap-start shrink-0 w-[300px] sm:w-[340px]"
                  >
                    <PaperCard
                      awningVariant={awning}
                      awningLabel={dest.state}
                      interactive
                      className="h-full flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-28 rounded-2xl bg-[#8fd3f4]/25 border border-[#1d2433]/15 flex items-center justify-center mb-3">
                          {artworkId ? (
                            <LandmarkIllustration id={artworkId} size={74} />
                          ) : (
                            <MapPin className="w-10 h-10 text-[#0f7c8c]" />
                          )}
                        </div>
                        <h3 className="font-display font-extrabold text-xl text-[#1d2433] leading-snug">
                          {dest.name}
                        </h3>
                        <p className="text-sm text-[#1d2433]/80 mt-1.5 leading-relaxed">
                          {dest.shortDescription}
                        </p>

                        {dest.attractions.length > 0 && (
                          <ul className="mt-3 pt-2.5 border-t border-[#1d2433]/12 space-y-1 text-xs font-bold text-[#1d2433]/80">
                            {dest.attractions.map((attr) => (
                              <li key={attr.id} className="flex items-start gap-1.5">
                                <span className="text-[#2f8f4e]">•</span>
                                <span>{attr.name}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t-2 border-[#1d2433]/10 flex justify-end">
                        <ChunkyButton
                          size="sm"
                          variant="jungle"
                          onClick={isLoggedIn ? onContinueJourney : onStartRegister}
                        >
                          {isLoggedIn ? 'Open Map' : 'Join to Explore'}
                        </ChunkyButton>
                      </div>
                    </PaperCard>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="max-w-lg mx-auto relative">
              <PaperCard awningVariant="jungle" className="relative overflow-visible">
                <div className="absolute -top-3 -right-3 rotate-6 rounded-2xl border border-[#1d2433]/15 bg-[#e8a317] px-4 py-1.5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] z-10">
                  <span className="font-display font-extrabold text-sm text-[#1d2433]">
                    Coming soon!
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <KancilMascot pose="thinking" size={112} className="shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold text-[#0f7c8c]">
                      {selectedState} Trail
                    </p>
                    <h3 className="font-display font-extrabold text-xl text-[#1d2433] mt-0.5">
                      {selectedState} Quests Are On the Way
                    </h3>
                    <p className="text-sm text-[#1d2433]/80 mt-1.5 leading-relaxed">
                      {COMING_SOON_BLURBS[selectedState] ||
                        'Kancil is mapping new riverside villages and heritage landmarks here soon.'}
                    </p>
                  </div>
                </div>
              </PaperCard>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW TO PLAY: 3 Illustrated Steps with Kancil */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col items-center text-center">
          <RibbonHeader
            title="How to Play"
            subtitle="Three calm, storybook steps to build your Malaysian travel passport."
            tone="gold"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01. Travel',
              pose: 'pointing' as const,
              awning: 'teal' as const,
              title: 'Explore Malaysian Cities',
              body: 'Start in George Town, Melaka City, and Kuala Lumpur as you unlock each state along the peninsula.',
            },
            {
              step: '02. Complete quests',
              pose: 'thinking' as const,
              awning: 'orange' as const,
              title: 'Answer Field-Note Clues',
              body: 'Learn fun heritage facts at real landmarks and solve challenges to earn points and XP.',
            },
            {
              step: '03. Collect stamps',
              pose: 'cheering' as const,
              awning: 'jungle' as const,
              title: 'Unlock Badges & Ranks',
              body: 'Fill your travel passport with ink stamps and climb the Malaysian explorer leaderboard.',
            },
          ].map((card) => (
            <PaperCard key={card.step} awningVariant={card.awning} interactive>
              <div className="flex flex-col items-center text-center">
                <div className="w-32 h-32 rounded-3xl bg-[#8fd3f4]/25 border border-[#1d2433]/15 flex items-center justify-center mb-4">
                  <KancilMascot pose={card.pose} size={114} />
                </div>
                <p className="text-xs font-extrabold text-[#0f7c8c]">{card.step}</p>
                <h3 className="font-display font-extrabold text-xl text-[#1d2433] mt-0.5">
                  {card.title}
                </h3>
                <p className="text-sm text-[#1d2433]/80 mt-2 leading-relaxed">
                  {card.body}
                </p>
              </div>
            </PaperCard>
          ))}
        </div>
      </section>
    </div>
  );
};

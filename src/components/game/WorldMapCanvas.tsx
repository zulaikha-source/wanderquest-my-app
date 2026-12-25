import React, { useMemo, useState } from 'react';
import { Search, MapPin, Check, Compass } from 'lucide-react';
import {
  LANDMARK_STOPS,
  LandmarkStop,
  RegionName,
} from '../../data/travelData';
import {
  ChunkyButton,
  GlassPanel,
  ProgressRing,
  SpeechBubble,
  XPBar,
  BadgeMedal,
} from '../ui';
import {
  HornbillSVG,
  KancilMascot,
  LandmarkIllustration,
  PlayerAvatar,
  SleepingCatSVG,
  SwingingMonkeySVG,
  TrishawRiderSVG,
} from '../art';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { audioEngine } from '../../utils/audio';

interface WorldMapCanvasProps {
  completedStops: string[];
  xp: number;
  coins: number;
  hatColor: string;
  shirtColor: string;
  travellerName: string;
  onSelectLandmark: (stop: LandmarkStop) => void;
  onOpenPassport: () => void;
}

const REGIONS: Array<'All' | RegionName> = ['All', 'Penang', 'Selangor', 'Kuala Lumpur', 'Melaka'];

export const WorldMapCanvas: React.FC<WorldMapCanvasProps> = ({
  completedStops,
  xp,
  coins,
  hatColor,
  shirtColor,
  travellerName,
  onSelectLandmark,
  onOpenPassport,
}) => {
  const reducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'All' | RegionName>('All');
  const [kancilPatCount, setKancilPatCount] = useState(0);

  const xpPerLevel = 150;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const xpIntoLevel = xp % xpPerLevel;

  const completionPct = Math.round((completedStops.length / LANDMARK_STOPS.length) * 100);

  const nextStop = useMemo(
    () => LANDMARK_STOPS.find((s) => !completedStops.includes(s.id)) ?? LANDMARK_STOPS[0],
    [completedStops]
  );

  const filteredIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return new Set(
      LANDMARK_STOPS.filter((stop) => {
        const regionMatch = selectedRegion === 'All' || stop.region === selectedRegion;
        const textMatch =
          !q ||
          stop.name.toLowerCase().includes(q) ||
          stop.region.toLowerCase().includes(q) ||
          stop.tagline.toLowerCase().includes(q);
        return regionMatch && textMatch;
      }).map((s) => s.id)
    );
  }, [searchQuery, selectedRegion]);

  const kancilMessage = useMemo(() => {
    if (completedStops.length === LANDMARK_STOPS.length) {
      return `Hooray, ${travellerName}! Every Malaysian stamp is in your passport—shall we visit the shop?`;
    }
    if (kancilPatCount > 0 && kancilPatCount % 2 === 1) {
      return `Hehe! My scarf is tucked tight—tap waypoint #${nextStop.order} (${nextStop.name}) next!`;
    }
    return `Next stop: #${nextStop.order} ${nextStop.name} in ${nextStop.region}! Tap any signpost to explore.`;
  }, [completedStops.length, kancilPatCount, nextStop, travellerName]);

  // Curved path points linking waypoints 1..8
  const trailPathD = useMemo(() => {
    const pts = LANDMARK_STOPS.map((s) => `${s.mapX * 10},${s.mapY * 5.8}`);
    if (pts.length === 0) return '';
    let d = `M ${pts[0]}`;
    for (let i = 1; i < LANDMARK_STOPS.length; i++) {
      const prev = LANDMARK_STOPS[i - 1];
      const curr = LANDMARK_STOPS[i];
      const cx = ((prev.mapX + curr.mapX) / 2) * 10;
      const cy = ((prev.mapY + curr.mapY) / 2) * 5.8 - (i % 2 === 0 ? 28 : -28);
      d += ` Q ${cx},${cy} ${curr.mapX * 10},${curr.mapY * 5.8}`;
    }
    return d;
  }, []);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-5">
      {/* Big Illustrated World Canvas with HUD Panels */}
      <div className="relative rounded-[28px] border border-[#1d2433]/15 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] overflow-hidden bg-gradient-to-b from-[#8fd3f4] via-[#b8e6fa] to-[#fbf4e4] min-h-[660px] lg:min-h-[700px]">
        {/* Illustrated Sky, Hills, Straits Water & Foliage Backdrop */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          {/* Warm Sun */}
          <div className="absolute top-6 right-16 w-20 h-20 rounded-full bg-[#e8a317] border border-[#1d2433]/15 opacity-90 shadow-[0_0_0_10px_rgba(232,163,23,0.22)]" />

          {/* Drifting Clouds */}
          <svg
            viewBox="0 0 180 70"
            className={`absolute top-6 left-[8%] w-40 opacity-90 ${!reducedMotion ? 'animate-cloud-slow' : ''}`}
          >
            <path
              d="M25 54 H145 C158 54, 162 36, 148 33 C145 18, 124 14, 112 24 C100 10, 74 12, 68 27 C52 22, 34 32, 35 42 C20 42, 16 54, 25 54 Z"
              fill="#fbf4e4"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
          </svg>
          <svg
            viewBox="0 0 180 70"
            className={`absolute top-12 left-[52%] w-36 opacity-85 ${!reducedMotion ? 'animate-cloud-slower' : ''}`}
          >
            <path
              d="M25 54 H145 C158 54, 162 36, 148 33 C145 18, 124 14, 112 24 C100 10, 74 12, 68 27 C52 22, 34 32, 35 42 C20 42, 16 54, 25 54 Z"
              fill="#fbf4e4"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
          </svg>

          {/* Flying Hornbill across the sky */}
          <div className={`absolute top-10 left-0 ${!reducedMotion ? 'animate-hornbill' : 'left-[42%]'}`}>
            <HornbillSVG size={82} />
          </div>

          {/* Rolling Jungle Hills & Straits Teal Coastline SVG */}
          <svg
            viewBox="0 0 1000 580"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            {/* Distant misty hills */}
            <path
              d="M0 240 Q180 150 380 220 T760 190 T1000 225 L1000 580 L0 580 Z"
              fill="#58b371"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            {/* Main lush green landscape */}
            <path
              d="M0 290 Q210 215 440 275 T860 250 L1000 270 L1000 580 L0 580 Z"
              fill="#2f8f4e"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            {/* Cozy cream meadow clearing */}
            <path
              d="M90 360 Q280 280 510 340 T890 365 Q940 460 800 515 Q520 555 240 520 Q70 480 90 360 Z"
              fill="#d9ecc7"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            {/* Straits Teal winding sea along the south-west & south coast */}
            <path
              d="M0 445 Q130 490 280 465 T590 505 T1000 475 L1000 580 L0 580 Z"
              fill="#0f7c8c"
              stroke="#1d2433"
              strokeWidth="2.5"
            />
            {/* Gentle wave highlights */}
            <path
              d="M80 525 Q120 515 160 525 M370 545 Q420 534 470 545 M720 525 Q770 515 820 525"
              fill="none"
              stroke="#8fd3f4"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Dotted storybook travel path connecting the 8 stops */}
            <path
              d={trailPathD}
              fill="none"
              stroke="#fbf4e4"
              strokeWidth="7"
              strokeDasharray="12 12"
              strokeLinecap="round"
            />
            <path
              d={trailPathD}
              fill="none"
              stroke="#e2552d"
              strokeWidth="3"
              strokeDasharray="12 12"
              strokeLinecap="round"
            />
          </svg>

          {/* Swaying Palm / Jungle Trees */}
          <svg
            viewBox="0 0 80 100"
            className={`absolute bottom-[28%] left-[5%] w-16 ${!reducedMotion ? 'animate-leaf-sway' : ''}`}
          >
            <path d="M40 94 Q36 62 42 36" fill="none" stroke="#6d482b" strokeWidth="7" strokeLinecap="round" />
            <path d="M42 36 Q18 22 10 38 Q26 36 42 36 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2" />
            <path d="M42 36 Q66 20 72 36 Q56 35 42 36 Z" fill="#47aa65" stroke="#1d2433" strokeWidth="2" />
            <path d="M42 36 Q38 12 52 14 Q47 26 42 36 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2" />
          </svg>

          <svg
            viewBox="0 0 80 100"
            className={`hidden md:block absolute top-[28%] right-[6%] w-14 ${!reducedMotion ? 'animate-leaf-sway' : ''}`}
          >
            <path d="M40 94 Q44 62 39 36" fill="none" stroke="#6d482b" strokeWidth="7" strokeLinecap="round" />
            <path d="M39 36 Q18 22 12 36 Q26 35 39 36 Z" fill="#2f8f4e" stroke="#1d2433" strokeWidth="2" />
            <path d="M39 36 Q62 20 69 37 Q54 35 39 36 Z" fill="#47aa65" stroke="#1d2433" strokeWidth="2" />
          </svg>

          {/* Background Cartoon Cast */}
          {/* Swinging Monkey near Batu Caves */}
          <div className="hidden sm:block absolute top-[14%] left-[57%]">
            <SwingingMonkeySVG size={72} />
          </div>

          {/* Sleeping Cat near Penang Shophouses */}
          <div className="hidden sm:block absolute top-[62%] left-[21%]">
            <SleepingCatSVG size={66} />
          </div>

          {/* Trishaw Rider cruising along Melaka road */}
          <div className={`hidden sm:block absolute bottom-[18%] right-[22%] ${!reducedMotion ? 'animate-trishaw' : ''}`}>
            <TrishawRiderSVG size={102} />
          </div>
        </div>

        {/* Top Map Bar: Rounded Illustrated Search Bar & Region Filter */}
        <div className="relative z-20 px-4 pt-4 flex flex-col md:flex-row items-center justify-center gap-3">
          <div className="relative w-full max-w-md">
            <Search
              className="w-4 h-4 text-[#1d2433]/65 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Malaysian landmarks or regions..."
              aria-label="Search landmarks"
              className="w-full rounded-full border border-[#1d2433]/15 bg-[#fbf4e4]/95 pl-10 pr-4 py-2 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/50 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-[#fbf4e4]/90 border border-[#1d2433]/15 rounded-full p-1 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] overflow-x-auto max-w-full">
            {REGIONS.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedRegion(region);
                  }}
                  className={`px-3 py-1 rounded-full font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                      : 'text-[#1d2433] hover:bg-[#e8a317]/25'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Waypoints Layer (Desktop & Tablet Absolute Map Pins) */}
        <div className="relative z-10 w-full h-[460px] sm:h-[510px] mt-2">
          {LANDMARK_STOPS.map((stop) => {
            const isCompleted = completedStops.includes(stop.id);
            const isNext = nextStop.id === stop.id && !isCompleted;
            const isVisible = filteredIds.has(stop.id);

            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => {
                  audioEngine.playOpen();
                  onSelectLandmark(stop);
                }}
                style={{ left: `${stop.mapX}%`, top: `${stop.mapY}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-2xl ${
                  isVisible ? 'opacity-100 scale-100' : 'opacity-25 scale-90 pointer-events-none'
                }`}
              >
                {/* Numbered Waypoint Signpost */}
                <div
                  className={`relative flex flex-col items-center p-1.5 rounded-2xl border border-[#1d2433]/15 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] transition-transform duration-150 group-hover:-translate-y-1 group-hover:scale-105 ${
                    isCompleted
                      ? 'bg-[#e8a317]'
                      : isNext
                      ? 'bg-[#fbf4e4] ring-4 ring-[#e2552d]/35'
                      : 'bg-[#fbf4e4]'
                  }`}
                >
                  {/* Number badge */}
                  <span
                    className={`absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full border border-[#1d2433]/15 font-display font-extrabold text-xs flex items-center justify-center tabular-nums shadow-[0_1px_3px_rgba(29,36,51,0.12)] ${
                      isCompleted
                        ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                        : 'bg-[#e2552d] text-[#fbf4e4]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : stop.order}
                  </span>

                  <LandmarkIllustration id={stop.id} size={46} className="sm:w-14 sm:h-14" />
                </div>

                {/* Wooden Signpost Label */}
                <div className="mt-1 px-2.5 py-0.5 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] shadow-[0_1px_3px_rgba(29,36,51,0.12)] text-center max-w-[130px]">
                  <p className="font-display font-extrabold text-[11px] sm:text-xs text-[#1d2433] truncate">
                    {stop.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Floating Frosted-Glass Game HUD Panels (Image 3 layout inspiration) */}
        <div className="relative z-20 px-4 pb-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end pointer-events-none">
          {/* Left HUD: Current Quest + Kancil Mascot */}
          <div className="lg:col-span-5 pointer-events-auto">
            <GlassPanel
              title="Current Travel Quest"
              titleIcon={<Compass className="w-4 h-4 text-[#e2552d]" />}
            >
              <div className="flex items-center gap-3">
                <div className="shrink-0">
                  <KancilMascot
                    pose={completedStops.length === LANDMARK_STOPS.length ? 'cheering' : 'pointing'}
                    size={96}
                    onClick={() => {
                      audioEngine.playClick();
                      setKancilPatCount((c) => c + 1);
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2.5">
                  <SpeechBubble speaker="Sang Kancil" tailPosition="left">
                    {kancilMessage}
                  </SpeechBubble>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1d2433]/75 tabular-nums">
                      Stop #{nextStop.order} · +{nextStop.xpReward} XP · +{nextStop.coinReward} Coins
                    </span>
                    <ChunkyButton
                      size="sm"
                      variant="orange"
                      onClick={() => {
                        audioEngine.playOpen();
                        onSelectLandmark(nextStop);
                      }}
                    >
                      Explore Stop #{nextStop.order}
                    </ChunkyButton>
                  </div>
                </div>
              </div>
            </GlassPanel>
          </div>

          {/* Center-Spacer on Large Desktop so middle map stays open */}
          <div className="hidden lg:block lg:col-span-2" />

          {/* Right HUD: XP Bar, Badges, Completion Ring & Mini-Map */}
          <div className="lg:col-span-5 pointer-events-auto">
            <GlassPanel
              title={`${travellerName}'s Trail HUD`}
              titleIcon={<MapPin className="w-4 h-4 text-[#2f8f4e]" />}
            >
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenPassport();
                  }}
                  title="Customize traveller in Passport"
                  className="shrink-0 rounded-2xl bg-[#8fd3f4]/35 border border-[#1d2433]/15 p-1.5 hover:bg-[#8fd3f4]/55 transition-colors cursor-pointer"
                >
                  <PlayerAvatar hatColor={hatColor} shirtColor={shirtColor} size={68} />
                </button>

                <div className="flex-1 w-full space-y-2.5">
                  <XPBar
                    xp={xp}
                    level={level}
                    xpIntoLevel={xpIntoLevel}
                    xpPerLevel={xpPerLevel}
                  />

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {/* Collected Stamp Medals Preview */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {LANDMARK_STOPS.slice(0, 4).map((stop) => (
                        <BadgeMedal
                          key={stop.id}
                          title={stop.badgeTitle}
                          unlocked={completedStops.includes(stop.id)}
                          compact
                          icon={<LandmarkIllustration id={stop.id} size={22} />}
                          onClick={() => onSelectLandmark(stop)}
                        />
                      ))}
                      <span className="text-xs font-extrabold text-[#1d2433]/70 ml-1 tabular-nums">
                        {completedStops.length}/{LANDMARK_STOPS.length} stamps
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <ProgressRing percent={completionPct} size={54} strokeWidth={6} />
                      {/* Mini-Map Overview */}
                      <div
                        aria-label="Peninsula mini-map"
                        className="hidden sm:block relative w-16 h-14 rounded-xl border border-[#1d2433]/15 bg-[#8fd3f4]/50 overflow-hidden"
                      >
                        <svg viewBox="0 0 64 56" className="w-full h-full">
                          <path
                            d="M12 10 Q28 6 38 18 T52 46 Q34 52 24 38 T12 10 Z"
                            fill="#2f8f4e"
                            stroke="#1d2433"
                            strokeWidth="2"
                          />
                        </svg>
                        {LANDMARK_STOPS.map((stop) => (
                          <span
                            key={stop.id}
                            style={{ left: `${stop.mapX}%`, top: `${stop.mapY}%` }}
                            className={`absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${
                              completedStops.includes(stop.id)
                                ? 'bg-[#e8a317]'
                                : stop.id === nextStop.id
                                ? 'bg-[#e2552d] ring-2 ring-[#fbf4e4]'
                                : 'bg-[#fbf4e4]/80'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </div>
  );
};

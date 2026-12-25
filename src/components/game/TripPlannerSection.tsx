import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Compass,
  Copy,
  Loader2,
  MapPin,
  Sparkles,
  Utensils,
  Wallet,
} from 'lucide-react';
import { audioEngine } from '../../utils/audio';
import {
  fetchVisitedAttractions,
  generateRealTripPlan,
  type TripPlanResultDTO,
  type VisitedAttractionSummaryDTO,
} from '../../utils/stretchApi';
import { ChunkyButton, PaperCard } from '../ui';

interface TripPlannerSectionProps {
  onToast: (
    title: string,
    message: string,
    tone?: 'jungle' | 'teal' | 'gold' | 'sunset'
  ) => void;
}

const INTEREST_PRESETS = [
  'Heritage & History',
  'Street Food & Kopitiams',
  'Nature & Views',
  'Family Fun',
  'Local Markets & Crafts',
];

export const TripPlannerSection: React.FC<TripPlannerSectionProps> = ({
  onToast,
}) => {
  const [visited, setVisited] = useState<VisitedAttractionSummaryDTO[]>([]);
  const [loadingVisited, setLoadingVisited] = useState(true);
  const [days, setDays] = useState(3);
  const [budgetRm, setBudgetRm] = useState(900);
  const [interests, setInterests] = useState('Heritage & History, Street Food & Kopitiams');
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState<TripPlanResultDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingVisited(true);
    void fetchVisitedAttractions()
      .then((list) => {
        if (active) setVisited(list);
      })
      .catch(() => {
        if (active) setVisited([]);
      })
      .finally(() => {
        if (active) setLoadingVisited(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTogglePreset = (preset: string) => {
    audioEngine.playClick();
    const parts = interests
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === preset.toLowerCase());
    if (exists) {
      const next = parts.filter((p) => p.toLowerCase() !== preset.toLowerCase());
      setInterests(next.join(', '));
    } else {
      const next = [...parts, preset];
      setInterests(next.join(', ').slice(0, 200));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;

    setGenerating(true);
    setErrorMsg(null);
    audioEngine.playClick();

    try {
      const result = await generateRealTripPlan({
        days,
        budgetRm,
        interests: interests.trim(),
      });
      setPlan(result);
      audioEngine.playOpen();
      onToast(
        'Itinerary Ready!',
        `Built a ${result.daysRequested}-day Malaysia trip around your visited spots.`,
        'jungle'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not generate your travel itinerary.';
      setErrorMsg(msg);
      onToast('Trip Planner', msg, 'sunset');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyItinerary = async () => {
    if (!plan) return;
    const lines = [
      `${plan.tripTitle} (${plan.daysRequested} Days · Budget RM ${plan.budgetRm} · Est. RM ${plan.estimatedTotalRm})`,
      plan.summary,
      '',
      ...plan.days.flatMap((d) => [
        `Day ${d.dayNumber}: ${d.title} (${d.destination}) - Est. RM ${d.estimatedDayCostRm}`,
        `  Morning: ${d.morning}`,
        `  Afternoon: ${d.afternoon}`,
        `  Evening: ${d.evening}`,
        `  Makan Stop: ${d.foodSpot}`,
        '',
      ]),
      `Packing Tip: ${plan.packingTip}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      audioEngine.playCorrect();
      onToast('Copied!', 'Your day-by-day itinerary is copied to clipboard.', 'teal');
    } catch {
      onToast('Copy Failed', 'Clipboard permission unavailable in this browser.', 'sunset');
    }
  };

  return (
    <PaperCard awningVariant="jungle" awningLabel="Real-World Travel">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display font-extrabold text-2xl text-[#1d2433] flex items-center gap-2">
              <Compass className="w-6 h-6 text-[#2f8f4e]" aria-hidden="true" />
              Plan My Real Trip
            </h3>
            <p className="text-sm font-semibold text-[#1d2433]/75 max-w-2xl">
              Turn your in-game discoveries into a real-world Malaysian itinerary built
              around the attractions you visited.
            </p>
          </div>
          {plan && (
            <ChunkyButton
              size="sm"
              variant="cream"
              icon={<Copy className="w-4 h-4" />}
              onClick={() => void handleCopyItinerary()}
            >
              Copy Plan
            </ChunkyButton>
          )}
        </div>

        {/* Visited Attractions Context */}
        <div className="rounded-2xl border-2 border-[#1d2433]/20 bg-[#fffdf7] p-4 space-y-2">
          <p className="text-xs font-extrabold text-[#0f7c8c] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            {loadingVisited
              ? 'Checking attractions you visited in the game...'
              : visited.length > 0
                ? `${visited.length} visited in-game attractions will anchor your itinerary:`
                : 'No visited attractions recorded yet — explore the Map and solve a challenge or hotspot first.'}
          </p>
          {visited.length > 0 && (
            <p className="text-xs font-bold text-[#1d2433]/80 leading-relaxed">
              {visited.map((v) => `${v.name} (${v.destinationName})`).join(' · ')}
            </p>
          )}
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="planner-days"
              className="flex items-center gap-1.5 text-xs font-extrabold text-[#1d2433]"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0f7c8c]" aria-hidden="true" />
              Days (1–7)
            </label>
            <select
              id="planner-days"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full rounded-xl border border-[#1d2433]/15 bg-[#fffdf7] px-3 py-2.5 text-sm font-bold text-[#1d2433] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {d} {d === 1 ? 'Day' : 'Days'}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="planner-budget"
              className="flex items-center gap-1.5 text-xs font-extrabold text-[#1d2433]"
            >
              <Wallet className="w-3.5 h-3.5 text-[#2f8f4e]" aria-hidden="true" />
              Budget (RM)
            </label>
            <input
              id="planner-budget"
              type="number"
              min={100}
              max={25000}
              step={50}
              required
              value={budgetRm}
              onChange={(e) => setBudgetRm(Number(e.target.value))}
              className="w-full rounded-xl border border-[#1d2433]/15 bg-[#fffdf7] px-3 py-2.5 text-sm font-bold text-[#1d2433] tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
            />
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label
              htmlFor="planner-interests"
              className="flex items-center gap-1.5 text-xs font-extrabold text-[#1d2433]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#e8a317]" aria-hidden="true" />
              Interests
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="planner-interests"
                type="text"
                minLength={2}
                maxLength={200}
                required
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="e.g. street food, heritage, sunrise views"
                className="flex-1 rounded-xl border border-[#1d2433]/15 bg-[#fffdf7] px-3 py-2.5 text-sm font-bold text-[#1d2433] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
              />
              <ChunkyButton
                type="submit"
                variant="jungle"
                disabled={generating || visited.length === 0}
                icon={
                  generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Compass className="w-4 h-4" />
                  )
                }
              >
                {generating ? 'Planning...' : 'Build Plan'}
              </ChunkyButton>
            </div>
          </div>
        </form>

        {/* Quick Interest Selector Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-[#1d2433]/65">
            Quick picks:
          </span>
          {INTEREST_PRESETS.map((preset) => {
            const active = interests.toLowerCase().includes(preset.toLowerCase());
            return (
              <button
                key={preset}
                type="button"
                onClick={() => handleTogglePreset(preset)}
                className={`px-3 py-1 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'border-[#1d2433] bg-[#e8a317] text-[#1d2433]'
                    : 'border-[#1d2433]/25 bg-[#fffdf7] text-[#1d2433]/80 hover:bg-[#f2e8cf]'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="rounded-2xl border-2 border-[#e2552d] bg-[#e2552d]/10 px-4 py-3 text-sm font-bold text-[#b53714]">
            {errorMsg}
          </div>
        )}

        {/* Day-by-Day Itinerary Display */}
        {plan && (
          <div className="space-y-5 pt-2 border-t-2 border-[#1d2433]/15">
            <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display font-extrabold text-xl text-[#1d2433]">
                  {plan.tripTitle}
                </h4>
                <span className="text-xs font-extrabold text-[#2f8f4e] tabular-nums">
                  Est. Total RM {plan.estimatedTotalRm} / Budget RM {plan.budgetRm}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#1d2433]/85 leading-relaxed">
                {plan.summary}
              </p>
              <p className="text-xs font-bold text-[#0f7c8c]">
                Packing Tip: {plan.packingTip}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.days.map((day) => (
                <div
                  key={day.dayNumber}
                  className="rounded-2xl border border-[#1d2433]/15 bg-[#fffdf7] p-5 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-[#0f7c8c]">
                        Day {day.dayNumber} · {day.destination}
                      </p>
                      <h5 className="font-display font-extrabold text-lg text-[#1d2433] leading-snug">
                        {day.title}
                      </h5>
                    </div>
                    <span className="text-xs font-extrabold text-[#2f8f4e] tabular-nums whitespace-nowrap shrink-0">
                      ~RM {day.estimatedDayCostRm}
                    </span>
                  </div>

                  <dl className="space-y-2 text-xs font-semibold text-[#1d2433]/85">
                    <div>
                      <dt className="font-extrabold text-[#1d2433]">Morning</dt>
                      <dd className="leading-relaxed">{day.morning}</dd>
                    </div>
                    <div>
                      <dt className="font-extrabold text-[#1d2433]">Afternoon</dt>
                      <dd className="leading-relaxed">{day.afternoon}</dd>
                    </div>
                    <div>
                      <dt className="font-extrabold text-[#1d2433]">Evening</dt>
                      <dd className="leading-relaxed">{day.evening}</dd>
                    </div>
                    <div className="pt-1 border-t border-[#1d2433]/10 flex items-start gap-1.5">
                      <Utensils
                        className="w-3.5 h-3.5 text-[#e2552d] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-extrabold text-[#e2552d] inline">
                          Makan Spot:{' '}
                        </dt>
                        <dd className="inline">{day.foodSpot}</dd>
                      </div>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PaperCard>
  );
};

import React from 'react';
import { CalendarClock, Clock, ExternalLink, Navigation, Ticket } from 'lucide-react';
import type { AttractionVisitInfoDTO } from '../../utils/authApi';

interface PlanYourVisitCardProps {
  attractionName: string;
  visitInfo: AttractionVisitInfoDTO;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatCheckedAt(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${match[1]}` : null;
}

function isSafeExternalUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Real-world travel info for the selected stop: hours, fees, transport and the
 * best time to go. Always shows when it was last checked, because hours and
 * prices change.
 */
export const PlanYourVisitCard: React.FC<PlanYourVisitCardProps> = ({
  attractionName,
  visitInfo,
}) => {
  const rows: Array<{ icon: React.ReactNode; label: string; value: string | null }> = [
    { icon: <Clock className="w-4 h-4" />, label: 'Opening hours', value: visitInfo.openingHours },
    { icon: <Ticket className="w-4 h-4" />, label: 'Entry fee', value: visitInfo.entryFee },
    { icon: <Navigation className="w-4 h-4" />, label: 'Getting there', value: visitInfo.gettingThere },
    { icon: <CalendarClock className="w-4 h-4" />, label: 'Best time to go', value: visitInfo.bestTime },
  ];
  const checked = formatCheckedAt(visitInfo.checkedAt);
  const officialUrl = isSafeExternalUrl(visitInfo.officialUrl) ? visitInfo.officialUrl : null;

  return (
    <section
      aria-label={`Plan your visit to ${attractionName}`}
      className="rounded-2xl border border-[#1d2433]/10 bg-white shadow-[0_8px_24px_-12px_rgba(29,36,51,0.25)] overflow-hidden"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-[#1d2433]/10 bg-[#f7f4ec]">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f7c8c]">
            Real-world travel info
          </p>
          <h3 className="font-display font-bold text-lg text-[#1d2433] leading-tight">
            Plan your visit
          </h3>
        </div>
        {officialUrl && (
          <a
            href={officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0f7c8c] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0c6874] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] focus-visible:ring-offset-2"
          >
            Official site <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </header>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#1d2433]/8">
        {rows
          .filter((row) => row.value)
          .map((row) => (
            <div key={row.label} className="bg-white px-5 py-4 flex gap-3">
              <span className="mt-0.5 shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0f7c8c]/10 text-[#0f7c8c]">
                {row.icon}
              </span>
              <div>
                <dt className="text-xs font-extrabold text-[#1d2433]/60 uppercase tracking-wide">
                  {row.label}
                </dt>
                <dd className="mt-0.5 text-sm text-[#1d2433] leading-relaxed">{row.value}</dd>
              </div>
            </div>
          ))}
      </dl>

      <p className="px-5 py-2.5 text-[11px] text-[#1d2433]/60 border-t border-[#1d2433]/10">
        {checked ? `Info checked on ${checked}. ` : ''}
        Hours and prices can change — please confirm on the official site before you travel.
      </p>
    </section>
  );
};

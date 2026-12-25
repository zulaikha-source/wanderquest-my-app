import React, { useEffect, useState } from 'react';
import { Award, Crown, Medal, Stamp, Trophy } from 'lucide-react';
import {
  fetchLeaderboardData,
  type LeaderboardDataDTO,
  type LeaderboardEntryDTO,
} from '../../utils/authApi';
import { PlayerAvatar } from '../art';
import { PaperCard, RibbonHeader } from '../ui';

const PODIUM_STYLES: Record<
  number,
  {
    heightClass: string;
    bgClass: string;
    medalLabel: string;
    medalBg: string;
    medalText: string;
  }
> = {
  1: {
    heightClass: 'sm:min-h-[210px]',
    bgClass: 'bg-[#ffe9a8]',
    medalLabel: '1st · Gold',
    medalBg: 'bg-[#e8a317]',
    medalText: 'text-[#1d2433]',
  },
  2: {
    heightClass: 'sm:min-h-[175px]',
    bgClass: 'bg-[#e8edf5]',
    medalLabel: '2nd · Silver',
    medalBg: 'bg-[#cbd5e1]',
    medalText: 'text-[#1d2433]',
  },
  3: {
    heightClass: 'sm:min-h-[155px]',
    bgClass: 'bg-[#f6d9be]',
    medalLabel: '3rd · Bronze',
    medalBg: 'bg-[#d97745]',
    medalText: 'text-[#fbf4e4]',
  },
};

export const LeaderboardPage: React.FC = () => {
  const [data, setData] = useState<LeaderboardDataDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void fetchLeaderboardData()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load leaderboard.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl border border-[#1d2433]/15 paper-grain p-8 text-center font-display font-extrabold text-lg shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)]">
          Tallying Malaysia Explorer rankings...
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <PaperCard awningVariant="orange" awningLabel="Rankings">
          <p className="text-center font-bold text-[#e2552d] py-6">
            {error ?? 'Leaderboard unavailable.'}
          </p>
        </PaperCard>
      </section>
    );
  }

  const topThree = data.entries.slice(0, 3);
  const podiumOrder: LeaderboardEntryDTO[] = [
    topThree[1],
    topThree[0],
    topThree[2],
  ].filter((x): x is LeaderboardEntryDTO => Boolean(x));

  const userOutsideTop20 =
    data.currentUserEntry && data.currentUserEntry.rank > 20
      ? data.currentUserEntry
      : null;

  return (
    <section className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex justify-center">
        <RibbonHeader
          title="Malaysia Leaderboard"
          subtitle={`Top 20 travellers across ${data.totalExplorers} registered explorers`}
          tone="gold"
        />
      </div>

      {/* Top 3 Medal Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          {podiumOrder.map((entry) => {
            const style = PODIUM_STYLES[entry.rank] || PODIUM_STYLES[3];
            return (
              <div
                key={entry.id}
                className={`rounded-[26px] border border-[#1d2433]/15 ${style.bgClass} ${style.heightClass} p-5 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] flex flex-col items-center justify-between text-center gap-3 ${
                  entry.isCurrentUser ? 'ring-4 ring-[#0f7c8c]/55' : ''
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border border-[#1d2433]/15 px-3 py-0.5 text-xs font-extrabold ${style.medalBg} ${style.medalText}`}
                  >
                    {entry.rank === 1 ? (
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Medal className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{style.medalLabel}</span>
                  </span>

                  <div className="rounded-2xl border border-[#1d2433]/15 bg-[#fbf4e4] p-1.5">
                    <PlayerAvatar
                      hatColor={entry.rank === 1 ? '#e8a317' : '#0f7c8c'}
                      shirtColor={entry.rank === 1 ? '#e2552d' : '#2f8f4e'}
                      size={56}
                    />
                  </div>
                </div>

                <div>
                  <p className="font-display font-extrabold text-lg text-[#1d2433] leading-tight">
                    {entry.displayName}
                    {entry.isCurrentUser && (
                      <span className="ml-1.5 inline-block rounded-md bg-[#0f7c8c] px-1.5 py-0.5 text-[10px] font-extrabold text-[#fbf4e4] align-middle">
                        YOU
                      </span>
                    )}
                  </p>
                  <p className="text-xs font-bold text-[#1d2433]/65">
                    @{entry.username} · Lv {entry.level}
                  </p>
                </div>

                <div className="w-full pt-2 border-t border-[#1d2433]/15 flex items-center justify-between text-xs font-extrabold tabular-nums">
                  <span className="text-[#1d2433]">{entry.totalPoints} pts</span>
                  <span className="text-[#2f8f4e] inline-flex items-center gap-1">
                    <Stamp className="w-3.5 h-3.5" aria-hidden="true" />
                    {entry.stampCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Top 20 Rankings Table */}
      <PaperCard awningVariant="teal" awningLabel="Top 20 Explorers">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-extrabold text-2xl text-[#1d2433] flex items-center gap-2">
              <Trophy className="w-6 h-6 text-[#e8a317]" aria-hidden="true" />
              Explorer Standings
            </h2>
            <span className="text-xs font-extrabold text-[#0f7c8c]">
              Ranked by server-verified points
            </span>
          </div>

          <div className="space-y-2.5">
            {data.entries.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-2xl border-[2.5px] px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors ${
                  entry.isCurrentUser
                    ? 'border-[#0f7c8c] bg-[#8fd3f4]/30 shadow-[0_3px_0_#0f7c8c]'
                    : 'border-[#1d2433]/20 bg-[#fffdf7]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl border border-[#1d2433]/15 flex items-center justify-center font-display font-extrabold text-sm shrink-0 tabular-nums ${
                      entry.rank === 1
                        ? 'bg-[#e8a317] text-[#1d2433]'
                        : entry.rank === 2
                          ? 'bg-[#cbd5e1] text-[#1d2433]'
                          : entry.rank === 3
                            ? 'bg-[#d97745] text-[#fbf4e4]'
                            : 'bg-[#fbf4e4] text-[#1d2433]'
                    }`}
                  >
                    #{entry.rank}
                  </span>

                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-base text-[#1d2433] truncate">
                      {entry.displayName}
                      {entry.isCurrentUser && (
                        <span className="ml-2 inline-block rounded-md border border-[#1d2433] bg-[#0f7c8c] px-2 py-0.5 text-[10px] font-extrabold text-[#fbf4e4] align-middle">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-xs font-bold text-[#1d2433]/65 truncate">
                      @{entry.username} · Level {entry.level}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums shrink-0">
                  <span className="inline-flex items-center gap-1 text-[#2f8f4e]">
                    <Stamp className="w-4 h-4" aria-hidden="true" />
                    {entry.stampCount} stamps
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-[#1d2433]/15 bg-[#e8a317]/30 px-3 py-1 text-[#1d2433]">
                    <Award className="w-4 h-4 text-[#b37400]" aria-hidden="true" />
                    {entry.totalPoints} pts
                  </span>
                </div>
              </div>
            ))}
          </div>

          {userOutsideTop20 && (
            <div className="pt-3 border-t-2 border-dashed border-[#1d2433]/20">
              <p className="text-xs font-extrabold text-[#0f7c8c] mb-2">
                Your Current Position
              </p>
              <div className="rounded-2xl border-[2.5px] border-[#0f7c8c] bg-[#8fd3f4]/30 px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] font-display font-extrabold text-sm tabular-nums">
                    #{userOutsideTop20.rank}
                  </span>
                  <div>
                    <p className="font-display font-extrabold text-base text-[#1d2433]">
                      {userOutsideTop20.displayName} (You)
                    </p>
                    <p className="text-xs font-bold text-[#1d2433]/65">
                      Level {userOutsideTop20.level}
                    </p>
                  </div>
                </div>
                <span className="font-extrabold text-sm tabular-nums">
                  {userOutsideTop20.totalPoints} pts
                </span>
              </div>
            </div>
          )}
        </div>
      </PaperCard>
    </section>
  );
};

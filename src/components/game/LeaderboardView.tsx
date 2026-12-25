import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import type { LeaderboardEntryDTO } from '../../types/journey';
import { fetchLeaderboard } from '../../utils/api';
import { PaperCard, RibbonHeader } from '../ui';
import { PlayerAvatar } from '../art';

export const LeaderboardView: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchLeaderboard()
      .then((data) => {
        if (active) setEntries(data.entries);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col items-center text-center">
        <RibbonHeader
          title="Malaysia Trail Leaderboard"
          subtitle="Top explorers ranked by server-verified quest points and passport stamps."
          tone="gold"
        />
      </div>

      <PaperCard awningVariant="teal" awningLabel="Weekly Explorer Standings">
        {loading ? (
          <p className="text-center font-bold text-sm text-[#1d2433]/70 py-8">
            Checking the trail ledger...
          </p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={`${entry.rank}-${entry.name}`}
                className={`flex items-center justify-between gap-4 rounded-2xl border border-[#1d2433]/15 px-4 py-3 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] ${
                  entry.isCurrentPlayer ? 'bg-[#e8a317]/30' : 'bg-[#ffffff]/75'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full border border-[#1d2433]/15 font-display font-extrabold text-sm flex items-center justify-center tabular-nums shrink-0 ${
                      entry.rank === 1
                        ? 'bg-[#e8a317] text-[#1d2433]'
                        : entry.rank === 2
                        ? 'bg-[#e5edf4] text-[#1d2433]'
                        : entry.rank === 3
                        ? 'bg-[#e9c893] text-[#1d2433]'
                        : 'bg-[#fbf4e4] text-[#1d2433]'
                    }`}
                  >
                    {entry.rank === 1 ? <Trophy className="w-4 h-4" /> : entry.rank}
                  </span>

                  <PlayerAvatar
                    hatColor={entry.hatColor}
                    shirtColor={entry.shirtColor}
                    equippedHat={entry.equippedHat}
                    equippedOutfit={entry.equippedOutfit}
                    size={46}
                    className="shrink-0"
                  />

                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-base text-[#1d2433] truncate">
                      {entry.name}{' '}
                      {entry.isCurrentPlayer && (
                        <span className="text-xs font-extrabold text-[#0f7c8c]">(You)</span>
                      )}
                    </p>
                    <p className="text-xs font-bold text-[#1d2433]/70 tabular-nums">
                      Level {entry.level} · {entry.stamps} stamps
                    </p>
                  </div>
                </div>

                <span className="font-display font-extrabold text-lg text-[#2f8f4e] tabular-nums shrink-0">
                  {entry.points} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </PaperCard>
    </div>
  );
};

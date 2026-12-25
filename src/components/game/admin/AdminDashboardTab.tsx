import React from 'react';
import {
  Activity,
  Award,
  Compass,
  Flame,
  HelpCircle,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import type { AdminDashboardDTO } from '../../../utils/adminApi';
import { PaperCard } from '../../ui';

export type AdminTabKey =
  | 'dashboard'
  | 'destinations'
  | 'attractions'
  | 'challenges'
  | 'hotspots'
  | 'badges'
  | 'shop'
  | 'users';

interface AdminDashboardTabProps {
  dashboard: AdminDashboardDTO;
  onSelectTab: (tab: AdminTabKey) => void;
}

export const AdminDashboardTab: React.FC<AdminDashboardTabProps> = ({
  dashboard,
  onSelectTab,
}) => {
  const { cards, counts } = dashboard;

  return (
    <div className="space-y-6">
      {/* 4 Primary Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <PaperCard awningVariant="teal">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#0f7c8c]">Total Players</p>
              <p className="font-display font-extrabold text-3xl text-[#1d2433] tabular-nums mt-1">
                {cards.totalPlayers}
              </p>
              <p className="text-xs font-semibold text-[#1d2433]/70 mt-1 tabular-nums">
                {cards.totalAccounts} accounts total · {cards.adminCount} admin
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl border border-[#1d2433]/15 bg-[#8fd3f4]/35 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-[#0f7c8c]" aria-hidden="true" />
            </div>
          </div>
        </PaperCard>

        <PaperCard awningVariant="jungle">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#2f8f4e]">
                Challenges Answered Today
              </p>
              <p className="font-display font-extrabold text-3xl text-[#1d2433] tabular-nums mt-1">
                {cards.challengesAnsweredToday}
              </p>
              <p className="text-xs font-semibold text-[#1d2433]/70 mt-1 tabular-nums">
                {cards.correctToday} correct today (MYT)
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl border border-[#1d2433]/15 bg-[#98dfb0]/45 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-[#2f8f4e]" aria-hidden="true" />
            </div>
          </div>
        </PaperCard>

        <PaperCard awningVariant="orange">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#e2552d]">
                Most Popular Destination
              </p>
              {cards.mostPopularDestination ? (
                <>
                  <p className="font-display font-extrabold text-xl text-[#1d2433] truncate mt-1">
                    {cards.mostPopularDestination.name}
                  </p>
                  <p className="text-xs font-semibold text-[#1d2433]/70 mt-1 tabular-nums">
                    {cards.mostPopularDestination.state} ·{' '}
                    {cards.mostPopularDestination.attemptCount} attempts ·{' '}
                    {cards.mostPopularDestination.stampCount} stamps
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display font-extrabold text-lg text-[#1d2433]/75 mt-1">
                    No activity yet
                  </p>
                  <p className="text-xs font-semibold text-[#1d2433]/65 mt-1">
                    Appears once players solve challenges
                  </p>
                </>
              )}
            </div>
            <div className="w-10 h-10 rounded-2xl border border-[#1d2433]/15 bg-[#e8a317]/35 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-[#e2552d]" aria-hidden="true" />
            </div>
          </div>
        </PaperCard>

        <PaperCard awningVariant="orange">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#b23a18]">
                Hardest Challenge (Lowest Accuracy)
              </p>
              {cards.hardestChallenge ? (
                <>
                  <p className="font-display font-extrabold text-2xl text-[#1d2433] tabular-nums mt-1">
                    {cards.hardestChallenge.accuracyPercent}% accuracy
                  </p>
                  <p className="text-xs font-bold text-[#1d2433]/85 line-clamp-2 mt-1">
                    {cards.hardestChallenge.question}
                  </p>
                  <p className="text-[11px] font-semibold text-[#1d2433]/65 mt-0.5 tabular-nums">
                    {cards.hardestChallenge.attractionName} ·{' '}
                    {cards.hardestChallenge.correctCount}/
                    {cards.hardestChallenge.attemptsCount} correct
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display font-extrabold text-lg text-[#1d2433]/75 mt-1">
                    No attempts yet
                  </p>
                  <p className="text-xs font-semibold text-[#1d2433]/65 mt-1">
                    Tracks lowest player accuracy
                  </p>
                </>
              )}
            </div>
            <div className="w-10 h-10 rounded-2xl border border-[#1d2433]/15 bg-[#e2552d]/15 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-[#e2552d]" aria-hidden="true" />
            </div>
          </div>
        </PaperCard>
      </div>

      {/* Quick Navigation Inventory */}
      <PaperCard>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#1d2433]">
              World Content &amp; Player Management
            </h2>
            <p className="text-xs font-semibold text-[#1d2433]/70">
              Select any collection below to create, edit, or delete entries.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              key: 'destinations' as AdminTabKey,
              label: 'Destinations',
              count: counts.destinations,
              note: 'Map regions, coordinates & cover art',
              icon: <MapPin className="w-5 h-5 text-[#2f8f4e]" />,
            },
            {
              key: 'attractions' as AdminTabKey,
              label: 'Attractions',
              count: counts.attractions,
              note: 'Landmarks, 360° scenes & AI challenge drafter',
              icon: <Sparkles className="w-5 h-5 text-[#0f7c8c]" />,
            },
            {
              key: 'challenges' as AdminTabKey,
              label: 'Challenges',
              count: counts.challenges,
              note: 'Questions with 2–6 multiple-choice options',
              icon: <HelpCircle className="w-5 h-5 text-[#e2552d]" />,
            },
            {
              key: 'hotspots' as AdminTabKey,
              label: 'Hotspots',
              count: counts.hotspots,
              note: '360° panorama hidden objects & coordinates',
              icon: <Compass className="w-5 h-5 text-[#0f7c8c]" />,
            },
            {
              key: 'badges' as AdminTabKey,
              label: 'Badges',
              count: counts.badges,
              note: 'Passport achievement rules & icons',
              icon: <Award className="w-5 h-5 text-[#e8a317]" />,
            },
            {
              key: 'users' as AdminTabKey,
              label: 'Users',
              count: counts.users,
              note: 'Accounts, roles & access management',
              icon: <Users className="w-5 h-5 text-[#2f8f4e]" />,
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectTab(item.key)}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#1d2433]/25 bg-white/80 hover:bg-[#fff9ec] hover:border-[#1d2433] px-4 py-3 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl border-2 border-[#1d2433]/30 bg-[#fbf4e4] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-base text-[#1d2433]">
                    {item.label}
                  </p>
                  <p className="text-xs font-semibold text-[#1d2433]/65 truncate">
                    {item.note}
                  </p>
                </div>
              </div>
              <span className="font-display font-extrabold text-xl text-[#0f7c8c] tabular-nums shrink-0">
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </PaperCard>
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Compass,
  HelpCircle,
  MapPin,
  RefreshCw,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import {
  fetchAdminAttractions,
  fetchAdminBadges,
  fetchAdminChallenges,
  fetchAdminDashboard,
  fetchAdminDestinations,
  fetchAdminHotspots,
  fetchAdminShopItems,
  fetchAdminUsers,
  type AdminAttractionDTO,
  type AdminBadgeDTO,
  type AdminChallengeDTO,
  type AdminDashboardDTO,
  type AdminDestinationDTO,
  type AdminHotspotDTO,
  type AdminShopItemDTO,
  type AdminUserDTO,
} from '../../utils/adminApi';
import { ChunkyButton, PaperCard, RibbonHeader } from '../ui';
import { AdminAttractionsTab } from './admin/AdminAttractionsTab';
import { AdminBadgesTab } from './admin/AdminBadgesTab';
import { AdminChallengesTab } from './admin/AdminChallengesTab';
import { AdminDashboardTab, type AdminTabKey } from './admin/AdminDashboardTab';
import { AdminDestinationsTab } from './admin/AdminDestinationsTab';
import { AdminHotspotsTab } from './admin/AdminHotspotsTab';
import { AdminShopItemsTab } from './admin/AdminShopItemsTab';
import { AdminUsersTab } from './admin/AdminUsersTab';

interface AdminOverviewPageProps {
  currentUserId: number;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

const ADMIN_TABS: Array<{
  key: AdminTabKey;
  label: string;
  icon: React.ReactNode;
}> = [
  { key: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
  { key: 'destinations', label: 'Destinations', icon: <MapPin className="w-4 h-4" /> },
  { key: 'attractions', label: 'Attractions', icon: <Sparkles className="w-4 h-4" /> },
  { key: 'challenges', label: 'Challenges', icon: <HelpCircle className="w-4 h-4" /> },
  { key: 'hotspots', label: 'Hotspots', icon: <Compass className="w-4 h-4" /> },
  { key: 'badges', label: 'Badges', icon: <Award className="w-4 h-4" /> },
  { key: 'shop', label: 'Shop Items', icon: <Store className="w-4 h-4" /> },
  { key: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
];

export const AdminOverviewPage: React.FC<AdminOverviewPageProps> = ({
  currentUserId,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabKey>('dashboard');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<AdminDashboardDTO | null>(null);
  const [destinations, setDestinations] = useState<AdminDestinationDTO[]>([]);
  const [attractions, setAttractions] = useState<AdminAttractionDTO[]>([]);
  const [challenges, setChallenges] = useState<AdminChallengeDTO[]>([]);
  const [hotspots, setHotspots] = useState<AdminHotspotDTO[]>([]);
  const [badges, setBadges] = useState<AdminBadgeDTO[]>([]);
  const [users, setUsers] = useState<AdminUserDTO[]>([]);
  const [shopItems, setShopItems] = useState<AdminShopItemDTO[]>([]);

  const loadAll = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      const [dash, dests, attrs, chs, hs, bdgs, usrs, shop] = await Promise.all([
        fetchAdminDashboard(),
        fetchAdminDestinations(),
        fetchAdminAttractions(),
        fetchAdminChallenges(),
        fetchAdminHotspots(),
        fetchAdminBadges(),
        fetchAdminUsers(),
        fetchAdminShopItems(),
      ]);
      setDashboard(dash);
      setDestinations(dests);
      setAttractions(attrs);
      setChallenges(chs);
      setHotspots(hs);
      setBadges(bdgs);
      setUsers(usrs);
      setShopItems(shop);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load admin console data.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll(true);
  }, [loadAll]);

  const refreshAll = useCallback(async () => {
    await loadAll(false);
  }, [loadAll]);

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <RibbonHeader
          title="Admin Warden Console"
          subtitle="Manage destinations, attractions, AI-assisted challenges, hotspots, badges, shop items, and explorer roles."
          tone="orange"
        />

        <ChunkyButton
          size="sm"
          variant="cream"
          disabled={loading || refreshing}
          onClick={() => void refreshAll()}
          icon={<RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />}
        >
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </ChunkyButton>
      </div>

      {/* 7 Management Tabs */}
      <div
        role="tablist"
        aria-label="Admin management sections"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {ADMIN_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-2xl border border-[#1d2433]/15 px-4 py-2 font-display font-bold text-sm transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#e8a317] text-[#1d2433] shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)]'
                  : 'bg-[#fffdf7] text-[#1d2433]/80 hover:bg-[#f2e8cf] shadow-[0_1px_3px_rgba(29,36,51,0.12)]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading && (
        <PaperCard className="py-12 text-center">
          <p className="font-display font-bold text-lg text-[#1d2433]/80">
            Loading Admin Warden Console...
          </p>
        </PaperCard>
      )}

      {!loading && error && (
        <PaperCard>
          <p role="alert" className="text-sm font-extrabold text-[#e2552d]">
            {error}
          </p>
        </PaperCard>
      )}

      {!loading && !error && dashboard && (
        <>
          {activeTab === 'dashboard' && (
            <AdminDashboardTab dashboard={dashboard} onSelectTab={setActiveTab} />
          )}

          {activeTab === 'destinations' && (
            <AdminDestinationsTab
              destinations={destinations}
              onRefresh={refreshAll}
              onToast={onToast}
            />
          )}

          {activeTab === 'attractions' && (
            <AdminAttractionsTab
              attractions={attractions}
              destinations={destinations}
              onRefresh={refreshAll}
              onToast={onToast}
            />
          )}

          {activeTab === 'challenges' && (
            <AdminChallengesTab
              challenges={challenges}
              attractions={attractions}
              onRefresh={refreshAll}
              onToast={onToast}
            />
          )}

          {activeTab === 'hotspots' && (
            <AdminHotspotsTab
              hotspots={hotspots}
              attractions={attractions}
              onRefresh={refreshAll}
              onToast={onToast}
            />
          )}

          {activeTab === 'badges' && (
            <AdminBadgesTab
              badges={badges}
              onRefresh={refreshAll}
              onToast={onToast}
            />
          )}

          {activeTab === 'shop' && (
            <AdminShopItemsTab items={shopItems} onRefresh={refreshAll} onToast={onToast} />
          )}

          {activeTab === 'users' && (
            <AdminUsersTab
              users={users}
              currentUserId={currentUserId}
              onRefresh={refreshAll}
              onToast={onToast}
            />
          )}
        </>
      )}
    </section>
  );
};

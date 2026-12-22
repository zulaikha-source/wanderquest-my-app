import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { HeaderBar, type FoundationPage } from './components/game/HeaderBar';
import { LandingPage } from './components/game/LandingPage';
import { RegisterPage } from './components/game/RegisterPage';
import { LoginPage } from './components/game/LoginPage';
import { MapExplorerPage } from './components/game/MapExplorerPage';
import { DestinationDetailPage } from './components/game/DestinationDetailPage';
import { PassportPage } from './components/game/PassportPage';
import { LeaderboardPage } from './components/game/LeaderboardPage';
import { MakanMatchPage } from './components/game/MakanMatchPage';
import { LevelUpModal } from './components/game/LevelUpModal';
import { AdminOverviewPage } from './components/game/AdminOverviewPage';
import { StorybookPage } from './components/game/StorybookPage';
import { KedaiKancilPage } from './components/game/KedaiKancilPage';
import { FooterVillageBorder } from './components/art';
import { Toast, type ToastItem } from './components/ui';
import { audioEngine } from './utils/audio';
import {
  fetchAuthSession,
  logoutUser,
  type AuthUserDTO,
  type DestinationDetailDTO,
} from './utils/authApi';

export default function App() {
  const [user, setUser] = useState<AuthUserDTO | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activePage, setActivePage] = useState<FoundationPage>('landing');
  const [selectedDestination, setSelectedDestination] =
    useState<DestinationDetailDTO | null>(null);
  const [pendingFlyDestinationId, setPendingFlyDestinationId] = useState<number | null>(null);
  const [highlightDestinationId, setHighlightDestinationId] = useState<number | null>(null);
  const [levelUpModal, setLevelUpModal] = useState<{
    level: number;
    levelTitle: string;
    xp: number;
  } | null>(null);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() =>
    audioEngine.getMusicEnabled()
  );
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() =>
    audioEngine.getSfxEnabled()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (title: string, message: string, tone: ToastItem['tone'] = 'jungle') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, tone }]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let active = true;
    void fetchAuthSession()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        if (res.user) {
          setActivePage('map');
          if (res.user.dailyBonusAwarded && res.user.dailyBonusAwarded > 0) {
            pushToast(
              'Daily Login Bonus!',
              `Welcome back! You earned +${res.user.dailyBonusAwarded} bonus points & XP today.`,
              'gold'
            );
          }
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const resumeOnFirstTap = () => {
      audioEngine.resumeMusicIfSaved();
      window.removeEventListener('pointerdown', resumeOnFirstTap);
    };
    window.addEventListener('pointerdown', resumeOnFirstTap, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resumeOnFirstTap);
      audioEngine.stopMusicLoop();
    };
  }, []);

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    audioEngine.setMusicEnabled(next);
    pushToast(
      next ? 'Trail Music On' : 'Trail Music Off',
      next ? 'Playing gentle marimba travel notes.' : 'Background music paused.',
      'teal'
    );
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    audioEngine.setSfxEnabled(next);
  };

  const handleNavigate = (page: FoundationPage) => {
    const protectedPages: FoundationPage[] = [
      'map',
      'destination',
      'makan-match',
      'storybook',
      'passport',
      'shop',
      'leaderboard',
      'admin',
    ];
    if (protectedPages.includes(page) && !user) {
      pushToast('Sign In Required', 'Please log in to view your explorer pages.', 'sunset');
      setActivePage('login');
      return;
    }
    if (page === 'admin' && user?.role !== 'admin') {
      pushToast('Restricted Area', 'Only admins can access the Warden Desk.', 'sunset');
      setActivePage('map');
      return;
    }
    if (page === 'map') {
      setSelectedDestination(null);
    }
    setActivePage(page);
  };

  const handleAuthSuccess = (authedUser: AuthUserDTO) => {
    setUser(authedUser);
    setSelectedDestination(null);
    setActivePage('map');
    if (authedUser.dailyBonusAwarded && authedUser.dailyBonusAwarded > 0) {
      pushToast(
        'Daily Login Bonus!',
        `Selamat datang, ${authedUser.displayName}! +${authedUser.dailyBonusAwarded} daily points & XP awarded.`,
        'gold'
      );
    } else {
      pushToast(
        `Selamat datang, ${authedUser.displayName}!`,
        'You are signed in and ready to explore.',
        'gold'
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setSelectedDestination(null);
      setPendingFlyDestinationId(null);
      setHighlightDestinationId(null);
      setActivePage('landing');
      pushToast('Logged Out', 'Your server session has been closed safely.', 'teal');
    }
  };

  const handleOpenDestination = useCallback((detail: DestinationDetailDTO) => {
    setSelectedDestination(detail);
    setActivePage('destination');
  }, []);

  const handleMapErrorToast = useCallback(
    (title: string, msg: string) => {
      pushToast(title, msg, 'sunset');
    },
    [pushToast]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#fbf4e4] text-[#1d2433]">
        <HeaderBar
          activePage={activePage}
          user={user}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
        />

        <main className="flex-1 min-w-0 w-full pt-3 scroll-mt-24">
          {!authChecked ? (
            <div className="flex items-center justify-center py-24">
              <div className="rounded-3xl border-[2.5px] border-[#1d2433] bg-[#fbf4e4] px-6 py-4 shadow-[0_4px_0_#1d2433] font-display font-bold text-lg">
                Checking your travel passport...
              </div>
            </div>
          ) : (
            <>
              {activePage === 'landing' && (
                <LandingPage
                  isLoggedIn={Boolean(user)}
                  travellerName={user?.displayName ?? 'Explorer'}
                  xp={user?.xp ?? 0}
                  level={user?.level ?? 1}
                  onStartRegister={() => setActivePage('register')}
                  onStartLogin={() => setActivePage('login')}
                  onContinueJourney={() => setActivePage('map')}
                />
              )}

              {activePage === 'register' && (
                <RegisterPage
                  onSuccess={handleAuthSuccess}
                  onGoToLogin={() => setActivePage('login')}
                />
              )}

              {activePage === 'login' && (
                <LoginPage
                  onSuccess={handleAuthSuccess}
                  onGoToRegister={() => setActivePage('register')}
                />
              )}

              {activePage === 'map' && user && (
                <MapExplorerPage
                  user={user}
                  autoFlyDestinationId={pendingFlyDestinationId}
                  highlightDestinationId={highlightDestinationId}
                  onAutoFlyConsumed={() => setPendingFlyDestinationId(null)}
                  onOpenDestination={handleOpenDestination}
                  onErrorToast={handleMapErrorToast}
                />
              )}

              {activePage === 'destination' && user && selectedDestination && (
                <DestinationDetailPage
                  destination={selectedDestination}
                  travellerName={user.displayName}
                  comboStreak={user.comboStreak}
                  onBackToMap={(recommendedId) => {
                    setSelectedDestination(null);
                    setHighlightDestinationId(recommendedId ?? null);
                    setActivePage('map');
                  }}
                  onFlyToDestination={(destId) => {
                    setSelectedDestination(null);
                    setHighlightDestinationId(destId);
                    setPendingFlyDestinationId(destId);
                    setActivePage('map');
                  }}
                  onUserStatsUpdated={(stats) => {
                    setUser((prev) =>
                      prev
                        ? {
                            ...prev,
                            totalPoints: stats.totalPoints,
                            coins: stats.coins ?? prev.coins,
                            xp: stats.xp,
                            level: stats.level,
                            levelTitle: stats.levelTitle ?? prev.levelTitle,
                            streakDays: stats.streakDays ?? prev.streakDays,
                            comboStreak: stats.comboStreak ?? prev.comboStreak,
                          }
                        : prev
                    );
                    if (stats.leveledUp) {
                      setLevelUpModal({
                        level: stats.level,
                        levelTitle: stats.levelTitle ?? '',
                        xp: stats.xp,
                      });
                    }
                  }}
                  onDestinationUpdated={(updated) => setSelectedDestination(updated)}
                  onOpenStorybook={() => setActivePage('storybook')}
                  onSuccessToast={(title, msg, tone) => pushToast(title, msg, tone)}
                  onErrorToast={(title, msg) => pushToast(title, msg, 'sunset')}
                />
              )}

              {activePage === 'makan-match' && user && (
                <MakanMatchPage
                  onUserStatsUpdated={(stats) => {
                    setUser((prev) =>
                      prev
                        ? {
                            ...prev,
                            totalPoints: stats.totalPoints,
                            coins: stats.coins ?? prev.coins,
                            xp: stats.xp,
                            level: stats.level,
                            levelTitle: stats.levelTitle,
                            makanMatchBestScore: stats.makanMatchBestScore,
                          }
                        : prev
                    );
                    if (stats.leveledUp) {
                      setLevelUpModal({
                        level: stats.level,
                        levelTitle: stats.levelTitle,
                        xp: stats.xp,
                      });
                    }
                  }}
                  onErrorToast={(title, msg) => pushToast(title, msg, 'sunset')}
                />
              )}

              {activePage === 'storybook' && user && (
                <StorybookPage
                  onGoToMap={() => setActivePage('map')}
                  onToast={(title, msg, tone) => pushToast(title, msg, tone)}
                />
              )}

              {activePage === 'passport' && user && (
                <PassportPage
                  user={user}
                  onUserUpdated={(updatedUser) => setUser(updatedUser)}
                  onToast={(title, msg, tone) => pushToast(title, msg, tone)}
                />
              )}

              {activePage === 'shop' && user && (
                <KedaiKancilPage
                  user={user}
                  onUserUpdated={(updatedUser) => setUser(updatedUser)}
                  onToast={(title, msg, tone) => pushToast(title, msg, tone)}
                />
              )}

              {activePage === 'leaderboard' && user && <LeaderboardPage />}

              {activePage === 'admin' && user?.role === 'admin' && (
                <AdminOverviewPage
                  currentUserId={user.id}
                  onToast={(title, msg, tone) => pushToast(title, msg, tone)}
                />
              )}
            </>
          )}
        </main>

        <footer className="mt-10 bg-[#fbf4e4]">
          <FooterVillageBorder />
          <div className="bg-[#2f8f4e] text-[#fbf4e4] py-4 px-4 sm:px-6">
            <div className="max-w-[1220px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold">
              <span className="font-display text-sm font-extrabold">
                WanderQuest MY · Jom jalan-jalan!
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setActivePage('landing');
                  }}
                  className="hover:underline cursor-pointer"
                >
                  Home
                </button>
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setSelectedDestination(null);
                      setActivePage('map');
                    }}
                    className="hover:underline cursor-pointer"
                  >
                    Map
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setActivePage('login');
                      }}
                      className="hover:underline cursor-pointer"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setActivePage('register');
                      }}
                      className="hover:underline cursor-pointer"
                    >
                      Register
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </footer>

        {levelUpModal && (
          <LevelUpModal
            level={levelUpModal.level}
            levelTitle={levelUpModal.levelTitle}
            xp={levelUpModal.xp}
            onClose={() => setLevelUpModal(null)}
          />
        )}

        <Toast toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}

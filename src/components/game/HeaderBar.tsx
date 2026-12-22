import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Flame,
  Home,
  LogIn,
  LogOut,
  Map,
  Menu,
  Music,
  ScrollText,
  Shield,
  Sparkles,
  Store,
  Trophy,
  UserPlus,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
  Coins,
} from 'lucide-react';
import { PlayerAvatar } from '../art';
import { audioEngine } from '../../utils/audio';
import type { AuthUserDTO } from '../../utils/authApi';
import { getXpProgress } from '../../utils/levelProgress';

export type FoundationPage =
  | 'landing'
  | 'register'
  | 'login'
  | 'map'
  | 'destination'
  | 'makan-match'
  | 'storybook'
  | 'passport'
  | 'shop'
  | 'leaderboard'
  | 'admin';

interface HeaderBarProps {
  activePage: FoundationPage;
  user: AuthUserDTO | null;
  onNavigate: (page: FoundationPage) => void;
  onLogout: () => void;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
}

interface NavItem {
  id: FoundationPage;
  label: string;
  icon: React.ReactNode;
  active: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activePage,
  user,
  onNavigate,
  onLogout,
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
}) => {
  const [playerMenuOpen, setPlayerMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const playerMenuRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const navItems: NavItem[] = user
    ? [
        {
          id: 'map',
          label: 'Map',
          icon: <Map className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'map' || activePage === 'destination',
        },
        {
          id: 'makan-match',
          label: 'Makan Match',
          icon: <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'makan-match',
        },
        {
          id: 'storybook',
          label: 'Storybook',
          icon: <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'storybook',
        },
        {
          id: 'passport',
          label: 'Passport',
          icon: <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'passport',
        },
        {
          id: 'shop',
          label: 'Kedai Kancil',
          icon: <Store className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'shop',
        },
        {
          id: 'leaderboard',
          label: 'Leaderboard',
          icon: <Trophy className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'leaderboard',
        },
        ...(user.role === 'admin'
          ? [
              {
                id: 'admin' as FoundationPage,
                label: 'Admin',
                icon: <Shield className="w-3.5 h-3.5" aria-hidden="true" />,
                active: activePage === 'admin',
              },
            ]
          : []),
      ]
    : [
        {
          id: 'landing',
          label: 'Home',
          icon: <Home className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'landing',
        },
        {
          id: 'login',
          label: 'Log in',
          icon: <LogIn className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'login',
        },
        {
          id: 'register',
          label: 'Register',
          icon: <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />,
          active: activePage === 'register',
        },
      ];

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (playerMenuOpen && playerMenuRef.current && !playerMenuRef.current.contains(target)) {
        setPlayerMenuOpen(false);
      }
      if (mobileMenuOpen && headerRef.current && !headerRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPlayerMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 900) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [playerMenuOpen, mobileMenuOpen]);

  const handleNavClick = (page: FoundationPage) => {
    audioEngine.playClick();
    setMobileMenuOpen(false);
    setPlayerMenuOpen(false);
    onNavigate(page);
  };

  const xpInfo = user ? getXpProgress(user.xp) : null;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-[#fbf4e4]/96 backdrop-blur-md border-b-[2.5px] border-[#1d2433] shadow-[0_3px_0_rgba(29,36,51,0.12)]"
    >
      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 h-[66px] flex items-center justify-between gap-2 min-[900px]:gap-3">
        {/* Left: WanderQuest MY Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('landing')}
          className="font-display text-lg sm:text-xl min-[1100px]:text-[23px] font-extrabold tracking-tight text-[#1d2433] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0f7c8c] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] rounded-xl px-1"
        >
          WanderQuest MY
        </button>

        {/* Centre: Main Menu (>= 900px) */}
        <nav
          aria-label={user ? 'Explorer navigation' : 'Guest navigation'}
          className="hidden min-[900px]:flex items-center justify-center gap-1 min-[1100px]:gap-1.5 min-w-0"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={item.active ? 'page' : undefined}
              className={`relative inline-flex items-center gap-1.5 rounded-xl border-[2px] border-[#1d2433] px-2.5 min-[1100px]:px-3 py-1.5 font-display font-bold text-xs min-[1100px]:text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-all active:translate-y-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                item.active
                  ? 'bg-[#e8a317] text-[#1d2433] shadow-[0_2px_0_#1d2433]'
                  : 'bg-[#e9c893] text-[#1d2433] shadow-[0_2px_0_#1d2433] hover:bg-[#f2d5a4]'
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-[2px] h-[1.5px] rounded-full bg-white/35"
              />
              <span className="hidden min-[1080px]:flex items-center shrink-0">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right: Single Player Chip + Dropdown (or Guest Audio Controls) & Mobile Hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {user && xpInfo ? (
            <div ref={playerMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={playerMenuOpen}
                aria-label={`Player menu for ${user.displayName}: Level ${xpInfo.level}, ${user.totalPoints} points, ${user.coins ?? 0} coins, ${user.streakDays} day streak`}
                onClick={() => {
                  audioEngine.playClick();
                  setMobileMenuOpen(false);
                  setPlayerMenuOpen((prev) => !prev);
                }}
                className={`flex items-center gap-1.5 sm:gap-2 rounded-2xl border-[2.5px] border-[#1d2433] pl-1 pr-2 py-1 shadow-[0_2.5px_0_#1d2433] cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                  playerMenuOpen ? 'bg-[#f2d5a4]' : 'bg-[#fffdf7] hover:bg-[#f7eed7]'
                }`}
              >
                {/* Avatar circle */}
                <span className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-[#1d2433] bg-[#8fd3f4]/45 overflow-hidden shrink-0 flex items-center justify-center">
                  <PlayerAvatar
                    size={36}
                    hatColor="#e8a317"
                    shirtColor="#0f7c8c"
                    equippedHat={user.equipped?.hat ?? null}
                    equippedOutfit={user.equipped?.outfit ?? null}
                    className="translate-y-[5px] scale-[1.18] pointer-events-none"
                  />
                </span>

                {/* Level + thin XP bar, Points, Streak */}
                <span className="flex flex-col justify-center min-w-[118px] sm:min-w-[150px] text-left">
                  <span className="flex items-center justify-between gap-1.5 text-[11px] font-extrabold text-[#1d2433] leading-none whitespace-nowrap tabular-nums">
                    <span>Lv.{xpInfo.level}</span>
                    <span className="inline-flex items-center gap-0.5 text-[#9a5e00]">
                      <Sparkles className="w-2.5 h-2.5 text-[#e8a317] fill-[#e8a317]" aria-hidden="true" />
                      {user.totalPoints}
                    </span>
                    <span
                      className="inline-flex items-center gap-0.5 text-[#7a5a00]"
                      title={`${user.coins ?? 0} coins to spend at Kedai Kancil`}
                    >
                      <Coins className="w-2.5 h-2.5 text-[#b8860b]" aria-hidden="true" />
                      {user.coins ?? 0}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[#c94621]">
                      <Flame
                        className={`w-3 h-3 ${
                          user.streakDays > 0
                            ? 'text-[#e2552d] fill-[#e8a317]'
                            : 'text-[#1d2433]/35'
                        }`}
                        aria-hidden="true"
                      />
                      {user.streakDays}d
                    </span>
                  </span>
                  <span
                    className="mt-1 h-[5px] w-full rounded-full border border-[#1d2433] bg-[#e9dcc0] overflow-hidden block"
                    title={
                      xpInfo.isMaxLevel
                        ? `Max Rank! ${xpInfo.xp} XP`
                        : `${xpInfo.xp}/${xpInfo.nextLevelMinXp} XP`
                    }
                  >
                    <span
                      className="block h-full bg-[#2f8f4e] transition-all duration-300"
                      style={{ width: `${xpInfo.progressPercent}%` }}
                    />
                  </span>
                </span>

                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#1d2433] shrink-0 transition-transform duration-150 ${
                    playerMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {/* Player Dropdown Menu */}
              {playerMenuOpen && (
                <div
                  role="menu"
                  aria-label="Player account menu"
                  className="absolute right-0 top-[calc(100%+8px)] w-60 rounded-2xl border-[2.5px] border-[#1d2433] bg-[#fbf4e4] p-2 shadow-[0_6px_0_#1d2433] z-50 space-y-1.5"
                >
                  {/* Compact player summary */}
                  <div className="px-2.5 py-2 rounded-xl border-2 border-[#1d2433]/15 bg-[#fffdf7]">
                    <p className="font-display font-extrabold text-sm text-[#1d2433] truncate leading-tight">
                      {user.displayName}
                    </p>
                    <p className="text-[11px] font-bold text-[#0f7c8c] leading-tight mt-0.5 tabular-nums">
                      Lv.{xpInfo.level} {xpInfo.title} ·{' '}
                      {xpInfo.isMaxLevel
                        ? `${xpInfo.xp} XP`
                        : `${xpInfo.xp}/${xpInfo.nextLevelMinXp} XP`}
                    </p>
                  </div>

                  {/* Passport Link */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick('passport')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 border-transparent font-display font-bold text-sm text-left cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                      activePage === 'passport'
                        ? 'bg-[#e8a317] text-[#1d2433] border-[#1d2433]'
                        : 'text-[#1d2433] hover:bg-[#e9c893]/70'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Passport</span>
                  </button>

                  {/* Settings: Music & SFX */}
                  <div className="border-t border-[#1d2433]/15 pt-1.5 space-y-1">
                    <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-[#1d2433]/55">
                      Settings
                    </p>
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={musicEnabled}
                      onClick={onToggleMusic}
                      className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl font-display font-bold text-sm text-[#1d2433] hover:bg-[#e9c893]/55 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Music className="w-4 h-4 shrink-0 text-[#0f7c8c]" aria-hidden="true" />
                        <span>Music</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-lg border-[1.5px] border-[#1d2433] text-[10px] font-extrabold ${
                          musicEnabled
                            ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                            : 'bg-[#e9dcc0] text-[#1d2433]/75'
                        }`}
                      >
                        {musicEnabled ? 'On' : 'Off'}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={sfxEnabled}
                      onClick={onToggleSfx}
                      className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl font-display font-bold text-sm text-[#1d2433] hover:bg-[#e9c893]/55 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {sfxEnabled ? (
                          <Volume2 className="w-4 h-4 shrink-0 text-[#b36b00]" aria-hidden="true" />
                        ) : (
                          <VolumeX className="w-4 h-4 shrink-0 text-[#1d2433]/55" aria-hidden="true" />
                        )}
                        <span>SFX</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-lg border-[1.5px] border-[#1d2433] text-[10px] font-extrabold ${
                          sfxEnabled
                            ? 'bg-[#e8a317] text-[#1d2433]'
                            : 'bg-[#e9dcc0] text-[#1d2433]/75'
                        }`}
                      >
                        {sfxEnabled ? 'On' : 'Off'}
                      </span>
                    </button>
                  </div>

                  {/* Log out */}
                  <div className="border-t border-[#1d2433]/15 pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        audioEngine.playClick();
                        setPlayerMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border-[2px] border-[#1d2433] bg-[#e2552d] text-[#fbf4e4] font-display font-bold text-sm shadow-[0_2px_0_#1d2433] hover:bg-[#c94621] active:translate-y-[1px] cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c]"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMusic}
                aria-pressed={musicEnabled}
                aria-label={musicEnabled ? 'Turn background music off' : 'Turn background music on'}
                title={musicEnabled ? 'Music On' : 'Music Off'}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border-[2px] border-[#1d2433] shadow-[0_2px_0_#1d2433] cursor-pointer transition-all active:translate-y-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                  musicEnabled
                    ? 'bg-[#2f8f4e] text-[#fbf4e4]'
                    : 'bg-[#fbf4e4] text-[#1d2433] hover:bg-[#f2e8cf]'
                }`}
              >
                <Music className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onToggleSfx}
                aria-pressed={sfxEnabled}
                aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                title={sfxEnabled ? 'SFX On' : 'SFX Off'}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border-[2px] border-[#1d2433] shadow-[0_2px_0_#1d2433] cursor-pointer transition-all active:translate-y-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
                  sfxEnabled
                    ? 'bg-[#e8a317] text-[#1d2433]'
                    : 'bg-[#fbf4e4] text-[#1d2433]/70 hover:bg-[#f2e8cf]'
                }`}
              >
                {sfxEnabled ? (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          )}

          {/* Mobile Hamburger Button (< 900px) */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-slide-menu"
            onClick={() => {
              audioEngine.playClick();
              setPlayerMenuOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            className={`min-[900px]:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border-[2.5px] border-[#1d2433] shadow-[0_2px_0_#1d2433] cursor-pointer transition-colors active:translate-y-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c8c] ${
              mobileMenuOpen
                ? 'bg-[#e8a317] text-[#1d2433]'
                : 'bg-[#e9c893] text-[#1d2433] hover:bg-[#f2d5a4]'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Slide-Down Mobile Menu (< 900px) */}
      <div
        id="mobile-slide-menu"
        className={`min-[900px]:hidden absolute inset-x-0 top-full z-50 grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
          mobileMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label={user ? 'Mobile explorer navigation' : 'Mobile guest navigation'}
            className="border-b-[2.5px] border-[#1d2433] bg-[#f6ecd4] px-3 py-2.5 flex flex-col gap-1.5 shadow-[0_6px_0_rgba(29,36,51,0.18)]"
          >
            {navItems.map((item) => (
              <button
                key={`mob-${item.id}`}
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => handleNavClick(item.id)}
                aria-current={item.active ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 rounded-xl border-[2px] border-[#1d2433] px-3.5 py-2 font-display font-bold text-sm text-left cursor-pointer transition-colors ${
                  item.active
                    ? 'bg-[#e8a317] text-[#1d2433] shadow-[0_2px_0_#1d2433]'
                    : 'bg-[#fffdf7] text-[#1d2433] hover:bg-[#e9c893]/60 shadow-[0_2px_0_rgba(29,36,51,0.2)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

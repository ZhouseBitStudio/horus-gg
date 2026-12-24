import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BRAND_MARK } from './brandMark';
import { Bell, BellOff, Check, ChevronDown, Cloud, Coffee, Copy, Download, ExternalLink, Globe, Lightbulb, LogOut, Menu, MessageCircle, Moon, Package, Radio, RotateCcw, Search, Settings, Sun, User, X, BookOpen, ScrollText } from 'lucide-react';
import { subscribeToFavoriteLivePush, unsubscribeFromLivePush } from '../utils/pushClient';
import { loginAccount, registerAccount, type AuthUser, type UserCloudData } from '../utils/authClient';
const CoachModal = lazy(() =>
  import('./CoachModal').then((m) => ({ default: m.CoachModal }))
);
import { BrandMark } from './GameBrandIcon';
import {
  HorusCreatorsIcon,
  HorusHomeIcon,
  HorusMatchesIcon,
  HorusTeamsIcon,
  HorusTournamentsIcon,
} from './HorusNavIcons';
import type { Lang, NavSection } from '../types';
import type { LiveTwitchStreamInfo } from '../services/riotApi';
import type { SearchSuggestion } from './GlobalSearchView';
import { getGameColors } from '../utils/gameColors';

interface AppShellProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSubmitSearch?: (q: string) => void;
  searchSuggestions?: SearchSuggestion[];
  lang: Lang;
  onToggleLang: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  savedCount: number;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  liveVersion: string;
  backdropGame?: 'wild-rift' | 'lol-pc' | 'valorant' | null;
  liveTwitchMap?: Record<string, LiveTwitchStreamInfo>;
  liveKickMap?: Record<string, LiveTwitchStreamInfo>;
  liveYoutubeMap?: Record<string, LiveTwitchStreamInfo>;
  authUser?: AuthUser | null;
  onAuthSuccess?: (user: AuthUser, data?: UserCloudData) => void;
  onLogout?: () => Promise<void> | void;
  getLocalSyncSnapshot?: () => Partial<UserCloudData>;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onSelectSection,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  searchSuggestions = [],
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  savedCount: _savedCount,
  showSavedOnly: _showSavedOnly,
  onToggleSavedOnly: _onToggleSavedOnly,
  liveVersion: _liveVersion,
  backdropGame = null,
  liveTwitchMap,
  liveKickMap,
  liveYoutubeMap,
  authUser = null,
  onAuthSuccess,
  onLogout,
  getLocalSyncSnapshot,
  children,
}) => {
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [welcomeBanner, setWelcomeBanner] = useState(false);
  const [showCoachModal, setShowCoachModal] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.location.pathname.toLowerCase() === '/horus-ai';
    } catch {
      return false;
    }
  });
  const [coachFullPage, setCoachFullPage] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.location.pathname.toLowerCase() === '/horus-ai';
    } catch {
      return false;
    }
  });
  const [showHorusTip, setShowHorusTip] = useState(false);
  const [horusTipText, setHorusTipText] = useState('');
  const [hasOpenedCoach, setHasOpenedCoach] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.location.pathname.toLowerCase() === '/horus-ai';
    } catch {
      return false;
    }
  });
  const [fabHidden, setFabHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem('horus_fab_hidden_v1') === '1';
    } catch {
      return false;
    }
  });
  const [avatarUrl, setAvatarUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('horus_user_avatar_v1') || '';
    } catch {
      return '';
    }
  });
  const avatarInputRef = React.useRef<HTMLInputElement | null>(null);
  const handleAvatarFile = (file?: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setAvatarUrl(dataUrl);
        try {
          localStorage.setItem('horus_user_avatar_v1', dataUrl);
          window.dispatchEvent(new Event('horus:cloud-sync-needed'));
        } catch {
          // ignore
        }
      };
      if (typeof reader.result === 'string') img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  const setFabHiddenPersist = (hide: boolean) => {
    setFabHidden(hide);
    try {
      localStorage.setItem('horus_fab_hidden_v1', hide ? '1' : '0');
      window.dispatchEvent(new Event('horus:cloud-sync-needed'));
    } catch {
      // ignore
    }
  };
  useEffect(() => {
    const onPrefsSynced = () => {
      try {
        setFabHidden(localStorage.getItem('horus_fab_hidden_v1') === '1');
        setAvatarUrl(localStorage.getItem('horus_user_avatar_v1') || '');
      } catch {
        // ignore
      }
    };
    const onOpenAuthModal = () => {
      setAuthError(null);
      setShowAuthModal(true);
    };
    const onAudioPlayerChange = (e: Event) => {
      const open = Boolean((e as CustomEvent<{ open?: boolean }>).detail?.open);
      setAudioPlayerOpen(open);
    };
    window.addEventListener('horus:prefs-synced', onPrefsSynced);
    window.addEventListener('horus:open-auth-modal', onOpenAuthModal);
    window.addEventListener('horus:audio-player-change', onAudioPlayerChange);
    return () => {
      window.removeEventListener('horus:prefs-synced', onPrefsSynced);
      window.removeEventListener('horus:open-auth-modal', onOpenAuthModal);
      window.removeEventListener('horus:audio-player-change', onAudioPlayerChange);
    };
  }, []);
  const [audioPlayerOpen, setAudioPlayerOpen] = useState(false);
  const [settingsNotifyOn, setSettingsNotifyOn] = useState<boolean>(() => {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('horus_live_notify_enabled') === '1';
    } catch {
      return false;
    }
  });
  const [settingsNotifyMsg, setSettingsNotifyMsg] = useState<string | null>(null);
  const toggleCoachPopup = () => {
    setHasOpenedCoach(true);
    if (showCoachModal && !coachFullPage) {
      setShowCoachModal(false);
    } else {
      setCoachFullPage(false);
      setShowCoachModal(true);
    }
  };
  const [fabPos, setFabPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 16, y: 500 };
    const w = window.innerWidth;
    const h = window.innerHeight;
    const defaultX = Math.max(12, w - 62);
    const defaultY = Math.max(72, h - (w < 1024 ? 132 : 76));
    try {
      const saved = JSON.parse(localStorage.getItem('horus_fab_pos_v1') || 'null') as { side?: 'left' | 'right'; y?: number } | null;
      if (saved && typeof saved.y === 'number') {
        const clampedY = Math.min(Math.max(72, saved.y), Math.max(72, h - 72));
        const x = saved.side === 'left' ? 12 : defaultX;
        return { x, y: clampedY };
      }
    } catch {
      // ignore
    }
    return { x: defaultX, y: defaultY };
  });
  const [fabDragging, setFabDragging] = useState(false);
  const [fabMoved, setFabMoved] = useState(false);
  const [fabOverDismiss, setFabOverDismiss] = useState(false);
  const [fabScrollHidden, setFabScrollHidden] = useState(false);
  const lastScrollYRef = React.useRef(0);
  React.useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      const delta = y - lastScrollYRef.current;
      if (y > 180 && delta > 14) {
        setFabScrollHidden(true);
      } else if (delta < -10 || y <= 80) {
        setFabScrollHidden(false);
      }
      lastScrollYRef.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const fabDragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  React.useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    setFabPos((prev) => ({
      x: lang === 'ar' ? 12 : Math.max(12, w - 62),
      y: Math.min(Math.max(72, prev.y), Math.max(72, h - (w < 1024 ? 130 : 72))),
    }));
  }, [lang]);

  React.useEffect(() => {
    const onResize = () => {
      setFabPos((prev) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        return {
          x: lang === 'ar' ? 12 : Math.max(12, w - 62),
          y: Math.min(Math.max(72, prev.y), Math.max(72, h - (w < 1024 ? 130 : 72))),
        };
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    if (fabHidden || (showCoachModal && coachFullPage)) return;
    const tipsAr = [
      'تقدر تبعتلي سكرين شوت لأي ماتش وأحلل لك مين الغلطان وإيه البيلد الصح 📸',
      'ضد فريق فيه هيل كتير؟ اشتري Anti-Heal بدري قبل ما الفايت يتصعب.',
      'لو خسرت اللين، ركّز على الفارم تحت التاور وما تدخلش فايتات خسرانة.',
      'تقدر تفتح سوبك AI وترفع سكرين شوت لأي ماتش نحلله بالكامل!',
    ];
    const tipsEn = [
      'Upload a match screenshot in Sobek AI and I will break down mistakes & counter picks.',
      'Facing heavy healing? Grab early Anti-Heal before mid-game fights.',
      'You can paste any match screenshot directly into Sobek AI with Ctrl + V!',
    ];
    const TIPS = lang !== 'en' ? tipsAr : tipsEn;
    try {
      const lastTs = Number(localStorage.getItem('horus_fab_tip_ts_v1') || '0');
      const hoursSince = (Date.now() - lastTs) / (1000 * 60 * 60);
      if (hoursSince < 12) return;
      const idx = Number(localStorage.getItem('horus_fab_tip_idx_v1') || '0') % TIPS.length;
      const showTimer = window.setTimeout(() => {
        setHorusTipText(TIPS[idx]);
        setShowHorusTip(true);
        try {
          localStorage.setItem('horus_fab_tip_ts_v1', String(Date.now()));
          localStorage.setItem('horus_fab_tip_idx_v1', String((idx + 1) % TIPS.length));
        } catch {}
      }, 2800);
      const hideTimer = window.setTimeout(() => setShowHorusTip(false), 11500);
      return () => {
        window.clearTimeout(showTimer);
        window.clearTimeout(hideTimer);
      };
    } catch {
      return;
    }
  }, [fabHidden, showCoachModal, coachFullPage, lang]);

  const isAiPath = (p: string) => {
    const low = p.toLowerCase();
    return low === '/sobek-ai' || low === '/horus-ai';
  };

  useEffect(() => {
    const syncCoachRoute = () => {
      if (isAiPath(window.location.pathname)) {
        setHasOpenedCoach(true);
        setCoachFullPage(true);
        setShowCoachModal(true);
        if (window.location.pathname.toLowerCase() === '/horus-ai') {
          window.history.replaceState({}, '', '/sobek-ai');
        }
      }
    };
    syncCoachRoute();
    window.addEventListener('popstate', syncCoachRoute);
    return () => window.removeEventListener('popstate', syncCoachRoute);
  }, []);

  useEffect(() => {
    if (isAiPath(window.location.pathname)) return;
    setShowCoachModal(false);
    setCoachFullPage(false);
  }, [activeSection]);

  const openCoachFullPage = () => {
    setHasOpenedCoach(true);
    if (fabHidden) setFabHiddenPersist(false);
    if (showCoachModal && coachFullPage) {
      setShowCoachModal(false);
      setCoachFullPage(false);
      if (isAiPath(window.location.pathname)) {
        window.history.pushState({}, '', '/');
      }
    } else {
      setCoachFullPage(true);
      setShowCoachModal(true);
      if (window.location.pathname.toLowerCase() !== '/sobek-ai') {
        window.history.pushState({}, '', '/sobek-ai');
      }
      // Notify App router so the underlying view (e.g. lore story & its audio player)
      // unmounts completely when Sobek AI opens as its own full page.
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const drawerSearchInputRef = React.useRef<HTMLInputElement | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<{
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  } | null>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches;
  });
  const [showIosInstallHint, setShowIosInstallHint] = useState(false);
  const isIosSafari = React.useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as unknown as {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
      });
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsAppInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredInstallPrompt) {
      await deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredInstallPrompt(null);
      }
      return;
    }
    if (isIosSafari) {
      setShowIosInstallHint((v) => !v);
    }
  };
  const [customBackdrop, setCustomBackdrop] = useState<{ img: string; glow?: string } | null>(null);
  const supportBtnRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    const handleBackdropChange = (e: Event) => {
      const detail = (e as CustomEvent<{ img?: string | null; glow?: string }>).detail;
      if (detail?.img) {
        setCustomBackdrop({ img: detail.img, glow: detail.glow });
      } else {
        setCustomBackdrop(null);
      }
    };
    window.addEventListener('horus-backdrop-change', handleBackdropChange);
    return () => window.removeEventListener('horus-backdrop-change', handleBackdropChange);
  }, []);

  React.useEffect(() => {
    setCustomBackdrop(null);
  }, [activeSection]);

  React.useEffect(() => {
    const handleOpenSupport = () => setShowSupportModal(true);
    window.addEventListener('horus-open-support', handleOpenSupport);
    return () => window.removeEventListener('horus-open-support', handleOpenSupport);
  }, []);

  React.useEffect(() => {
    if (!showSupportModal && !mobileMenuOpen && !showAuthModal && !moreMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSupportModal) {
          setShowSupportModal(false);
          supportBtnRef.current?.focus();
        }
        if (showAuthModal) {
          setShowAuthModal(false);
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
        if (moreMenuOpen) {
          setMoreMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSupportModal, mobileMenuOpen, showAuthModal, moreMenuOpen]);

  // The drawer and auth/support sheets cover the page; stop the page behind
  // them from scrolling on touch while they are open.
  React.useEffect(() => {
    if (!mobileMenuOpen && !showAuthModal && !showSupportModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen, showAuthModal, showSupportModal]);

  const supportPhone = '01005130715';

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(supportPhone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // ignore
    }
  };
  const getSectionHref = (id: NavSection) => {
    if (id === 'home') return '/';
    if (id === 'wild-rift') return '/wild-rift/all';
    if (id === 'lol-pc') return '/lol-pc/all';
    if (id === 'items') return '/items/wild-rift';
    if (id === 'matches') return '/esports/matches/all';
    if (id === 'esports') return '/esports/tournaments/all';
    if (id === 'teams') return '/esports/teams/all';
    if (id === 'streamers') return '/streamers/all';
    return `/${id}`;
  };

  const navItems: {
    id: NavSection;
    labelAr: string;
    labelEn: string;
    icon: React.ReactNode;
    group?: 'tools' | 'esports';
  }[] = [
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'OVERVIEW', icon: <HorusHomeIcon className="w-4 h-4" /> },
    { id: 'wild-rift', labelAr: 'وايلد ريفت', labelEn: 'WILD RIFT', icon: <BrandMark brand="wild-rift" className="w-6 h-4" /> },
    { id: 'lol-pc', labelAr: 'LoL PC', labelEn: 'LoL PC', icon: <BrandMark brand="lol-pc" className="w-4 h-4" /> },
    { id: 'valorant', labelAr: 'فالورانت', labelEn: 'VALORANT', icon: <BrandMark brand="valorant" className="w-4 h-4" /> },
    { id: 'esports', labelAr: 'البطولات', labelEn: 'TOURNAMENTS', icon: <HorusTournamentsIcon className="w-4 h-4" /> },
    { id: 'streamers', labelAr: 'صنّاع المحتوى', labelEn: 'CREATORS', icon: <HorusCreatorsIcon className="w-4 h-4" /> },
    { id: 'items', labelAr: 'الأدوات', labelEn: 'ITEMS', icon: <Package className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'lore', labelAr: 'القصة والعوالم', labelEn: 'LORE', icon: <ScrollText className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'glossary', labelAr: 'المصطلحات', labelEn: 'GLOSSARY', icon: <BookOpen className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'tips', labelAr: 'النصائح والتريكات', labelEn: 'TIPS & TRICKS', icon: <Lightbulb className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'leaks', labelAr: 'التسريبات', labelEn: 'LEAKS', icon: <Radio className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'matches', labelAr: 'المباريات', labelEn: 'MATCHES', icon: <HorusMatchesIcon className="w-4 h-4" />, group: 'esports' },
    { id: 'teams', labelAr: 'الفرق', labelEn: 'TEAMS', icon: <HorusTeamsIcon className="w-4 h-4" />, group: 'esports' },
  ];
  const primaryNavItems = navItems.filter((i) => !i.group);
  const toolsNavItems = navItems.filter((i) => i.group === 'tools');
  const esportsMoreNavItems = navItems.filter((i) => i.group === 'esports');
  const moreNavItems = navItems.filter((i) => Boolean(i.group));
  const isMoreActive = moreNavItems.some((i) => i.id === activeSection);
  // Same live indicator everywhere: the mobile bottom bar already had it, the
  // desktop header and the drawer did not.
  const hasLiveCreators =
    Object.keys(liveTwitchMap || {}).length > 0 ||
    Object.keys(liveKickMap || {}).length > 0 ||
    Object.keys(liveYoutubeMap || {}).length > 0;

  const getNavActiveColors = (id: NavSection) => {
    if (id === 'wild-rift' || id === 'lol-pc' || id === 'valorant') {
      const c = getGameColors(id, theme);
      return { bg: c.accent, text: c.activeText };
    }
    return theme === 'light' ? { bg: '#8a6d32', text: '#ffffff' } : { bg: '#cdae6e', text: 'var(--on-brand)' };
  };

  const GAME_BACKDROPS: Record<'wild-rift' | 'lol-pc' | 'valorant', { img: string; glow: string }> = {
    'wild-rift': {
      img: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Gwen_0.jpg',
      glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(56, 189, 248, 0.22), transparent 65%)',
    },
    'lol-pc': {
      img: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Zaahen_0.jpg',
      glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(200, 170, 110, 0.22), transparent 65%)',
    },
    valorant: {
      img: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/listviewicon.png',
      glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 70, 85, 0.22), transparent 65%)',
    },
  };
  const activeBackdrop = customBackdrop || (backdropGame ? GAME_BACKDROPS[backdropGame] : null);

  return (
    <div className="flex flex-col relative overflow-x-clip" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* Dynamic Reactive Per-Game / Per-Character Atmospheric Backdrop */}
      {/* Anchored to the top of the page, not the viewport: a fixed layer carried
          its fade edge down the screen with the scroll, so whatever content crossed
          that edge looked lighter than the content below it. Static and hero-height
          means the fade finishes once, above the page content. */}
      {activeBackdrop && theme === 'dark' && (
        <div className="absolute inset-x-0 top-0 h-[480px] sm:h-[520px] pointer-events-none z-0 overflow-hidden">
          <img
            key={activeBackdrop.img}
            src={activeBackdrop.img}
            alt=""
            decoding="async"
            className={`w-full h-full object-cover object-top animate-backdrop-enter brightness-50 saturate-75 ${
              theme === 'dark' ? 'opacity-[0.06]' : 'opacity-[0.03]'
            }`}
          />
          {activeBackdrop.glow && <div className="absolute inset-0 transition-opacity duration-500 opacity-35" style={{ background: activeBackdrop.glow }} />}
          <div
            className="absolute inset-0"
            style={{
              background:
                theme === 'dark'
                  ? 'linear-gradient(180deg, rgba(11,14,20,0.82) 0%, rgba(11,14,20,0.62) 40%, var(--bg-base) 82%)'
                  : 'linear-gradient(180deg, rgba(244,245,247,0.94) 0%, rgba(244,245,247,0.88) 45%, var(--bg-base) 88%)',
            }}
          />
        </div>
      )}
      {/* Keyboard users get to the content before the eleven header controls. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[80] focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold focus:text-sm"
        style={{ backgroundColor: 'var(--brand-gold)', color: '#0b0e14' }}
      >
        {lang !== 'en' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
      </a>
      {/* Riot-Style Top Bar */}
      <header
        className="fixed top-0 inset-x-0 z-40 border-b"
        style={{ backgroundColor: 'var(--header-bg)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="page-wrap h-14 flex items-center justify-between gap-3">
          {/* Start Cluster: Menu + Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={lang !== 'en' ? 'القائمة والإعدادات' : 'Menu and Settings'}
              aria-expanded={mobileMenuOpen}
              className="w-9 h-9 flex items-center justify-center rounded-md cursor-pointer transition-colors shrink-0 hover:bg-white/[0.06]"
              style={{
                backgroundColor: mobileMenuOpen ? 'rgba(205, 174, 110, 0.14)' : 'transparent',
                color: mobileMenuOpen ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setShowCoachModal(false);
                setCoachFullPage(false);
                onSelectSection('home');
              }}
              aria-label={lang !== 'en' ? 'SOBEK GG الرئيسية' : 'SOBEK GG Home'}
              className="flex items-center gap-2 text-start shrink-0 cursor-pointer h-9" dir="ltr"
            >
              <img
                src={BRAND_MARK}
                alt=""
                width={26}
                height={26}
                draggable={false}
                className="w-6 h-6 shrink-0 object-contain select-none"
              />
              <span className="font-display font-black text-sm sm:text-[15px] tracking-tight uppercase leading-none">
                SOBEK <span style={{ color: 'var(--brand-gold)' }}>GG</span>
              </span>
            </a>
          </div>

          {/* Desktop Navigation — Tabs with crisp BrandMark & Horus Icons */}
          <nav
            aria-label={lang !== 'en' ? 'التنقل الرئيسي' : 'Main Navigation'}
            className="hidden lg:flex items-center h-full gap-0.5 xl:gap-1 min-w-0"
          >
            {primaryNavItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    setShowCoachModal(false);
                    setCoachFullPage(false);
                    onSelectSection(item.id);
                  }}
                  className={`${item.id === 'esports' ? 'hidden xl:inline-flex' : 'inline-flex'} relative h-full px-2.5 xl:px-3 items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 border-b-2`}
                  style={{
                    borderColor: active && !(showCoachModal && coachFullPage) ? 'var(--brand-gold)' : 'transparent',
                    color: active && !(showCoachModal && coachFullPage) ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <span
                    className="relative shrink-0 inline-flex items-center justify-center"
                    style={{
                      color: active && !(showCoachModal && coachFullPage) ? 'var(--brand-gold)' : 'inherit',
                      opacity: active && !(showCoachModal && coachFullPage) ? 1 : 0.85,
                    }}
                  >
                    {item.icon}
                    {item.id === 'streamers' && hasLiveCreators && (
                      <span
                        aria-hidden
                        className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-red-500 animate-pulse ring-[1.5px] ring-[#090d16]"
                      />
                    )}
                  </span>
                  <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                </a>
              );
            })}

            {/* Organized Dropdown for Tools, Glossary, Leaks & Esports Hub */}
            <div className="relative h-full flex items-center">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((v) => !v)}
                aria-expanded={moreMenuOpen}
                aria-label={lang !== 'en' ? 'الأدوات والمزيد' : 'Tools & More'}
                className="h-full px-3 inline-flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2 hover:text-[var(--text-primary)]"
                style={{
                  borderColor: isMoreActive ? 'var(--brand-gold)' : 'transparent',
                  color: isMoreActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <span>{lang !== 'en' ? 'المزيد' : 'More'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                  <div
                    className="animate-horus-dropdown absolute top-full mt-2 end-0 z-50 w-60 rounded-xl p-2 border shadow-2xl space-y-0.5 backdrop-blur-xl"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    {[...toolsNavItems, ...esportsMoreNavItems].map((item) => {
                      const active = activeSection === item.id;
                      return (
                        <a
                          key={item.id}
                          href={getSectionHref(item.id)}
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectSection(item.id);
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 min-h-[38px] rounded-lg flex items-center gap-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
                          style={{
                            backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                            color: active ? 'var(--brand-gold)' : 'var(--text-primary)',
                          }}
                        >
                          <span
                            className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                            style={{ backgroundColor: 'var(--bg-muted)', color: active ? 'var(--brand-gold)' : 'var(--accent-blue)' }}
                          >
                            {item.icon}
                          </span>
                          <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Utility Cluster — Minimal Flat Controls */}
          <div className="flex items-center gap-1.5 justify-end shrink-0">

            <button
              type="button"
              onClick={openCoachFullPage}
              aria-expanded={showCoachModal && coachFullPage}
              aria-label={lang !== 'en' ? 'صفحة سوبك AI الكاملة' : 'Sobek AI Full Page'}
              className="h-9 px-2.5 sm:px-3 rounded-md flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors shrink-0 border hover:bg-white/[0.06]"
              style={{
                backgroundColor: showCoachModal && coachFullPage ? 'var(--bg-elevated)' : 'transparent',
                borderColor: showCoachModal && coachFullPage ? 'var(--brand-gold)' : 'var(--border-subtle)',
                color: showCoachModal && coachFullPage ? 'var(--brand-gold)' : 'var(--text-primary)',
              }}
            >
              <img
                src={BRAND_MARK}
                alt=""
                width={16}
                height={16}
                draggable={false}
                className="w-4 h-4 object-contain shrink-0 select-none"
              />
              <span>{lang !== 'en' ? 'سوبك AI' : 'AI Coach'}</span>
              <span
                dir="ltr"
                className="px-1 py-0.5 rounded text-[8px] font-black uppercase tracking-wider leading-none border"
                style={{
                  color: 'var(--brand-gold)',
                  borderColor: 'rgba(205,174,110,0.45)',
                  backgroundColor: 'rgba(205,174,110,0.12)',
                }}
              >
                BETA
              </span>
            </button>
            {!isAppInstalled && (deferredInstallPrompt || isIosSafari) && (
              <button
                type="button"
                onClick={handleInstallApp}
                aria-label={lang !== 'en' ? 'تثبيت التطبيق' : 'Install App'}
                className="hidden sm:inline-flex h-9 px-2.5 rounded-md items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors border hover:bg-white/10 shrink-0"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <Download className="w-3.5 h-3.5 shrink-0 text-[var(--brand-gold)]" />
                <span className="hidden xl:inline">{lang !== 'en' ? 'تثبيت' : 'Install'}</span>
              </button>
            )}
            <div className="relative group hidden sm:inline-flex shrink-0">
              <button
                type="button"
                onClick={() => setShowSupportModal(true)}
                aria-label={lang !== 'en' ? 'ادعم المنصة' : 'Support SOBEK GG'}
                className="inline-flex h-9 px-2.5 rounded-md items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors border hover:bg-amber-500/15"
                style={{
                  borderColor: 'rgba(217, 168, 78, 0.45)',
                  color: 'var(--brand-gold)',
                  backgroundColor: 'rgba(217, 168, 78, 0.08)',
                }}
              >
                <Coffee className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">{lang !== 'en' ? 'ادعم المنصة' : 'Support'}</span>
              </button>
              <div
                role="tooltip"
                dir={lang !== 'en' ? 'rtl' : 'ltr'}
                className="pointer-events-none absolute top-full end-0 mt-2.5 w-64 rounded-xl border p-3 shadow-2xl opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 z-50 text-start"
                style={{
                  backgroundColor: '#0e1422',
                  borderColor: 'rgba(217, 168, 78, 0.4)',
                  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)',
                }}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--brand-gold)' }}>
                  <Coffee className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang !== 'en' ? 'ساعدنا نخلّي المنصة مجانية' : 'Help keep SOBEK GG free'}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en'
                    ? 'المنصة مرفوعة على سيرفرات مدفوعة — دعمكم البسيط بيفرق معانا جدًا عشان نكمّل ونطوّر أكتر.'
                    : 'We run on paid servers — your support helps us keep building and improving.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setShowAuthModal(true);
              }}
              aria-label={authUser ? authUser.username : (lang !== 'en' ? 'الحساب والمزامنة' : 'Account & Sync')}
              title={authUser ? `${authUser.username} (${authUser.email})` : (lang !== 'en' ? 'تسجيل الدخول (اختياري)' : 'Login / Sync (Optional)')}
              className="min-h-[38px] px-2 sm:px-2.5 flex items-center gap-1.5 rounded-md cursor-pointer transition-colors shrink-0 hover:bg-white/[0.06] text-xs font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="relative flex items-center justify-center">
                {authUser && avatarUrl ? (
                  <img src={avatarUrl} alt={authUser.username} className="w-5 h-5 rounded-full object-cover ring-1 ring-emerald-400" />
                ) : (
                  <User className="w-4 h-4" style={{ color: authUser ? '#22c55e' : 'var(--text-secondary)' }} />
                )}
                {authUser && !avatarUrl && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#0b0e14]" />
                )}
              </span>
              <span className="hidden xl:inline max-w-[90px] truncate">
                {authUser ? authUser.username : (lang !== 'en' ? 'حسابي' : 'Account')}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* On phones, the game switcher stays in a compact second row under the app bar. */}
      <nav className={`mobile-game-switcher fixed top-14 inset-x-0 z-30 ${showCoachModal && coachFullPage ? 'hidden' : 'flex'} lg:hidden`} aria-label={lang !== 'en' ? 'اختيار اللعبة' : 'Choose game'}>
        {([
          { id: 'wild-rift' as const, ar: 'Wild Rift', en: 'Wild Rift', brand: 'wild-rift' as const },
          { id: 'lol-pc' as const, ar: 'LoL PC', en: 'LoL PC', brand: 'lol-pc' as const },
          { id: 'valorant' as const, ar: 'VALORANT', en: 'VALORANT', brand: 'valorant' as const },
        ]).map((game) => {
          const active = activeSection === game.id || backdropGame === game.id;
          const accent = getGameColors(game.id, theme).accent;
          return (
            <a
              key={game.id}
              href={getSectionHref(game.id)}
              aria-current={active ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelectSection(game.id);
              }}
              className="mobile-game-switcher__item flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold"
              style={{ '--game-accent': accent } as React.CSSProperties}
            >
              <BrandMark brand={game.brand} className="w-4 h-4 shrink-0" />
              {lang !== 'en' ? game.ar : game.en}
            </a>
          );
        })}
      </nav>

      {/* Side Drawer (Slides from Right in Arabic RTL, Left in English LTR — like YouTube) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex justify-start"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={lang !== 'en' ? 'القائمة الرئيسية والإعدادات' : 'Main Menu & Settings'}
            className="animate-horus-sidebar w-80 max-w-[85vw] h-full p-5 flex flex-col justify-between border-e overflow-y-auto shadow-2xl"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5" dir="ltr">
                  <img
                    src={BRAND_MARK}
                    alt="SOBEK GG"
                    width={28}
                    height={28}
                    draggable={false}
                    className="w-7 h-7 shrink-0 object-contain select-none"
                  />
                  <span className="font-display font-semibold text-base tracking-wider uppercase">
                    SOBEK <span style={{ color: 'var(--brand-gold)' }}>GG</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                  aria-label={lang !== 'en' ? 'إغلاق القائمة' : 'Close menu'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="h-10 rounded-lg border flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer transition-colors hover:bg-white/[0.06]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Globe className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                  <span>{lang !== 'en' ? 'English' : 'العربية'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="h-10 rounded-lg border flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer transition-colors hover:bg-white/[0.06]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                      <span>{lang !== 'en' ? 'فاتح' : 'Light'}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                      <span>{lang !== 'en' ? 'داكن' : 'Dark'}</span>
                    </>
                  )}
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim() && onSubmitSearch) {
                    onSubmitSearch(searchQuery.trim());
                    setMobileMenuOpen(false);
                  }
                }}
                className="space-y-2"
              >
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    ref={drawerSearchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    aria-label={lang !== 'en' ? 'ابحث عن بطل أو عميل أو أداة أو صانع محتوى أو بطولة' : 'Search champion, agent, item, creator, or tournament'}
                    placeholder={lang === 'ar' ? 'ابحث عن بطل أو عميل أو أداة أو صانع محتوى أو بطولة...' : 'Search champion, agent, item, creator, or tournament...'}
                    className="w-full min-h-[44px] text-sm py-2.5 ps-10 pe-3.5 rounded-lg border outline-none"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </div>
                {searchQuery.trim().length > 0 && searchSuggestions.length > 0 && (
                  <div
                    className="rounded-lg border p-1.5 space-y-1 max-h-56 overflow-y-auto"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    {searchSuggestions.slice(0, 5).map((s) => (
                      <a
                        key={s.id}
                        href={s.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors min-h-[44px]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">{s.title}</div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{s.subtitle}</div>
                        </div>
                      </a>
                    ))}
                    {onSubmitSearch && (
                      <button
                        type="submit"
                        className="w-full min-h-[44px] rounded-lg text-xs font-semibold text-center cursor-pointer"
                        style={{ color: 'var(--accent-blue)' }}
                      >
                        {lang !== 'en' ? `عرض كل النتائج (${searchSuggestions.length}+)` : `View all results (${searchSuggestions.length}+)`}
                      </button>
                    )}
                  </div>
                )}
              </form>

              <nav className="flex flex-col gap-1">
                <div className="px-2 pt-1 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'الألعاب والصفحات' : 'Games & Pages'}
                </div>
                {primaryNavItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={getSectionHref(item.id)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.05]"
                      style={{
                        backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                        color: active ? getNavActiveColors(item.id).bg : 'var(--text-primary)',
                      }}
                    >
                      <span className="relative inline-flex items-center justify-center">
                        {item.icon}
                        {item.id === 'streamers' && hasLiveCreators && (
                          <span className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-red-500 animate-pulse ring-[1.5px] ring-[#090d16]" />
                        )}
                      </span>
                      <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCoachFullPage();
                  }}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.05]"
                  style={{
                    backgroundColor: showCoachModal && coachFullPage ? 'var(--bg-elevated)' : 'transparent',
                    color: showCoachModal && coachFullPage ? 'var(--brand-gold)' : 'var(--text-primary)',
                  }}
                >
                  <img src={BRAND_MARK} alt="" width={16} height={16} className="w-4 h-4 object-contain shrink-0" />
                  <span>{lang !== 'en' ? 'سوبك AI — الشات وتحليل الماتشات' : 'Sobek AI — Chat & Match Analyzer'}</span>
                </button>

                <div className="px-2 pt-3 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider border-t mt-2" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'الأدوات والمصادر' : 'Tools & Guides'}
                </div>
                {toolsNavItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={getSectionHref(item.id)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.05]"
                      style={{
                        backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                        color: active ? 'var(--brand-gold)' : 'var(--text-primary)',
                      }}
                    >
                      {item.icon}
                      <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}

                <div className="px-2 pt-3 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider border-t mt-2" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'الرياضات والمجتمع' : 'Esports & Community'}
                </div>
                {esportsMoreNavItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={getSectionHref(item.id)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.05]"
                      style={{
                        backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                        color: active ? 'var(--brand-gold)' : 'var(--text-primary)',
                      }}
                    >
                      {item.icon}
                      <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}

                {/* Settings, Theme, Language, Account & Support inside the 3-lines Menu */}
                <div className="px-2 pt-3 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider border-t mt-2" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'الإعدادات والحساب' : 'Settings & Account'}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSelectSection('settings');
                  }}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center justify-between gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center gap-3">
                    <Settings className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                    <span>{lang !== 'en' ? 'الإعدادات ولوحة التحكم' : 'Settings & Control Panel'}</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center justify-between gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center gap-3">
                    {theme === 'dark' ? <Sun className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} /> : <Moon className="w-4 h-4 text-slate-500" />}
                    <span>{lang !== 'en' ? 'المظهر' : 'Theme'}</span>
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
                    {theme === 'dark' ? (lang !== 'en' ? 'ليلي' : 'Dark') : (lang !== 'en' ? 'نهاري' : 'Light')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleLang}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center justify-between gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center gap-3">
                    <Globe className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
                    <span>{lang !== 'en' ? 'اللغة' : 'Language'}</span>
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'العربية' : 'English'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthError(null);
                    setShowAuthModal(true);
                  }}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg flex items-center justify-between gap-3 text-sm font-semibold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4" style={{ color: authUser ? '#22c55e' : 'var(--text-secondary)' }} />
                    <span>{authUser ? authUser.username : (lang !== 'en' ? 'حسابي والمزامنة' : 'Account & Sync')}</span>
                  </span>
                  {authUser && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                      {lang !== 'en' ? 'متصل' : 'Synced'}
                    </span>
                  )}
                </button>

                {!isAppInstalled && (deferredInstallPrompt || isIosSafari) && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={handleInstallApp}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border flex items-center gap-3 text-sm font-bold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Download className="w-4 h-4 shrink-0 text-[var(--brand-gold)]" />
                      <span className="min-w-0">
                        <span className="block">{lang !== 'en' ? 'تثبيت التطبيق' : 'Install App'}</span>
                        <span className="block text-[10.5px] font-medium mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en'
                            ? 'افتح SOBEK GG مباشرة من الشاشة الرئيسية.'
                            : 'Open SOBEK GG directly from your home screen.'}
                        </span>
                      </span>
                    </button>
                    {showIosInstallHint && isIosSafari && (
                      <p className="mt-1.5 px-2 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en'
                          ? 'على آيفون: اضغط زر المشاركة (Share) بالأسفل ثم اختر «إضافة إلى الشاشة الرئيسية».'
                          : 'On iPhone: tap Share below, then choose "Add to Home Screen".'}
                      </p>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowSupportModal(true);
                  }}
                  className="w-full mt-2 px-3.5 py-2.5 min-h-[44px] rounded-lg border flex items-center gap-3 text-sm font-bold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'rgba(245, 158, 11, 0.45)',
                    color: 'var(--brand-gold)',
                  }}
                >
                  <Coffee className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-gold)' }} />
                  <span className="min-w-0">
                    <span className="block">{lang !== 'en' ? 'ادعم المنصة' : 'Support Us'}</span>
                    <span className="block text-[10.5px] font-medium mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {lang !== 'en'
                        ? 'مرفوعة على سيرفرات مدفوعة — دعمكم يساعدنا نكمّل.'
                        : 'Hosted on paid servers — your support keeps us going.'}
                    </span>
                  </span>
                </button>
              </nav>
            </div>
          </aside>
        </div>
      )}

      {welcomeBanner && (
        <div
          role="status"
          className="animate-horus-dropdown fixed top-20 inset-x-4 sm:inset-x-auto sm:end-6 sm:w-[400px] z-[65] rounded-2xl border p-4 shadow-2xl flex items-start gap-3"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--brand-gold)', color: 'var(--text-primary)' }}
        >
          <img src={BRAND_MARK} alt="" width={28} height={28} className="horus-ai-eye w-7 h-7 object-contain shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1 text-xs leading-relaxed">
            <div className="font-black text-sm mb-1" style={{ color: 'var(--brand-gold)' }}>
              {lang !== 'en' ? 'أهلاً بك يا بطل مع سوبك!' : 'Welcome, Champion, to SOBEK GG!'}
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'أقدر أساعدك إزاي؟ أنا الكوتش بتاعك يا باشا, وتقدر تلاقي عندنا دليل الأبطال والأدوات، البيلدات، صنّاع المحتوى، البطولات والمباريات المباشرة، وكمان سوبك AI يجاوبك في أي وقت!'
                : 'How can I help you today? I am your personal AI coach — explore champion guides, items, builds, live creators, esports tournaments, and ask Sobek AI anytime!'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWelcomeBanner(false)}
            aria-label={lang !== 'en' ? 'إغلاق' : 'Close'}
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* No z-index here: it created a stacking context that trapped in-page
          modals (z-50) below the fixed header and bottom nav (z-40). */}
      <main id="main-content" tabIndex={-1} className="relative pt-[6.125rem] lg:pt-16 pb-40 lg:pb-12">{children}</main>

      <nav className={`app-bottom-nav fixed inset-x-0 bottom-0 z-40 ${showCoachModal && coachFullPage ? 'hidden' : 'grid'} grid-cols-5 lg:hidden`} aria-label={lang !== 'en' ? 'التنقل السفلي' : 'Bottom navigation'}>
        {([
          { id: 'home' as const, ar: 'الرئيسية', en: 'Home', icon: <HorusHomeIcon className="h-[18px] w-[18px]" /> },
          { id: 'matches' as const, ar: 'المباريات', en: 'Matches', icon: <HorusMatchesIcon className="h-[18px] w-[18px]" /> },
          { id: 'esports' as const, ar: 'البطولات', en: 'Tournaments', icon: <HorusTournamentsIcon className="h-[18px] w-[18px]" /> },
          { id: 'teams' as const, ar: 'الفرق', en: 'Teams', icon: <HorusTeamsIcon className="h-[18px] w-[18px]" /> },
        ]).map((item) => {
          const active = activeSection === item.id || (item.id === 'esports' && activeSection === 'esports');
          return (
            <a
              key={item.id}
              href={getSectionHref(item.id)}
              aria-current={active ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelectSection(item.id);
              }}
              className="app-bottom-nav__item min-h-[58px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
            >
              {item.icon}
              <span>{lang !== 'en' ? item.ar : item.en}</span>
            </a>
          );
        })}
        <a
          href={getSectionHref('streamers')}
          aria-current={activeSection === 'streamers' ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault();
            onSelectSection('streamers');
          }}
          className="app-bottom-nav__item min-h-[58px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold relative"
        >
          <span className="relative inline-flex items-center justify-center">
            <HorusCreatorsIcon className="h-[18px] w-[18px]" />
            {hasLiveCreators && (
              <span className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-red-500 animate-pulse ring-[1.5px] ring-[#090d16]" />
            )}
          </span>
          <span>{lang !== 'en' ? 'صنّاع المحتوى' : 'Creators'}</span>
        </a>
      </nav>

      {/* Support & Contact Modal (Vodafone Cash + WhatsApp) */}
      {showSupportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => {
            setShowSupportModal(false);
            supportBtnRef.current?.focus();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-modal-title"
            className="w-full max-w-md rounded-xl border p-6 space-y-5"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <Coffee className="w-5 h-5" style={{ color: 'var(--accent-blue)' }} />
                <h3 id="support-modal-title" className="text-lg font-bold">
                  {lang !== 'en' ? 'ادعم منصة SOBEK GG' : 'Support SOBEK GG'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSupportModal(false);
                  supportBtnRef.current?.focus();
                }}
                aria-label={lang !== 'en' ? 'إغلاق نافذة الدعم' : 'Close support modal'}
                className="cursor-pointer p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'المنصة مجانية 100% ومستمرة بدعمكم. تقدر تدعمنا عبر فودافون كاش (داخل مصر) أو PayPal (من أي دولة)، أو تتواصل معنا على واتساب:'
                : '100% free esports platform. Support us via Vodafone Cash (Egypt) or PayPal (worldwide), or reach out directly on WhatsApp:'}
            </p>

            {/* Vodafone Cash Box */}
            <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--accent-blue)' }}>
                  {lang !== 'en' ? 'فودافون كاش (Vodafone Cash)' : 'Vodafone Cash'}
                </span>
                <bdi dir="ltr" className="font-display text-xs" style={{ color: 'var(--text-secondary)' }}>
                  *9*7#
                </bdi>
              </div>

              <div className="flex items-center justify-between gap-2">
                <bdi dir="ltr" className="font-display font-semibold text-xl tracking-wider">
                  {supportPhone}
                </bdi>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="px-4 py-2 min-h-[44px] rounded-lg bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPhone ? (lang !== 'en' ? 'اتنسخ!' : 'Copied!') : lang !== 'en' ? 'نسخ الرقم' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* PayPal (International) */}
            <a
              href="https://paypal.me/MostafaAdel939"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="w-full py-3 min-h-[44px] rounded-lg bg-[#0070ba] hover:bg-[#005ea6] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>PayPal</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            {/* WhatsApp Direct */}
            <a
              href={`https://wa.me/2${supportPhone}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 min-h-[44px] rounded-lg bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {lang !== 'en' ? 'تواصل واتساب ' : 'WhatsApp '}
                <bdi dir="ltr">({supportPhone})</bdi>
              </span>
            </a>
          </div>
        </div>
      )}

      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang !== 'en' ? 'لوحة التحكم والإعدادات' : 'Control Panel & Settings'}
            className="w-full max-w-md rounded-2xl border p-5 sm:p-6 space-y-4 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                <h2 className="text-base font-black">{lang !== 'en' ? 'لوحة التحكم والإعدادات' : 'Control Panel & Settings'}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label={lang !== 'en' ? 'إغلاق' : 'Close'}
                className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Optional Cloud Account & Sync */}
              <div className="p-3.5 rounded-xl border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5" style={{ color: authUser ? '#22c55e' : 'var(--brand-gold)' }} />
                    <span>{authUser ? authUser.username : (lang !== 'en' ? 'الحساب والمزامنة السحابية' : 'Cloud Account & Sync')}</span>
                  </div>
                  <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                    {authUser
                      ? authUser.email
                      : (lang !== 'en' ? 'اختياري: احفظ مفضلتك وشات سوبك بين أجهزتك' : 'Optional: sync favorites & Sobek chats across devices')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setAuthError(null);
                    setShowAuthModal(true);
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
                  style={{
                    backgroundColor: authUser ? 'rgba(34, 197, 94, 0.16)' : 'var(--brand-gold)',
                    color: authUser ? 'var(--emerald-text)' : 'var(--on-brand)',
                  }}
                >
                  {authUser ? (lang !== 'en' ? 'إدارة' : 'Manage') : (lang !== 'en' ? 'دخول / تسجيل' : 'Sign In')}
                </button>
              </div>

              {/* Floating Sobek AI Icon toggle */}
              <div className="p-3.5 rounded-xl border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold">{lang !== 'en' ? 'أيقونة سوبك AI العائمة' : 'Floating Sobek AI Icon'}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'إظهار أو إخفاء الأيقونة العائمة في الموقع' : 'Show or hide the floating AI button'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextHide = !fabHidden;
                    setFabHiddenPersist(nextHide);
                    if (nextHide && showCoachModal && !coachFullPage) setShowCoachModal(false);
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
                  style={{
                    backgroundColor: !fabHidden ? 'var(--brand-gold)' : 'var(--bg-muted)',
                    color: !fabHidden ? 'var(--on-brand)' : 'var(--text-secondary)',
                  }}
                >
                  {!fabHidden ? (lang !== 'en' ? 'ظاهرة' : 'Visible') : (lang !== 'en' ? 'مخفية' : 'Hidden')}
                </button>
              </div>

              {/* Reset floating icon position */}
              <div className="p-3.5 rounded-xl border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold">{lang !== 'en' ? 'مكان أيقونة سوبك' : 'Floating Icon Position'}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'إرجاع الأيقونة للمكان الافتراضي أسفل اليمين' : 'Reset floating icon to bottom-right'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const w = window.innerWidth;
                    const h = window.innerHeight;
                    const defX = Math.max(12, w - 62);
                    const defY = Math.max(72, h - (w < 1024 ? 132 : 76));
                    setFabPos({ x: defX, y: defY });
                    setFabHiddenPersist(false);
                    try {
                      localStorage.removeItem('horus_fab_pos_v1');
                    } catch {
                      // ignore
                    }
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer hover:bg-white/5 shrink-0"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang !== 'en' ? 'إرجاع' : 'Reset'}</span>
                </button>
              </div>

              {/* Live Notifications */}
              <div className="p-3.5 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold">{lang !== 'en' ? 'إشعارات البث المباشر' : 'Live Stream Alerts'}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {lang !== 'en' ? 'تنبيه أول ما ستريمر من المفضلة يطلع لايف' : 'Alert when a favorite streamer goes live'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setSettingsNotifyMsg(null);
                      if (settingsNotifyOn) {
                        try { localStorage.setItem('horus_live_notify_enabled', '0'); } catch {}
                        await unsubscribeFromLivePush();
                        setSettingsNotifyOn(false);
                        return;
                      }
                      let favs: string[] = [];
                      try {
                        favs = JSON.parse(localStorage.getItem('horus_live_notify_ids') || localStorage.getItem('rift_val_saved') || '[]');
                      } catch {}
                      const res = await subscribeToFavoriteLivePush(Array.isArray(favs) ? favs : []);
                      if (res.ok) {
                        try { localStorage.setItem('horus_live_notify_enabled', '1'); } catch {}
                        setSettingsNotifyOn(true);
                        setSettingsNotifyMsg(
                          lang !== 'en'
                            ? 'تم تفعيل الإشعارات — هيوصلك إشعار مرة واحدة أول ما أي ستريمر من المفضلة يطلع لايف.'
                            : 'Alerts enabled — you will get one notification when a favorite streamer goes live.'
                        );
                      } else {
                        setSettingsNotifyMsg(lang !== 'en' ? (res.messageAr || 'تعذر تفعيل الإشعارات') : (res.messageEn || 'Could not enable alerts'));
                      }
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{
                      backgroundColor: settingsNotifyOn ? 'var(--brand-gold)' : 'var(--bg-muted)',
                      color: settingsNotifyOn ? 'var(--on-brand)' : 'var(--text-secondary)',
                    }}
                  >
                    {settingsNotifyOn ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                    <span>{settingsNotifyOn ? (lang !== 'en' ? 'مفعلة' : 'On') : (lang !== 'en' ? 'مقفولة' : 'Off')}</span>
                  </button>
                </div>
                {settingsNotifyMsg && (
                  <p className="text-[11px] leading-relaxed px-2.5 py-2 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--brand-gold)' }}>
                    {settingsNotifyMsg}
                  </p>
                )}
              </div>

              {/* Theme & Language */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-white/5"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
                  <span>{theme === 'dark' ? (lang !== 'en' ? 'الوضع النهاري' : 'Light Mode') : (lang !== 'en' ? 'الوضع الليلي' : 'Dark Mode')}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:bg-white/5"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <Globe className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
                  <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang !== 'en' ? 'حساب سوبك والمزامنة' : 'Sobek Account & Sync'}
            className="w-full max-w-md rounded-2xl border p-5 sm:p-6 space-y-4 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                <h2 className="text-base font-black">
                  {authUser
                    ? (lang !== 'en' ? 'حسابي' : 'My Account')
                    : (lang !== 'en' ? 'تسجيل الدخول' : 'Sign In')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                aria-label={lang !== 'en' ? 'إغلاق' : 'Close'}
                className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authUser ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl border flex items-center gap-3.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <div className="relative shrink-0">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={authUser.username} className="w-14 h-14 rounded-full object-cover border-2" style={{ borderColor: 'var(--brand-gold)' }} />
                    ) : (
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-black border-2"
                        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--brand-gold)', color: 'var(--brand-gold)' }}
                      >
                        {authUser.username.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleAvatarFile(e.target.files?.[0])}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-black truncate">{authUser.username}</div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{authUser.email}</div>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="mt-1.5 text-[11px] font-bold cursor-pointer hover:underline"
                      style={{ color: 'var(--brand-gold)' }}
                    >
                      {lang !== 'en' ? 'تغيير الصورة' : 'Change photo'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={onToggleLang}
                    className="w-full p-3 rounded-xl border flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-white/[0.04]"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
                      <span>{lang !== 'en' ? 'اللغة' : 'Language'}</span>
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'العربية' : 'English'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="w-full p-3 rounded-xl border flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-white/[0.04]"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="flex items-center gap-2">
                      {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
                      <span>{lang !== 'en' ? 'المظهر' : 'Theme'}</span>
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {theme === 'dark' ? (lang !== 'en' ? 'ليلي' : 'Dark') : (lang !== 'en' ? 'نهاري' : 'Light')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAuthModal(false);
                      onSelectSection('settings');
                    }}
                    className="w-full p-3 rounded-xl border flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-white/[0.04]"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="flex items-center gap-2">
                      <Settings className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                      <span>{lang !== 'en' ? 'الإعدادات ولوحة التحكم' : 'Settings & Control Panel'}</span>
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    await onLogout?.();
                    setAuthBusy(false);
                    setShowAuthModal(false);
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer hover:bg-red-500/10 text-red-400 border-red-500/30 disabled:opacity-60"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{lang !== 'en' ? 'تسجيل الخروج' : 'Sign Out'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <a
                  href="/api/auth/google"
                  className="w-full py-2.5 px-4 rounded-xl border bg-white text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2.5 text-xs font-extrabold shadow-sm"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>{lang !== 'en' ? 'المتابعة باستخدام Google' : 'Continue with Google'}</span>
                </a>

                <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
                  <span>{lang !== 'en' ? 'أو بالبريد الإلكتروني' : 'or with email'}</span>
                  <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
                </div>

                <form
                  noValidate
                  className="space-y-3.5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAuthError(null);
                  // Validate here rather than leaving it to the browser: the
                  // native tooltips arrive in the browser's language, and this
                  // site speaks Arabic.
                  const emailValue = authEmail.trim();
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue)) {
                    setAuthError(lang !== 'en' ? 'اكتب بريد إلكتروني صحيح زي name@example.com' : 'Enter a valid email address, like name@example.com');
                    return;
                  }
                  if (authMode === 'register' && authUsername.trim().length < 2) {
                    setAuthError(lang !== 'en' ? 'الاسم لازم يكون حرفين على الأقل' : 'The name needs at least two characters');
                    return;
                  }
                  if (authPassword.length < 6) {
                    setAuthError(lang !== 'en' ? 'كلمة المرور لازم تكون 6 أحرف على الأقل' : 'The password needs at least six characters');
                    return;
                  }
                  setAuthBusy(true);
                  try {
                    const snapshot = getLocalSyncSnapshot ? getLocalSyncSnapshot() : undefined;
                    const res = authMode === 'register'
                      ? await registerAccount(authEmail, authUsername, authPassword, snapshot)
                      : await loginAccount(authEmail, authPassword);
                    if (!res.ok || !res.user) {
                      setAuthError(res.error || (lang !== 'en' ? 'حدث خطأ، حاول تاني' : 'Authentication failed'));
                      return;
                    }
                    onAuthSuccess?.(res.user, res.data);
                    setAuthPassword('');
                    setShowAuthModal(false);
                    setWelcomeBanner(true);
                    window.setTimeout(() => setWelcomeBanner(false), 12000);
                  } catch (err) {
                    setAuthError(err instanceof Error ? err.message : (lang !== 'en' ? 'تعذر الاتصال' : 'Connection error'));
                  } finally {
                    setAuthBusy(false);
                  }
                }}
              >
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-surface)' }}>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setAuthError(null); }}
                    className="py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: authMode === 'login' ? 'var(--brand-gold)' : 'transparent',
                      color: authMode === 'login' ? 'var(--on-brand)' : 'var(--text-secondary)',
                    }}
                  >
                    {lang !== 'en' ? 'تسجيل الدخول' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('register'); setAuthError(null); }}
                    className="py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: authMode === 'register' ? 'var(--brand-gold)' : 'transparent',
                      color: authMode === 'register' ? 'var(--on-brand)' : 'var(--text-secondary)',
                    }}
                  >
                    {lang !== 'en' ? 'حساب جديد' : 'Create Account'}
                  </button>
                </div>

                {authMode === 'register' && (
                  <div>
                    <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {lang !== 'en' ? 'الاسم' : 'Username'}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={32}
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      aria-label={lang !== 'en' ? 'اسم المستخدم' : 'Username'}
                      placeholder={lang !== 'en' ? 'مثال: SobekPlayer' : 'e.g. SobekPlayer'}
                      className="w-full px-3 py-2.5 rounded-xl border text-xs outline-none focus:border-amber-400"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="name@example.com"
                    dir="ltr"
                    className="w-full px-3 py-2.5 rounded-xl border text-xs outline-none focus:border-amber-400"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'كلمة المرور' : 'Password'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    maxLength={128}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••"
                    dir="ltr"
                    className="w-full px-3 py-2.5 rounded-xl border text-xs outline-none focus:border-amber-400"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </div>

                {authError && (
                  <div className="text-xs font-semibold px-3 py-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/25">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-opacity disabled:opacity-60"
                  style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
                >
                  {authBusy
                    ? (lang !== 'en' ? 'جاري التنفيذ...' : 'Please wait...')
                    : authMode === 'register'
                      ? (lang !== 'en' ? 'إنشاء الحساب وحفظ بياناتي' : 'Create Account & Sync')
                      : (lang !== 'en' ? 'دخول ومزامنة بياناتي' : 'Sign In & Sync')}
                </button>

                <p className="text-[11px] text-center leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en'
                    ? 'الحساب اختياري 100% — تقدر تكمل تصفح الموقع بدون تسجيل، ولو سجلت هتتحفظ مفضلتك وشات سوبك تلقائياً.'
                    : '100% optional — browse freely without an account, or sign in to sync your favorites & Sobek chats across devices.'}
                </p>
              </form>
              </div>
            )}
          </div>
        </div>
      )}

      {fabDragging && fabMoved && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[58] flex flex-col items-center gap-1.5 pointer-events-none"
        >
          <div
            className="w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-2xl transition-all duration-150"
            style={{
              backgroundColor: fabOverDismiss ? 'rgba(239, 68, 68, 0.92)' : 'rgba(15, 19, 28, 0.9)',
              borderColor: fabOverDismiss ? '#fca5a5' : 'rgba(255,255,255,0.35)',
              transform: fabOverDismiss ? 'scale(1.16)' : 'scale(1)',
              color: '#ffffff',
            }}
          >
            <X className="w-6 h-6" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black/75 text-white">
            {lang !== 'en' ? 'اسحب هنا لإخفاء الأيقونة' : 'Drop here to hide'}
          </span>
        </div>
      )}

      {!fabHidden && !showCoachModal && showHorusTip && horusTipText && (() => {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
        const safeFabY = audioPlayerOpen
          ? Math.min(fabPos.y, Math.max(68, vh - (vw < 1024 ? 196 : 136)))
          : fabPos.y;
        const onLeft = fabPos.x + 24 < vw / 2;
        const tipW = Math.min(220, vw - 84);
        const leftPx = onLeft ? fabPos.x + 56 : Math.max(12, fabPos.x - tipW - 10);
        const topPx = Math.max(68, Math.min(safeFabY + 2, vh - 140));
        return (
          <div
            className="fixed z-[46] rounded-lg border px-2.5 py-2 text-[11px] leading-snug shadow-xl"
            style={{
              width: `${tipW}px`,
              left: `${leftPx}px`,
              top: `${topPx}px`,
              backgroundColor: '#141414',
              borderColor: 'rgba(217,168,78,0.32)',
              color: '#f5f5f5',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowHorusTip(false);
                  openCoachFullPage();
                }}
                className="text-start cursor-pointer hover:opacity-90 flex-1 min-w-0"
              >
                {horusTipText}
              </button>
              <button
                type="button"
                onClick={() => setShowHorusTip(false)}
                aria-label="Close tip"
                className="text-zinc-400 hover:text-white cursor-pointer shrink-0 leading-none text-sm"
              >
                ×
              </button>
            </div>
          </div>
        );
      })()}

      {!fabHidden && !(showCoachModal && coachFullPage) && (
        <button
          type="button"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            e.currentTarget.setPointerCapture(e.pointerId);
            fabDragRef.current = {
              pointerId: e.pointerId,
              startX: e.clientX,
              startY: e.clientY,
              origX: fabPos.x,
              origY: fabPos.y,
              moved: false,
            };
            setFabMoved(false);
            setFabOverDismiss(false);
            setFabDragging(true);
          }}
          onPointerMove={(e) => {
            if (showCoachModal) return;
            const drag = fabDragRef.current;
            if (!drag || drag.pointerId !== e.pointerId) return;
            const dx = e.clientX - drag.startX;
            const dy = e.clientY - drag.startY;
            if (!drag.moved && Math.hypot(dx, dy) > 6) {
              drag.moved = true;
              setFabMoved(true);
            }
            if (!drag.moved) return;
            const maxX = Math.max(12, window.innerWidth - 60);
            const maxY = Math.max(72, window.innerHeight - 60);
            const nextX = Math.min(Math.max(12, drag.origX + dx), maxX);
            const nextY = Math.min(Math.max(68, drag.origY + dy), maxY);
            setFabPos({ x: nextX, y: nextY });
            const nearBottomCenter =
              nextY > window.innerHeight - 125 && Math.abs(nextX + 24 - window.innerWidth / 2) < 75;
            setFabOverDismiss(nearBottomCenter);
          }}
          onPointerUp={(e) => {
            const drag = fabDragRef.current;
            if (!drag || drag.pointerId !== e.pointerId) return;
            fabDragRef.current = null;
            const wasMoved = drag.moved;
            const shouldDismiss = fabOverDismiss;
            setFabDragging(false);
            setFabMoved(false);
            setFabOverDismiss(false);
            if (!wasMoved) {
              toggleCoachPopup();
              return;
            }
            if (shouldDismiss) {
              setFabHiddenPersist(true);
              if (showCoachModal && !coachFullPage) setShowCoachModal(false);
              return;
            }
            const w = window.innerWidth;
            const h = window.innerHeight;
            const maxX = Math.max(12, w - 62);
            const finalY = Math.min(Math.max(68, fabPos.y), Math.max(72, h - (w < 1024 ? 130 : 72)));
            const snapLeft = fabPos.x + 24 < w / 2;
            const snappedX = snapLeft ? 12 : maxX;
            setFabPos({ x: snappedX, y: finalY });
            try {
              localStorage.setItem('horus_fab_pos_v1', JSON.stringify({ side: snapLeft ? 'left' : 'right', y: finalY }));
            } catch {
              // ignore
            }
          }}
          onPointerCancel={() => {
            fabDragRef.current = null;
            setFabDragging(false);
            setFabMoved(false);
            setFabOverDismiss(false);
          }}
          title={
            showCoachModal
              ? lang !== 'en' ? 'تصغير سوبك AI' : 'Minimize Sobek AI'
              : lang !== 'en' ? 'سوبك AI (اسحب للتحريك)' : 'Sobek AI (Drag to move)'
          }
          aria-label={
            showCoachModal
              ? lang !== 'en' ? 'تصغير شات سوبك AI' : 'Minimize Sobek AI Chat'
              : lang !== 'en' ? 'افتح شات سوبك AI' : 'Open Sobek AI Chat'
          }
          className={`${fabDragging || showCoachModal ? '' : 'horus-ai-fab'} fixed z-[45] w-12 h-12 rounded-full flex items-center justify-center shadow-lg border cursor-grab active:cursor-grabbing select-none`}
          style={
            showCoachModal && !coachFullPage
              ? {
                  ...(typeof window !== 'undefined' && fabPos.x + 24 < window.innerWidth / 2
                    ? { left: '16px' }
                    : { right: '16px' }),
                  bottom:
                    typeof window !== 'undefined' && window.innerWidth < 1024
                      ? audioPlayerOpen ? '148px' : '78px'
                      : audioPlayerOpen ? '84px' : '16px',
                  touchAction: 'none',
                  transition: 'all 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  backgroundColor: 'rgba(205, 174, 110, 0.22)',
                  borderColor: 'var(--brand-gold)',
                  boxShadow: '0 0 20px rgba(205, 174, 110, 0.35)',
                }
              : {
                  left: `${fabPos.x}px`,
                  top: `${
                    audioPlayerOpen && typeof window !== 'undefined'
                      ? Math.min(
                          fabPos.y,
                          Math.max(68, window.innerHeight - (window.innerWidth < 1024 ? 196 : 136))
                        )
                      : fabPos.y
                  }px`,
                  touchAction: 'none',
                  opacity: fabScrollHidden && !showCoachModal && !fabDragging ? 0 : 1,
                  pointerEvents: fabScrollHidden && !showCoachModal && !fabDragging ? 'none' : 'auto',
                  transform: fabScrollHidden && !showCoachModal && !fabDragging ? 'scale(0.85)' : 'scale(1)',
                  transition: fabDragging ? 'none' : 'left 240ms cubic-bezier(0.22, 1, 0.36, 1), top 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease, transform 200ms ease',
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--brand-gold)',
                }
          }
        >
          <img
            src={BRAND_MARK}
            alt={lang !== 'en' ? 'سوبك AI' : 'Sobek AI'}
            width={28}
            height={28}
            draggable={false}
            className="horus-ai-eye w-7 h-7 object-contain shrink-0 pointer-events-none"
          />
        </button>
      )}

      {(hasOpenedCoach || showCoachModal) && (
        <Suspense fallback={null}>
          <CoachModal
            open={showCoachModal}
            onClose={() => {
              setShowCoachModal(false);
              setCoachFullPage(false);
              if (isAiPath(window.location.pathname)) {
                window.history.pushState({}, '', '/');
              }
            }}
            expanded={coachFullPage}
            audioPlayerOpen={audioPlayerOpen}
            dockSide={typeof window !== 'undefined' && fabPos.x + 24 < window.innerWidth / 2 ? 'left' : 'right'}
            onToggleExpand={() => {
              const next = !coachFullPage;
              setCoachFullPage(next);
              if (next) {
                if (window.location.pathname.toLowerCase() !== '/sobek-ai') {
                  window.history.pushState({}, '', '/sobek-ai');
                }
                // Unmount the underlying view so full-page Sobek AI stands alone
                // and any story audio stops (saving its playback position).
                window.dispatchEvent(new PopStateEvent('popstate'));
              } else if (isAiPath(window.location.pathname)) {
                window.history.pushState({}, '', '/');
              }
            }}
            lang={lang}
            defaultGame={
              activeSection === 'valorant'
                ? 'valorant'
                : activeSection === 'wild-rift'
                  ? 'wild-rift'
                  : activeSection === 'lol-pc'
                    ? 'lol-pc'
                    : 'all'
            }
            liveTwitchMap={liveTwitchMap}
            liveKickMap={liveKickMap}
            liveYoutubeMap={liveYoutubeMap}
          />
        </Suspense>
      )}
    </div>
  );
};

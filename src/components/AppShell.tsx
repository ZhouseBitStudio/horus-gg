import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BRAND_MARK } from './brandMark';
import {
  Check,
  ChevronDown,
  Coffee,
  Copy,
  Globe,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Package,
  Search,
  Settings,
  Sun,
  User,
  X,
  Home,
  Swords,
  Users,
  Video,
  BarChart3,
  BookOpen,
  ScrollText,
  Newspaper,
  Trophy,
  Radio,
} from 'lucide-react';
import { subscribeToFavoriteLivePush, unsubscribeFromLivePush } from '../utils/pushClient';
import { loginAccount, registerAccount, type AuthUser, type UserCloudData } from '../utils/authClient';
const CoachModal = lazy(() =>
  import('./CoachModal').then((m) => ({ default: m.CoachModal }))
);
import { BrandMark } from './GameBrandIcon';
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
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showCoachModal, setShowCoachModal] = useState(false);
  const [coachFullPage, setCoachFullPage] = useState(false);
  const [hasOpenedCoach, setHasOpenedCoach] = useState(false);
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

  useEffect(() => {
    const onPrefsSynced = () => {
      try {
        setAvatarUrl(localStorage.getItem('horus_user_avatar_v1') || '');
      } catch {
        // ignore
      }
    };
    const onOpenAuthModal = () => {
      setAuthError(null);
      setShowAuthModal(true);
    };
    const onOpenSupport = () => setShowSupportModal(true);
    window.addEventListener('horus:prefs-synced', onPrefsSynced);
    window.addEventListener('horus:open-auth-modal', onOpenAuthModal);
    window.addEventListener('horus-open-support', onOpenSupport);
    return () => {
      window.removeEventListener('horus:prefs-synced', onPrefsSynced);
      window.removeEventListener('horus:open-auth-modal', onOpenAuthModal);
      window.removeEventListener('horus-open-support', onOpenSupport);
    };
  }, []);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const drawerSearchInputRef = React.useRef<HTMLInputElement | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const openCoachFullPage = () => {
    setHasOpenedCoach(true);
    if (showCoachModal && coachFullPage) {
      setShowCoachModal(false);
    } else {
      setCoachFullPage(true);
      setShowCoachModal(true);
    }
  };

  const openSearchDrawer = () => {
    setMobileMenuOpen(true);
    window.setTimeout(() => drawerSearchInputRef.current?.focus(), 80);
  };

  useEffect(() => {
    if (!showSupportModal && !mobileMenuOpen && !showAuthModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSupportModal) setShowSupportModal(false);
        if (showAuthModal) setShowAuthModal(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSupportModal, mobileMenuOpen, showAuthModal]);

  // The drawer and auth/support sheets cover the page; stop the page behind
  // them from scrolling while they are open.
  useEffect(() => {
    if (!mobileMenuOpen && !showAuthModal && !showSupportModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen, showAuthModal, showSupportModal]);

  // Close the desktop "more" menu when the route changes.
  useEffect(() => {
    setMoreMenuOpen(false);
  }, [activeSection]);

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
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'HOME', icon: <Home className="w-4 h-4" /> },
    { id: 'wild-rift', labelAr: 'وايلد ريفت', labelEn: 'WILD RIFT', icon: <BrandMark brand="wild-rift" className="w-4 h-4" /> },
    { id: 'lol-pc', labelAr: 'لول بي سي', labelEn: 'LEAGUE PC', icon: <BrandMark brand="lol-pc" className="w-4 h-4" /> },
    { id: 'valorant', labelAr: 'فالورانت', labelEn: 'VALORANT', icon: <BrandMark brand="valorant" className="w-4 h-4" /> },
    { id: 'esports', labelAr: 'البطولات', labelEn: 'TOURNAMENTS', icon: <Trophy className="w-4 h-4" /> },
    { id: 'streamers', labelAr: 'صنّاع المحتوى', labelEn: 'CREATORS', icon: <Video className="w-4 h-4" /> },
    { id: 'items', labelAr: 'الأدوات', labelEn: 'ITEMS', icon: <Package className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'lore', labelAr: 'القصة والعوالم', labelEn: 'LORE', icon: <ScrollText className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'glossary', labelAr: 'المصطلحات', labelEn: 'GLOSSARY', icon: <BookOpen className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'leaks', labelAr: 'التسريبات', labelEn: 'LEAKS', icon: <Radio className="w-3.5 h-3.5" />, group: 'tools' },
    { id: 'matches', labelAr: 'المباريات', labelEn: 'MATCHES', icon: <Swords className="w-4 h-4" />, group: 'esports' },
    { id: 'news', labelAr: 'الأخبار والنتائج', labelEn: 'NEWS & RESULTS', icon: <Newspaper className="w-4 h-4" />, group: 'esports' },
    { id: 'standings', labelAr: 'ترتيب الدوريات', labelEn: 'STANDINGS', icon: <BarChart3 className="w-4 h-4" />, group: 'esports' },
    { id: 'teams', labelAr: 'الفرق', labelEn: 'TEAMS', icon: <Users className="w-4 h-4" />, group: 'esports' },
  ];
  const primaryNavItems = navItems.filter((i) => !i.group);
  const toolsNavItems = navItems.filter((i) => i.group === 'tools');
  const esportsMoreNavItems = navItems.filter((i) => i.group === 'esports');
  const moreNavItems = navItems.filter((i) => Boolean(i.group));
  const isMoreActive = moreNavItems.some((i) => i.id === activeSection);
  const hasLiveCreators =
    Object.keys(liveTwitchMap || {}).length > 0 ||
    Object.keys(liveKickMap || {}).length > 0 ||
    Object.keys(liveYoutubeMap || {}).length > 0;

  const getNavActiveText = (id: NavSection) => {
    if (id === 'wild-rift' || id === 'lol-pc' || id === 'valorant') {
      return getGameColors(id, theme).accent;
    }
    return 'var(--brand-gold)';
  };

  return (
    <div className="flex flex-col relative overflow-x-clip" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* Keyboard users get to the content before the header controls. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[80] focus:px-4 focus:py-2 focus:rounded focus:font-bold focus:text-sm"
        style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
      >
        {lang !== 'en' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
      </a>

      <header className="site-header fixed top-0 inset-x-0 z-40">
        <div className="page-wrap h-14 lg:h-16 flex items-center justify-between gap-2">
          {/* Brand cluster */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={lang !== 'en' ? 'القائمة والإعدادات' : 'Menu and Settings'}
              aria-expanded={mobileMenuOpen}
              className="site-icon-btn -ms-1.5"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onSelectSection('home');
              }}
              aria-label={lang !== 'en' ? 'HORUS GG الرئيسية' : 'HORUS GG Home'}
              className="flex items-center gap-2 text-start shrink-0 cursor-pointer min-h-[44px]"
              dir="ltr"
            >
              <img
                src={BRAND_MARK}
                alt=""
                width={32}
                height={32}
                draggable={false}
                className="w-7 h-7 sm:w-[34px] sm:h-[34px] shrink-0 object-contain select-none"
              />
              <span className="brand-wordmark text-sm sm:text-base">
                HORUS <span className="brand-wordmark__gg">GG</span>
              </span>
            </a>
          </div>

          {/* Desktop navigation */}
          <nav
            aria-label={lang !== 'en' ? 'التنقل الرئيسي' : 'Main Navigation'}
            className="hidden lg:flex items-center gap-0 xl:gap-1 min-w-0 self-stretch"
          >
            {primaryNavItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSection(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className="site-nav-link"
                  style={{ color: active ? getNavActiveText(item.id) : undefined }}
                >
                  <span className="relative inline-flex items-center justify-center">
                    {item.icon}
                    {item.id === 'streamers' && hasLiveCreators && (
                      <span className="absolute -top-0.5 -end-1 w-1.5 h-1.5 rounded-full bg-[var(--live)]" />
                    )}
                  </span>
                  <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                </a>
              );
            })}

            <div className="relative self-stretch flex items-center">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((v) => !v)}
                aria-expanded={moreMenuOpen}
                aria-label={lang !== 'en' ? 'المزيد' : 'More'}
                data-active={isMoreActive ? 'true' : undefined}
                className="site-nav-link cursor-pointer"
              >
                <span>{lang !== 'en' ? 'المزيد' : 'More'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                  <div
                    className="animate-horus-dropdown absolute top-full end-0 z-50 w-[300px] rounded-lg p-2 border grid grid-cols-2 gap-x-2 gap-y-0.5"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="col-span-2 px-2 pt-1 pb-1 text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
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
                            setMoreMenuOpen(false);
                          }}
                          className="px-2 py-2 rounded flex items-center gap-2 text-xs font-semibold hover:bg-[var(--bg-elevated)]"
                          style={{ color: active ? 'var(--brand-gold)' : 'var(--text-primary)' }}
                        >
                          {item.icon}
                          <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                        </a>
                      );
                    })}
                    <div className="col-span-2 px-2 pt-2 pb-1 mt-1 border-t text-[10px] font-bold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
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
                            setMoreMenuOpen(false);
                          }}
                          className="px-2 py-2 rounded flex items-center gap-2 text-xs font-semibold hover:bg-[var(--bg-elevated)]"
                          style={{ color: active ? 'var(--brand-gold)' : 'var(--text-primary)' }}
                        >
                          {item.icon}
                          <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Utility cluster */}
          <div className="flex items-center gap-0.5 sm:gap-1 justify-end shrink-0">
            <button
              type="button"
              onClick={openSearchDrawer}
              aria-label={lang !== 'en' ? 'ابحث' : 'Search'}
              className="site-icon-btn hidden md:inline-flex"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? (lang !== 'en' ? 'الوضع النهاري' : 'Light mode') : (lang !== 'en' ? 'الوضع الليلي' : 'Dark mode')}
              className="site-icon-btn hidden xl:inline-flex"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              className="site-icon-btn hidden xl:inline-flex text-[11px] font-extrabold w-auto px-2.5"
              dir="ltr"
            >
              {lang === 'ar' ? 'EN' : 'ع'}
            </button>
            <button
              type="button"
              onClick={openCoachFullPage}
              aria-expanded={showCoachModal && coachFullPage}
              aria-label={lang !== 'en' ? 'المدرب' : 'Coach'}
              className="site-icon-btn site-coach-btn px-2.5 sm:px-3"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{lang !== 'en' ? 'المدرب' : 'Coach'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setShowAuthModal(true);
              }}
              aria-label={authUser ? authUser.username : lang !== 'en' ? 'الحساب والمزامنة' : 'Account & Sync'}
              title={authUser ? `${authUser.username} (${authUser.email})` : lang !== 'en' ? 'تسجيل الدخول (اختياري)' : 'Login / Sync (Optional)'}
              className="site-icon-btn"
            >
              <span className="relative flex items-center justify-center">
                {authUser && avatarUrl ? (
                  <img src={avatarUrl} alt={authUser.username} className="w-5 h-5 rounded-full object-cover ring-1 ring-emerald-400" />
                ) : (
                  <User className="w-4 h-4" style={{ color: authUser ? 'var(--emerald-text)' : 'var(--text-secondary)' }} />
                )}
                {authUser && !avatarUrl && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[var(--bg-base)]" />
                )}
              </span>
              {authUser && (
                <span className="hidden 2xl:inline max-w-[90px] truncate">{authUser.username}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Side Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex justify-start"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={lang !== 'en' ? 'القائمة الرئيسية والإعدادات' : 'Main Menu & Settings'}
            className="animate-horus-sidebar w-[340px] max-w-[88vw] h-full p-5 flex flex-col justify-between border-e overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5" dir="ltr">
                  <img
                    src={BRAND_MARK}
                    alt="HORUS GG"
                    width={30}
                    height={30}
                    draggable={false}
                    className="w-[30px] h-[30px] shrink-0 object-contain select-none"
                  />
                  <span className="brand-wordmark text-base">
                    HORUS <span className="brand-wordmark__gg">GG</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="site-icon-btn"
                  aria-label={lang !== 'en' ? 'إغلاق القائمة' : 'Close menu'}
                >
                  <X className="w-4 h-4" />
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
                    placeholder={lang === 'ar' ? 'ابحث عن بطل، أداة، صانع محتوى، أو بطولة...' : 'Search champion, item, creator, or tournament...'}
                    className="ed-input ps-10 pe-3"
                    style={{ backgroundColor: 'var(--bg-surface)', height: 44 }}
                  />
                </div>
                {searchQuery.trim().length > 0 && searchSuggestions.length > 0 && (
                  <div
                    className="rounded-md border p-1.5 space-y-0.5 max-h-56 overflow-y-auto"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    {searchSuggestions.slice(0, 5).map((s) => (
                      <a
                        key={s.id}
                        href={s.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded hover:bg-[var(--bg-elevated)] transition-colors min-h-[44px]"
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
                        className="w-full min-h-[40px] rounded text-xs font-bold text-center cursor-pointer"
                        style={{ color: 'var(--brand-gold)' }}
                      >
                        {lang !== 'en' ? `عرض كل النتائج (${searchSuggestions.length}+)` : `View all results (${searchSuggestions.length}+)`}
                      </button>
                    )}
                  </div>
                )}
              </form>

              <nav className="flex flex-col gap-0.5">
                <div className="rule-label mb-1.5">{lang !== 'en' ? 'استكشف' : 'Explore'}</div>
                {primaryNavItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={getSectionHref(item.id)}
                      data-active={active ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="site-drawer-link"
                    >
                      <span className="relative inline-flex items-center justify-center">
                        {item.icon}
                        {item.id === 'streamers' && hasLiveCreators && (
                          <span className="absolute -top-0.5 -end-1 w-1.5 h-1.5 rounded-full bg-[var(--live)]" />
                        )}
                      </span>
                      <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}

                <div className="rule-label mt-4 mb-1.5">{lang !== 'en' ? 'الأدوات والمصادر' : 'Tools & Guides'}</div>
                {toolsNavItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={getSectionHref(item.id)}
                      data-active={active ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="site-drawer-link"
                    >
                      {item.icon}
                      <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}

                <div className="rule-label mt-4 mb-1.5">{lang !== 'en' ? 'الرياضات والمجتمع' : 'Esports & Community'}</div>
                {esportsMoreNavItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={getSectionHref(item.id)}
                      data-active={active ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="site-drawer-link"
                    >
                      {item.icon}
                      <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}

                <div className="rule-label mt-4 mb-1.5">{lang !== 'en' ? 'الإعدادات والحساب' : 'Settings & Account'}</div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSelectSection('settings');
                  }}
                  className="site-drawer-link"
                >
                  <Settings className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                  <span>{lang !== 'en' ? 'الإعدادات ولوحة التحكم' : 'Settings & Control Panel'}</span>
                </button>

                <button type="button" onClick={onToggleTheme} className="site-drawer-link">
                  {theme === 'dark' ? <Sun className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} /> : <Moon className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />}
                  <span className="flex-1 text-start">{lang !== 'en' ? 'المظهر' : 'Theme'}</span>
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {theme === 'dark' ? (lang !== 'en' ? 'ليلي' : 'Dark') : (lang !== 'en' ? 'نهاري' : 'Light')}
                  </span>
                </button>

                <button type="button" onClick={onToggleLang} className="site-drawer-link">
                  <Globe className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                  <span className="flex-1 text-start">{lang !== 'en' ? 'اللغة' : 'Language'}</span>
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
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
                  className="site-drawer-link"
                >
                  <User className="w-4 h-4" style={{ color: authUser ? 'var(--emerald-text)' : 'var(--text-secondary)' }} />
                  <span className="flex-1 text-start">{authUser ? authUser.username : lang !== 'en' ? 'حسابي والمزامنة' : 'Account & Sync'}</span>
                  {authUser && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                      {lang !== 'en' ? 'متصل' : 'Synced'}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowSupportModal(true);
                  }}
                  className="site-drawer-link mt-2 border"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <Coffee className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-gold)' }} />
                  <span>{lang !== 'en' ? 'ادعمنا' : 'Support Us'}</span>
                </button>
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* No z-index here: it keeps in-page modals above the fixed header and bottom nav. */}
      <main id="main-content" tabIndex={-1} className="relative pt-14 lg:pt-16 pb-24 lg:pb-12">
        {children}
      </main>

      <nav className="app-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 lg:hidden" aria-label={lang !== 'en' ? 'التنقل السفلي' : 'Bottom navigation'}>
        {([
          { id: 'home' as const, ar: 'الرئيسية', en: 'Home', icon: <Home className="h-[18px] w-[18px]" /> },
          { id: 'matches' as const, ar: 'المباريات', en: 'Matches', icon: <Swords className="h-[18px] w-[18px]" /> },
          { id: 'esports' as const, ar: 'البطولات', en: 'Tournaments', icon: <Trophy className="h-[18px] w-[18px]" /> },
          { id: 'teams' as const, ar: 'الفرق', en: 'Teams', icon: <Users className="h-[18px] w-[18px]" /> },
        ]).map((item) => {
          const active = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={getSectionHref(item.id)}
              aria-current={active ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelectSection(item.id);
              }}
              className="app-bottom-nav__item min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold"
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
          className="app-bottom-nav__item min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold relative"
        >
          <span className="relative inline-flex items-center justify-center">
            <Video className="h-[18px] w-[18px]" />
            {hasLiveCreators && (
              <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-[var(--live)]" />
            )}
          </span>
          <span>{lang !== 'en' ? 'صنّاع المحتوى' : 'Creators'}</span>
        </a>
      </nav>

      {/* Support & Contact Modal (Vodafone Cash + WhatsApp) */}
      {showSupportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowSupportModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-modal-title"
            className="w-full max-w-md rounded-lg border p-6 space-y-5"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <Coffee className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                <h3 id="support-modal-title" className="text-lg font-bold">
                  {lang !== 'en' ? 'ادعم منصة HORUS GG' : 'Support HORUS GG'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                aria-label={lang !== 'en' ? 'إغلاق نافذة الدعم' : 'Close support modal'}
                className="site-icon-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'المنصة مجانية 100% ومستمرة بدعمكم. تقدر تدعمنا عبر فودافون كاش أو تتواصل معنا مباشرة على واتساب:'
                : '100% free esports platform. Support us via Vodafone Cash or reach out directly on WhatsApp:'}
            </p>

            <div className="p-4 rounded-md border space-y-3" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--brand-gold)' }}>
                  {lang !== 'en' ? 'فودافون كاش (Vodafone Cash)' : 'Vodafone Cash'}
                </span>
                <bdi dir="ltr" className="font-display text-xs" style={{ color: 'var(--text-secondary)' }}>
                  *9*7#
                </bdi>
              </div>

              <div className="flex items-center justify-between gap-2">
                <bdi dir="ltr" className="font-display font-bold text-xl tracking-wider">
                  {supportPhone}
                </bdi>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="btn-volt min-h-[40px] px-4 text-xs"
                >
                  {copiedPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPhone ? (lang !== 'en' ? 'اتنسخ!' : 'Copied!') : lang !== 'en' ? 'نسخ الرقم' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <a
              href={`https://wa.me/2${supportPhone}`}
              target="_blank"
              rel="noreferrer"
              className="w-full btn-volt"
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

      {/* Auth modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang !== 'en' ? 'حساب حورس والمزامنة' : 'Horus Account & Sync'}
            className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-lg border p-5 sm:p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                <h2 className="text-base font-extrabold">
                  {authUser
                    ? (lang !== 'en' ? 'حسابي' : 'My Account')
                    : (lang !== 'en' ? 'تسجيل الدخول' : 'Sign In')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                aria-label={lang !== 'en' ? 'إغلاق' : 'Close'}
                className="site-icon-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authUser ? (
              <div className="space-y-4">
                <div className="p-4 rounded-md border flex items-center gap-3.5" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                  <div className="relative shrink-0">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={authUser.username} className="w-14 h-14 rounded-full object-cover border-2" style={{ borderColor: 'var(--brand-gold)' }} />
                    ) : (
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-extrabold border-2"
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
                    <div className="text-sm font-extrabold truncate">{authUser.username}</div>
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
                    className="w-full p-3 rounded-md border flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-[var(--bg-elevated)]"
                    style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                      <span>{lang !== 'en' ? 'اللغة' : 'Language'}</span>
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'العربية' : 'English'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="w-full p-3 rounded-md border flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-[var(--bg-elevated)]"
                    style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="flex items-center gap-2">
                      {theme === 'dark' ? <Sun className="w-4 h-4 text-[var(--brand-gold)]" /> : <Moon className="w-4 h-4 text-sky-400" />}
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
                    className="w-full p-3 rounded-md border flex items-center gap-2 text-xs font-bold cursor-pointer hover:bg-[var(--bg-elevated)]"
                    style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
                  >
                    <Settings className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                    <span>{lang !== 'en' ? 'الإعدادات ولوحة التحكم' : 'Settings & Control Panel'}</span>
                  </button>
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'إشعارات البث المباشر' : 'Live Stream Alerts'}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const favs = JSON.parse(localStorage.getItem('horus_live_notify_ids') || localStorage.getItem('rift_val_saved') || '[]');
                        const res = await subscribeToFavoriteLivePush(Array.isArray(favs) ? favs : []);
                        if (res.ok) {
                          localStorage.setItem('horus_live_notify_enabled', '1');
                          alert(lang !== 'en' ? 'تم تفعيل إشعارات البث المباشر.' : 'Live alerts enabled.');
                        } else {
                          alert(lang !== 'en' ? (res.messageAr || 'تعذر تفعيل الإشعارات') : (res.messageEn || 'Could not enable alerts'));
                        }
                      } catch {
                        // ignore
                      }
                    }}
                    className="w-full p-3 rounded-md border flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-[var(--bg-elevated)]"
                    style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span>{lang !== 'en' ? 'تفعيل الإشعارات' : 'Enable notifications'}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>Push</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        localStorage.setItem('horus_live_notify_enabled', '0');
                        await unsubscribeFromLivePush();
                      } catch {
                        // ignore
                      }
                    }}
                    className="w-full text-center text-[11px] font-semibold py-1 cursor-pointer hover:underline"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {lang !== 'en' ? 'إيقاف الإشعارات' : 'Turn off notifications'}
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
                  className="w-full py-2.5 px-3.5 rounded-md text-xs font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer hover:bg-red-500/10 text-red-400 border-red-500/30 disabled:opacity-60"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{lang !== 'en' ? 'تسجيل الخروج' : 'Sign Out'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <a
                  href="/api/auth/google"
                  className="w-full py-2.5 px-4 rounded-md border bg-white text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2.5 text-xs font-extrabold"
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
                    } catch (err) {
                      setAuthError(err instanceof Error ? err.message : (lang !== 'en' ? 'تعذر الاتصال' : 'Connection error'));
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                >
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-md border" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => { setAuthMode('login'); setAuthError(null); }}
                      className="py-2 rounded text-xs font-extrabold cursor-pointer transition-colors"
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
                      className="py-2 rounded text-xs font-extrabold cursor-pointer transition-colors"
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
                        placeholder={lang !== 'en' ? 'مثال: HorusPlayer' : 'e.g. HorusPlayer'}
                        className="ed-input px-3.5"
                        style={{ height: 44 }}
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
                      className="ed-input px-3"
                      style={{ height: 42 }}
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
                      className="ed-input px-3"
                      style={{ height: 42 }}
                    />
                  </div>

                  {authError && (
                    <div className="text-xs font-semibold px-3 py-2 rounded bg-red-500/10 text-red-400 border border-red-500/25">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full btn-volt disabled:opacity-60"
                  >
                    {authBusy
                      ? (lang !== 'en' ? 'جاري التنفيذ...' : 'Please wait...')
                      : authMode === 'register'
                        ? (lang !== 'en' ? 'إنشاء الحساب وحفظ بياناتي' : 'Create Account & Sync')
                        : (lang !== 'en' ? 'دخول ومزامنة بياناتي' : 'Sign In & Sync')}
                  </button>

                  <p className="text-[11px] text-center leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en'
                      ? 'الحساب اختياري 100% — تقدر تكمل تصفح الموقع بدون تسجيل، ولو سجلت هتتحفظ مفضلتك ومحادثات المدرب تلقائياً.'
                      : '100% optional — browse freely without an account, or sign in to sync your favorites & coach chats across devices.'}
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {(hasOpenedCoach || showCoachModal) && (
        <Suspense fallback={null}>
          <CoachModal
            open={showCoachModal}
            onClose={() => setShowCoachModal(false)}
            expanded={coachFullPage}
            dockSide={lang === 'ar' ? 'left' : 'right'}
            onToggleExpand={() => setCoachFullPage((v) => !v)}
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

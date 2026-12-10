import React, { useState } from 'react';
import { Check, ChevronDown, Coffee, Copy, Crosshair, Flame, Gamepad2, Globe, Heart, Menu, MessageCircle, Moon, Package, Radio, Search, Sun, Swords, Trophy, Tv, X } from 'lucide-react';
import type { Lang, NavSection } from '../types';
import type { SearchSuggestion } from './GlobalSearchView';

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
  savedCount,
  showSavedOnly,
  onToggleSavedOnly,
  liveVersion: _liveVersion,
  backdropGame = null,
  children,
}) => {
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  React.useEffect(() => {
    const handleOpenSupport = () => setShowSupportModal(true);
    window.addEventListener('horus-open-support', handleOpenSupport);
    return () => window.removeEventListener('horus-open-support', handleOpenSupport);
  }, []);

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
    if (id === 'wild-rift') return '#/wild-rift/all';
    if (id === 'lol-pc') return '#/lol-pc/all';
    if (id === 'items') return '#/items/wild-rift';
    if (id === 'matches') return '#/esports/matches';
    return `#/${id}`;
  };

  const navItems: {
    id: NavSection;
    labelAr: string;
    labelEn: string;
    icon: React.ReactNode;
    inMore?: boolean;
  }[] = [
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'OVERVIEW', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'wild-rift', labelAr: 'وايلد ريفت', labelEn: 'WILD RIFT', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'lol-pc', labelAr: 'لول بي سي', labelEn: 'LEAGUE PC', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'items', labelAr: 'الأدوات', labelEn: 'ITEMS', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'valorant', labelAr: 'فالورانت', labelEn: 'VALORANT', icon: <Crosshair className="w-3.5 h-3.5" /> },
    { id: 'esports', labelAr: 'البطولات', labelEn: 'ESPORTS', icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'matches', labelAr: 'مباريات اليوم', labelEn: 'MATCHES', icon: <Radio className="w-3.5 h-3.5 text-red-400" />, inMore: true },
    { id: 'streamers', labelAr: 'صناع المحتوى', labelEn: 'CREATORS', icon: <Tv className="w-3.5 h-3.5" />, inMore: true },
    { id: 'leaks', labelAr: 'التسريبات', labelEn: 'LEAKS', icon: <Radio className="w-3.5 h-3.5" />, inMore: true },
  ];
  const primaryNavItems = navItems.filter((i) => !i.inMore);
  const moreNavItems = navItems.filter((i) => i.inMore);
  const isMoreActive = moreNavItems.some((i) => i.id === activeSection);

  const GAME_BACKDROPS: Record<'wild-rift' | 'lol-pc' | 'valorant', { img: string; glow: string }> = {
    'wild-rift': {
      img: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/LeeSin_0.jpg',
      glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(59, 130, 246, 0.22), transparent 65%)',
    },
    'lol-pc': {
      img: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_0.jpg',
      glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(139, 92, 246, 0.22), transparent 65%)',
    },
    valorant: {
      img: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png',
      glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 70, 85, 0.22), transparent 65%)',
    },
  };
  const activeBackdrop = backdropGame ? GAME_BACKDROPS[backdropGame] : null;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* Dynamic Per-Game Atmospheric Backdrop */}
      {activeBackdrop && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src={activeBackdrop.img}
            alt=""
            className={`w-full h-full object-cover object-top transition-opacity duration-500 ${
              theme === 'dark' ? 'opacity-[0.22]' : 'opacity-[0.09]'
            }`}
          />
          <div className="absolute inset-0" style={{ background: activeBackdrop.glow }} />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, var(--bg-base) 90%)',
            }}
          />
        </div>
      )}
      {/* Riot-Style Top Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{ backgroundColor: 'var(--header-bg)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <a
            href="#/home"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('home');
            }}
            aria-label={lang === 'ar' ? 'HORUS GG الرئيسية' : 'HORUS GG Home'}
            className="flex items-center gap-2.5 text-start shrink-0 cursor-pointer group min-h-[44px]"
          >
            <img
              src="/logo.png"
              alt="HORUS GG"
              className="w-9 h-9 rounded-xl object-cover shadow-sm"
            />
            <div className="leading-tight">
              <div className="font-display font-black text-base tracking-widest uppercase">
                HORUS <span className="text-[#3b82f6]">GG</span>
              </div>
            </div>
          </a>

          {/* Desktop Navigation — Floating Pill Bar (Fits cleanly on 1280px+) */}
          <nav
            aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Main Navigation'}
            className="hidden lg:flex items-center gap-0.5 p-1 rounded-full shadow-sm shrink-0"
            style={{ backgroundColor: 'var(--bg-surface)' }}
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
                  className="px-2.5 xl:px-3 py-2 min-h-[44px] rounded-full flex items-center gap-1.5 text-xs font-extrabold tracking-wide whitespace-nowrap transition-all cursor-pointer shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--gold)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {item.icon}
                  <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </a>
              );
            })}

            {/* Full items shown directly at 2xl, or inside "More" dropdown on lg..xl */}
            {moreNavItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSection(item.id);
                  }}
                  className="hidden 2xl:flex px-3 py-2 min-h-[44px] rounded-full items-center gap-1.5 text-xs font-extrabold tracking-wide whitespace-nowrap transition-all cursor-pointer shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--gold)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {item.icon}
                  <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </a>
              );
            })}

            <div className="relative 2xl:hidden">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((v) => !v)}
                aria-expanded={moreMenuOpen}
                aria-label={lang === 'ar' ? 'المزيد من الأقسام' : 'More sections'}
                className="px-2.5 xl:px-3 py-2 min-h-[44px] rounded-full flex items-center gap-1 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer"
                style={{
                  backgroundColor: isMoreActive ? 'var(--gold)' : 'transparent',
                  color: isMoreActive ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                <span>{lang === 'ar' ? 'المزيد' : 'More'}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {moreMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                  <div
                    className="absolute top-full mt-2 end-0 z-50 w-52 rounded-2xl p-1.5 shadow-2xl border space-y-1"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    {moreNavItems.map((item) => {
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
                          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl flex items-center gap-2 text-xs font-extrabold transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--gold)' : 'transparent',
                            color: active ? '#ffffff' : 'var(--text-primary)',
                          }}
                        >
                          {item.icon}
                          <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Search (Desktop) + Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 justify-end shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchFocused(false);
                if (searchQuery.trim() && onSubmitSearch) {
                  onSubmitSearch(searchQuery.trim());
                }
              }}
              className="relative hidden lg:block w-40 xl:w-48"
            >
              <Search
                className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label={lang === 'ar' ? 'ابحث في الموقع' : 'Search site'}
                placeholder={lang === 'ar' ? 'ابحث...' : 'Search...'}
                className="w-full min-h-[44px] text-xs sm:text-sm py-2 ps-9 pe-3.5 rounded-full outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
              {searchFocused && searchQuery.trim().length > 0 && searchSuggestions.length > 0 && (
                <div
                  className="absolute top-full mt-2 end-0 w-80 max-h-96 overflow-y-auto rounded-2xl p-2 shadow-2xl border z-50 space-y-1"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  {searchSuggestions.slice(0, 7).map((s) => (
                    <a
                      key={s.id}
                      href={s.href}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        window.location.hash = s.href;
                      }}
                      className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      {s.image ? (
                        <img src={s.image} alt={s.title} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <Search className="w-3.5 h-3.5 text-[#3b82f6]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold truncate">{s.title}</div>
                        <div className="text-[10px] truncate" style={{ color: 'var(--text-secondary)' }}>{s.subtitle}</div>
                      </div>
                    </a>
                  ))}
                  {onSubmitSearch && (
                    <button
                      type="submit"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        onSubmitSearch(searchQuery.trim());
                      }}
                      className="w-full py-2 px-3 rounded-xl text-xs font-extrabold text-[#3b82f6] text-center hover:bg-white/5 cursor-pointer"
                    >
                      {lang === 'ar' ? `عرض كل النتائج (${searchSuggestions.length}+)` : `View all results (${searchSuggestions.length}+)`}
                    </button>
                  )}
                </div>
              )}
            </form>

            <button
              type="button"
              onClick={() => setShowSupportModal(true)}
              aria-label={lang === 'ar' ? 'دعم المنصة' : 'Support Platform'}
              className="min-h-[44px] min-w-[44px] px-2.5 xl:px-3.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors hover:opacity-90 shrink-0"
              style={{
                backgroundColor: 'rgba(245, 158, 11, 0.14)',
                color: 'var(--text-primary)',
              }}
              title={lang === 'ar' ? 'دعم المنصة' : 'Support'}
            >
              <Coffee className="w-4 h-4 text-amber-400" />
              <span className="hidden xl:inline">{lang === 'ar' ? 'دعم المنصة' : 'Support'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={lang === 'ar' ? 'تبديل الوضع الليلي والنهاري' : 'Toggle Dark or Light Mode'}
              title={lang === 'ar' ? 'تبديل الوضع الليلي / النهاري' : 'Dark / Light Mode'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full cursor-pointer transition-colors shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#3b82f6]" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'ar' ? 'تبديل اللغة إلى الإنجليزية' : 'Switch language to Arabic'}
              className="min-h-[44px] px-2.5 sm:px-3 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="w-3.5 h-3.5 text-[#3b82f6]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSavedOnly}
              aria-label={lang === 'ar' ? `المفضلة (${savedCount})` : `Favorites (${savedCount})`}
              title={lang === 'ar' ? 'المفضلة' : 'Favorites'}
              className="hidden sm:flex min-h-[44px] min-w-[44px] px-3 rounded-full text-xs font-bold items-center justify-center gap-1.5 cursor-pointer shrink-0"
              style={{
                backgroundColor: showSavedOnly ? 'rgba(239, 68, 68, 0.16)' : 'var(--bg-surface)',
                color: showSavedOnly ? '#ef4444' : 'var(--text-primary)',
              }}
            >
              <Heart className="w-3.5 h-3.5 text-red-500" fill={showSavedOnly ? 'currentColor' : 'none'} />
              <span className="font-display">{savedCount}</span>
            </button>

            {/* Mobile Side Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={lang === 'ar' ? 'فتح القائمة' : 'Open menu'}
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full cursor-pointer transition-colors shrink-0"
              style={{
                backgroundColor: mobileMenuOpen ? 'var(--gold)' : 'var(--bg-surface)',
                color: mobileMenuOpen ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Top Search Row (Always visible in top header without crowding icons) */}
        <div className="lg:hidden px-4 pb-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim() && onSubmitSearch) {
                onSubmitSearch(searchQuery.trim());
              }
            }}
            className="relative"
          >
            <Search
              className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              style={{ color: 'var(--text-secondary)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={lang === 'ar' ? 'ابحث عن بطل أو أداة أو صانع محتوى' : 'Search champion, item, or creator'}
              placeholder={lang === 'ar' ? 'ابحث عن بطل، أداة، صانع محتوى، أو بطولة...' : 'Search champion, item, creator...'}
              className="w-full min-h-[44px] text-sm py-2.5 ps-10 pe-4 rounded-xl outline-none border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </form>
        </div>
      </header>

      {/* Mobile Side Drawer (Classic Slide-Over Sidebar from the Menu button side) */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[82vw] h-full p-5 flex flex-col justify-between shadow-2xl overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="HORUS GG" className="w-8 h-8 rounded-lg object-cover" />
                  <span className="font-display font-black text-base tracking-wider uppercase">
                    HORUS <span className="text-[#3b82f6]">GG</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                  style={{ color: 'var(--text-secondary)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={lang === 'ar' ? 'ابحث عن بطل، أداة، صانع محتوى...' : 'Search champion, item, creator...'}
                  className="w-full min-h-[44px] text-sm py-2.5 ps-10 pe-3.5 rounded-xl outline-none"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <nav className="flex flex-col gap-1.5">
                {navItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-extrabold cursor-pointer transition-colors text-start"
                      style={{
                        backgroundColor: active ? 'var(--gold)' : 'transparent',
                        color: active ? '#ffffff' : 'var(--text-primary)',
                      }}
                    >
                      {item.icon}
                      <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                onClick={() => {
                  onToggleSavedOnly();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-bold flex items-center justify-between cursor-pointer"
                style={{
                  backgroundColor: showSavedOnly ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-surface)',
                  color: showSavedOnly ? '#3b82f6' : 'var(--text-primary)',
                }}
              >
                <span className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-500" fill={showSavedOnly ? 'currentColor' : 'none'} />
                  <span>{lang === 'ar' ? 'المفضلة' : 'Favorites'}</span>
                </span>
                <span className="font-display">{savedCount}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1 relative z-10">{children}</main>

      {/* Support & Contact Modal (Vodafone Cash + WhatsApp) */}
      {showSupportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSupportModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 space-y-5 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <Coffee className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-extrabold">
                  {lang === 'ar' ? 'ادعم منصة HORUS GG' : 'Support HORUS GG'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                aria-label={lang === 'ar' ? 'إغلاق نافذة الدعم' : 'Close support modal'}
                className="cursor-pointer p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? 'المنصة مجانية 100% ومستمرة بدعمكم. تقدر تدعمنا عبر فودافون كاش أو تتواصل معنا مباشرة على واتساب:'
                : '100% free Egyptian esports platform. Support us via Vodafone Cash or reach out directly on WhatsApp:'}
            </p>

            {/* Vodafone Cash Box */}
            <div className="p-4 rounded-xl space-y-3" style={{ backgroundColor: 'var(--bg-muted)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-rose-400">
                  {lang === 'ar' ? 'فودافون كاش (Vodafone Cash)' : 'Vodafone Cash'}
                </span>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  *9*7#
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span dir="ltr" className="font-display font-black text-xl tracking-wider">
                  {supportPhone}
                </span>
                <button
                  onClick={handleCopyPhone}
                  className="px-3.5 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPhone ? (lang === 'ar' ? 'اتنسخ!' : 'Copied!') : lang === 'ar' ? 'نسخ الرقم' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* WhatsApp Direct */}
            <a
              href={`https://wa.me/2${supportPhone}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-full bg-[#2563eb] hover:bg-[#3b82f6] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'ar' ? `تواصل واتساب (${supportPhone})` : `WhatsApp (${supportPhone})`}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

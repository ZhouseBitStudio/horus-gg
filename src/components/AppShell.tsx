import React, { useState } from 'react';
import { BRAND_MARK } from './brandMark';
import { Check, ChevronDown, Coffee, Copy, Flame, Globe, Menu, MessageCircle, Moon, Package, Radio, Search, Sun, Trophy, Tv, X, BookOpen } from 'lucide-react';
import { BrandMark } from './GameBrandIcon';
import type { Lang, NavSection } from '../types';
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
  children,
}) => {
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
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
    if (!showSupportModal && !mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSupportModal) {
          setShowSupportModal(false);
          supportBtnRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSupportModal, mobileMenuOpen]);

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
    if (id === 'matches') return '#/esports/matches/lol-pc';
    if (id === 'esports') return '#/esports/tournaments/lol-pc';
    if (id === 'teams') return '#/esports/teams';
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
    { id: 'wild-rift', labelAr: 'وايلد ريفت', labelEn: 'WILD RIFT', icon: <BrandMark brand="wild-rift" className="w-4 h-4" /> },
    { id: 'lol-pc', labelAr: 'لول بي سي', labelEn: 'LEAGUE PC', icon: <BrandMark brand="lol-pc" className="w-4 h-4" /> },
    { id: 'items', labelAr: 'الأدوات', labelEn: 'ITEMS', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'valorant', labelAr: 'فالورانت', labelEn: 'VALORANT', icon: <BrandMark brand="valorant" className="w-4 h-4" /> },
    { id: 'glossary', labelAr: 'المصطلحات', labelEn: 'GLOSSARY', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'esports', labelAr: 'البطولات', labelEn: 'TOURNAMENTS', icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'teams', labelAr: 'الفرق', labelEn: 'TEAMS', icon: <Tv className="w-3.5 h-3.5" />, inMore: true },
    { id: 'matches', labelAr: 'المباريات', labelEn: 'MATCHES', icon: <Radio className="w-3.5 h-3.5" />, inMore: true },
    { id: 'streamers', labelAr: 'صناع المحتوى', labelEn: 'CREATORS', icon: <Tv className="w-3.5 h-3.5" />, inMore: true },
    { id: 'leaks', labelAr: 'التسريبات', labelEn: 'LEAKS', icon: <Radio className="w-3.5 h-3.5" />, inMore: true },
  ];
  const primaryNavItems = navItems.filter((i) => !i.inMore);
  const moreNavItems = navItems.filter((i) => i.inMore);
  const isMoreActive = moreNavItems.some((i) => i.id === activeSection);

  const getNavActiveColors = (id: NavSection) => {
    if (id === 'wild-rift' || id === 'lol-pc' || id === 'valorant') {
      const c = getGameColors(id, theme);
      return { bg: c.accent, text: c.activeText };
    }
    return theme === 'light' ? { bg: '#d97706', text: '#ffffff' } : { bg: '#f59e0b', text: '#0b0e14' };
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
        <div className="absolute inset-x-0 top-0 h-screen pointer-events-none z-0 overflow-hidden">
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
      {/* Riot-Style Top Bar */}
      <header
        className="fixed top-0 inset-x-0 z-40 border-b"
        style={{ backgroundColor: 'var(--header-bg)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="page-wrap h-14 lg:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <a
            href="#/home"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('home');
            }}
            aria-label={lang === 'ar' ? 'HORUS GG الرئيسية' : 'HORUS GG Home'}
            className="flex items-center gap-2.5 text-start shrink-0 cursor-pointer group min-h-[44px]" dir="ltr"
          >
            <img
              src={BRAND_MARK}
              alt="HORUS GG"
              width={32}
              height={32}
              draggable={false}
              className="w-8 h-8 shrink-0 object-contain select-none"
            />
            <div className="leading-none">
              <div className="font-display font-semibold text-base tracking-widest uppercase leading-none">
                HORUS <span style={{ color: 'var(--brand-gold)' }}>GG</span>
              </div>
            </div>
          </a>

          {/* Desktop Navigation — Clean Hairline Bar (3 color roles: neutral + brand gold indicator + single blue action) */}
          <nav
            aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Main Navigation'}
            className="hidden lg:flex items-center gap-1 p-1 rounded-lg shrink-0"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            {primaryNavItems.map((item) => {
              const active = activeSection === item.id;
              const activeColors = getNavActiveColors(item.id);
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSection(item.id);
                  }}
                  className="px-3 py-2 min-h-[44px] rounded-md flex items-center gap-1.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  style={{
                    backgroundColor: active ? activeColors.bg : 'transparent',
                    color: active ? activeColors.text : 'var(--text-secondary)',
                  }}
                >
                  {item.icon}
                  <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </a>
              );
            })}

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
                  className="hidden 2xl:flex px-3 py-2 min-h-[44px] rounded-md items-center gap-1.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  style={{
                    backgroundColor: active ? getNavActiveColors(item.id).bg : 'transparent',
                    color: active ? getNavActiveColors(item.id).text : 'var(--text-secondary)',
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
                className="px-3 py-2 min-h-[44px] rounded-lg flex items-center gap-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  backgroundColor: isMoreActive ? 'var(--bg-elevated)' : 'transparent',
                  color: isMoreActive ? 'var(--brand-gold)' : 'var(--text-secondary)',
                }}
              >
                <span>{lang === 'ar' ? 'المزيد' : 'More'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                  <div
                    className="absolute top-full mt-2 end-0 z-50 w-56 rounded-xl p-1.5 border shadow-2xl space-y-1 backdrop-blur-xl"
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
                          className="w-full px-3 py-2.5 min-h-[44px] rounded-lg flex items-center gap-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
                          style={{
                            backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                            color: active ? 'var(--brand-gold)' : 'var(--text-primary)',
                            borderInlineStart: active ? '2px solid var(--brand-gold)' : '2px solid transparent',
                          }}
                        >
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: 'var(--bg-muted)', color: active ? 'var(--brand-gold)' : 'var(--accent-blue)' }}
                          >
                            {item.icon}
                          </span>
                          <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Utility Cluster (Solid buttons, no glowing outer borders) */}
          <div className="flex items-center gap-2 justify-end shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? lang === 'ar'
                    ? 'الوضع الحالي: ليلي — التبديل للنهاري'
                    : 'Theme: Dark — Switch to Light'
                  : lang === 'ar'
                    ? 'الوضع الحالي: نهاري — التبديل لليلي'
                    : 'Theme: Light — Switch to Dark'
              }
              title={lang === 'ar' ? 'تبديل الوضع الليلي / النهاري' : 'Dark / Light Mode'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg cursor-pointer transition-colors shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={
                lang === 'ar'
                  ? 'اللغة الحالية: العربية — التبديل إلى الإنجليزية'
                  : 'Current language: English — Switch to Arabic'
              }
              className="flex min-h-[40px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg text-xs font-semibold items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="w-3.5 h-3.5" style={{ color: 'var(--accent-blue)' }} />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {/* Side Drawer Toggle (Search + All Sections) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={lang === 'ar' ? 'البحث والمزيد من الأقسام' : 'Search and more sections'}
              aria-expanded={mobileMenuOpen}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg cursor-pointer transition-colors shrink-0"
              style={{
                backgroundColor: mobileMenuOpen ? '#f59e0b' : 'var(--bg-surface)',
                color: mobileMenuOpen ? '#0b0e14' : 'var(--text-primary)',
              }}
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* On phones, the game switcher stays in a compact second row under the app bar. */}
      <nav className="mobile-game-switcher fixed top-14 inset-x-0 z-30 flex lg:hidden" aria-label={lang === 'ar' ? 'اختيار اللعبة' : 'Choose game'}>
        {([
          { id: 'wild-rift' as const, ar: 'Wild Rift', en: 'Wild Rift', brand: 'wild-rift' as const },
          { id: 'valorant' as const, ar: 'VALORANT', en: 'VALORANT', brand: 'valorant' as const },
          { id: 'lol-pc' as const, ar: 'LoL PC', en: 'LoL PC', brand: 'lol-pc' as const },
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
              {lang === 'ar' ? game.ar : game.en}
            </a>
          );
        })}
      </nav>

      {/* Side Drawer (Contains Search + Navigation, NO Favorites row) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex justify-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'ar' ? 'القائمة والبحث' : 'Menu and Search'}
            className="w-80 max-w-[85vw] h-full p-5 flex flex-col justify-between border-s overflow-y-auto shadow-2xl"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5" dir="ltr">
                  <img src={BRAND_MARK} alt="HORUS GG" width={28} height={28} draggable={false} className="w-7 h-7 shrink-0 object-contain select-none" />
                  <span className="font-display font-semibold text-base tracking-wider uppercase">
                    HORUS <span style={{ color: 'var(--brand-gold)' }}>GG</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                  aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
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
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    aria-label={lang === 'ar' ? 'ابحث عن بطل أو أداة أو صانع محتوى' : 'Search champion, item, or creator'}
                    placeholder={lang === 'ar' ? 'ابحث عن بطل، أداة، صانع محتوى...' : 'Search champion, item, creator...'}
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
                        {lang === 'ar' ? `عرض كل النتائج (${searchSuggestions.length}+)` : `View all results (${searchSuggestions.length}+)`}
                      </button>
                    )}
                  </div>
                )}
              </form>

              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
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
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors text-start"
                      style={{
                        backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                        color: active ? getNavActiveColors(item.id).bg : 'var(--text-primary)',
                      }}
                    >
                      {item.icon}
                      <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                    </a>
                  );
                })}

                {/* Mobile only: support item as the last row of the dropdown */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowSupportModal(true);
                  }}
                  className="sm:hidden w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border flex items-center gap-3 text-sm font-bold cursor-pointer transition-colors text-start hover:bg-white/[0.06]"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'rgba(245, 158, 11, 0.45)',
                    color: 'var(--brand-gold)',
                  }}
                >
                  <Coffee className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-gold)' }} />
                  <span>{lang === 'ar' ? 'ادعمنا' : 'Support Us'}</span>
                </button>
              </nav>
            </div>
          </aside>
        </div>
      )}

      <main className="relative z-10 pt-[6.125rem] lg:pt-16 pb-24 lg:pb-12">{children}</main>

      <nav className="app-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 lg:hidden" aria-label={lang === 'ar' ? 'التنقل السفلي' : 'Bottom navigation'}>
        {([
          { id: 'home' as const, ar: 'الرئيسية', en: 'Home', icon: <Flame className="h-[18px] w-[18px]" /> },
          { id: 'matches' as const, ar: 'المباريات', en: 'Matches', icon: <Radio className="h-[18px] w-[18px]" /> },
          { id: 'esports' as const, ar: 'البطولات', en: 'Tournaments', icon: <Trophy className="h-[18px] w-[18px]" /> },
          { id: 'teams' as const, ar: 'الفرق', en: 'Teams', icon: <Tv className="h-[18px] w-[18px]" /> },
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
              <span>{lang === 'ar' ? item.ar : item.en}</span>
            </a>
          );
        })}
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-label={lang === 'ar' ? 'المزيد من الأقسام والبحث' : 'More sections and search'}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className={`app-bottom-nav__item min-h-[58px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${isMoreActive || mobileMenuOpen ? 'text-[var(--brand-gold)]' : ''}`}
        >
          <Menu className="h-[18px] w-[18px]" />
          <span>{lang === 'ar' ? 'المزيد' : 'More'}</span>
        </button>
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
                  {lang === 'ar' ? 'ادعم منصة HORUS GG' : 'Support HORUS GG'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSupportModal(false);
                  supportBtnRef.current?.focus();
                }}
                aria-label={lang === 'ar' ? 'إغلاق نافذة الدعم' : 'Close support modal'}
                className="cursor-pointer p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? 'المنصة مجانية 100% ومستمرة بدعمكم. تقدر تدعمنا عبر فودافون كاش أو تتواصل معنا مباشرة على واتساب:'
                : '100% free Egyptian esports platform. Support us via Vodafone Cash or reach out directly on WhatsApp:'}
            </p>

            {/* Vodafone Cash Box */}
            <div className="p-4 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--accent-blue)' }}>
                  {lang === 'ar' ? 'فودافون كاش (Vodafone Cash)' : 'Vodafone Cash'}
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
                  className="px-4 py-2 min-h-[44px] rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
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
              className="w-full py-3 min-h-[44px] rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {lang === 'ar' ? 'تواصل واتساب ' : 'WhatsApp '}
                <bdi dir="ltr">({supportPhone})</bdi>
              </span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

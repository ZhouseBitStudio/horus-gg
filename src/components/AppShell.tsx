import React, { useState } from 'react';
import { Bookmark, Check, Copy, Crosshair, Flame, Gamepad2, Globe, Heart, Menu, MessageCircle, Moon, Package, Radio, Search, Sun, Swords, Trophy, Tv, X } from 'lucide-react';
import type { Lang, NavSection } from '../types';

interface AppShellProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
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
  const navItems: {
    id: NavSection;
    labelAr: string;
    labelEn: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'OVERVIEW', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'wild-rift', labelAr: 'وايلد ريفت', labelEn: 'WILD RIFT', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'lol-pc', labelAr: 'لول بي سي', labelEn: 'LEAGUE PC', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'items', labelAr: 'الأدوات', labelEn: 'ITEMS', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'valorant', labelAr: 'فالورانت', labelEn: 'VALORANT', icon: <Crosshair className="w-3.5 h-3.5" /> },
    { id: 'matches', labelAr: 'مباريات اليوم', labelEn: 'MATCHES', icon: <Radio className="w-3.5 h-3.5 text-red-400" /> },
    { id: 'esports', labelAr: 'البطولات والفرق', labelEn: 'ESPORTS', icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'streamers', labelAr: 'صناع المحتوى', labelEn: 'CREATORS', icon: <Tv className="w-3.5 h-3.5" /> },
    { id: 'leaks', labelAr: 'التسريبات', labelEn: 'LEAKS', icon: <Radio className="w-3.5 h-3.5" /> },
  ];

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
    <div className="min-h-screen flex flex-col relative" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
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
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-3 text-start shrink-0 cursor-pointer group"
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
          </button>

          {/* Desktop Navigation — Floating Pill Bar */}
          <nav
            className="hidden lg:flex items-center gap-1 p-1 rounded-full shadow-sm"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className="px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-extrabold tracking-wide whitespace-nowrap transition-all cursor-pointer shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--gold)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {item.icon}
                  <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </button>
              );
            })}
          </nav>

          {/* Search (Desktop) + Controls */}
          <div className="flex items-center gap-2 justify-end shrink-0">
            <div className="relative hidden lg:block w-52">
              <Search
                className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث...' : 'Search...'}
                className="w-full text-sm py-2 ps-9 pe-3.5 rounded-full outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <button
              onClick={() => setShowSupportModal(true)}
              className="p-2.5 sm:px-3.5 sm:py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors hover:opacity-90 shrink-0"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.14)',
                color: 'var(--text-primary)',
              }}
              title={lang === 'ar' ? 'دعم المنصة' : 'Support'}
            >
              <Heart className="w-4 h-4 text-red-500 fill-red-500" />
              <span className="hidden sm:inline">{lang === 'ar' ? 'دعم المنصة' : 'Support'}</span>
            </button>

            <button
              onClick={onToggleTheme}
              title={lang === 'ar' ? 'تبديل الوضع الليلي / النهاري' : 'Dark / Light Mode'}
              className="p-2 rounded-full cursor-pointer transition-colors shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#3b82f6]" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              onClick={onToggleLang}
              className="px-2.5 sm:px-3 py-2 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="w-3.5 h-3.5 text-[#3b82f6]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              onClick={onToggleSavedOnly}
              className="hidden sm:flex px-3 py-2 rounded-full text-xs font-bold items-center gap-1.5 cursor-pointer shrink-0"
              style={{
                backgroundColor: showSavedOnly ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-surface)',
                color: showSavedOnly ? '#3b82f6' : 'var(--text-primary)',
              }}
            >
              <Bookmark className="w-3.5 h-3.5" fill={showSavedOnly ? 'currentColor' : 'none'} />
              <span className="font-display">{savedCount}</span>
            </button>

            {/* Mobile Side Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={lang === 'ar' ? 'القائمة' : 'Menu'}
              className="lg:hidden p-2 rounded-full cursor-pointer transition-colors shrink-0"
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
          <div className="relative">
            <Search
              className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              style={{ color: 'var(--text-secondary)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث عن بطل، أداة، ستريمر، أو بطولة...' : 'Search champion, item, streamer...'}
              className="w-full text-sm py-2.5 ps-10 pe-4 rounded-xl outline-none border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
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
                  placeholder={lang === 'ar' ? 'ابحث عن بطل، أداة، ستريمر...' : 'Search champion, item, streamer...'}
                  className="w-full text-sm py-2.5 ps-10 pe-3.5 rounded-xl outline-none"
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
                  <Bookmark className="w-4 h-4" fill={showSavedOnly ? 'currentColor' : 'none'} />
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
                <Heart className="w-5 h-5 text-rose-500 fill-current" />
                <h3 className="text-lg font-extrabold">
                  {lang === 'ar' ? 'ادعم منصة HORUS GG' : 'Support HORUS GG'}
                </h3>
              </div>
              <button onClick={() => setShowSupportModal(false)} className="cursor-pointer p-1">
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

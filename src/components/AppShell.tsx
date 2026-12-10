import React, { useState } from 'react';
import { Bookmark, Check, Copy, Crosshair, Flame, Gamepad2, Globe, Heart, MessageCircle, Moon, Package, Radio, Search, Sun, Swords, Trophy, Tv, X } from 'lucide-react';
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
  liveVersion,
  children,
}) => {
  const [showSupportModal, setShowSupportModal] = useState(false);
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
    { id: 'valorant', labelAr: 'فاليورنت', labelEn: 'VALORANT', icon: <Crosshair className="w-3.5 h-3.5" /> },
    { id: 'leaks', labelAr: 'التسريبات', labelEn: 'LEAKS', icon: <Radio className="w-3.5 h-3.5" /> },
    { id: 'esports', labelAr: 'البطولات والفرق', labelEn: 'ESPORTS', icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'streamers', labelAr: 'صناع المحتوى', labelEn: 'CREATORS', icon: <Tv className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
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
            <div className="leading-tight hidden sm:block">
              <div className="font-display font-black text-base tracking-widest uppercase">
                HORUS <span className="text-[#f59e0b]">GG</span>
              </div>
              <div className="text-[10px] tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>
                ESPORTS • {liveVersion}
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
                    color: active ? '#06080d' : 'var(--text-secondary)',
                  }}
                >
                  {item.icon}
                  <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </button>
              );
            })}
          </nav>

          {/* Search + Controls */}
          <div className="flex items-center gap-2 flex-1 lg:flex-initial justify-end max-w-md">
            <div className="relative flex-1 lg:w-56">
              <Search
                className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث عن بطل، عميل، أداة...' : 'Search champion, agent, item...'}
                className="w-full text-xs py-2 ps-9 pe-3.5 rounded-full outline-none border transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <button
              onClick={() => setShowSupportModal(true)}
              className="px-3 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors hover:border-red-500/60"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
              <span className="hidden sm:inline">{lang === 'ar' ? 'ادعمنا' : 'Support'}</span>
            </button>

            <button
              onClick={onToggleTheme}
              title={lang === 'ar' ? 'تبديل الوضع الليلي / النهاري' : 'Dark / Light Mode'}
              className="p-2 rounded-full border cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#c8aa6e]" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              onClick={onToggleLang}
              className="px-3 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              onClick={onToggleSavedOnly}
              className="px-3 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: showSavedOnly ? 'rgba(200, 170, 110, 0.2)' : 'var(--bg-surface)',
                borderColor: showSavedOnly ? '#c8aa6e' : 'var(--border-subtle)',
                color: showSavedOnly ? '#c8aa6e' : 'var(--text-primary)',
              }}
            >
              <Bookmark className="w-3.5 h-3.5" fill={showSavedOnly ? 'currentColor' : 'none'} />
              <span className="font-display">{savedCount}</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div
          className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar px-3 py-2 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className="px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--gold)' : 'var(--bg-surface)',
                  color: active ? '#06080d' : 'var(--text-secondary)',
                }}
              >
                {item.icon}
                <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1">{children}</main>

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
              className="w-full py-3 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-[#090a0f] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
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

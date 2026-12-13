import React from 'react';
import { BookOpen, Bookmark, Flame, Globe, Search, Tv } from 'lucide-react';
import { BrandMark } from './GameBrandIcon';
import type { Lang, NavSection } from '../types';

interface NavbarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  lang: Lang;
  onToggleLang: () => void;
  savedCount: number;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  liveVersion: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  searchQuery,
  onSearchChange,
  lang,
  onToggleLang,
  savedCount,
  showSavedOnly,
  onToggleSavedOnly,
  liveVersion,
}) => {
  const navItems: {
    id: NavSection;
    labelAr: string;
    labelEn: string;
    activeClass: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'glossary',
      labelAr: 'المصطلحات',
      labelEn: 'Glossary',
      activeClass: 'bg-white/12 text-white shadow-sm',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'home',
      labelAr: 'الرئيسية',
      labelEn: 'Home',
      activeClass: 'bg-white/12 text-white shadow-sm',
      icon: <Flame className="w-4 h-4 text-amber-400" />,
    },
    {
      id: 'wild-rift',
      labelAr: 'وايلد ريفت',
      labelEn: 'Wild Rift',
      activeClass: 'bg-[#00c8ff]/15 text-[#00c8ff] ring-1 ring-[#00c8ff]/30',
      icon: <BrandMark brand="wild-rift" className="w-4 h-4" />,
    },
    {
      id: 'lol-pc',
      labelAr: 'لول بي سي',
      labelEn: 'LoL PC',
      activeClass: 'bg-[#c89b3c]/15 text-[#e6be6a] ring-1 ring-[#c89b3c]/30',
      icon: <BrandMark brand="lol-pc" className="w-4 h-4" />,
    },
    {
      id: 'valorant',
      labelAr: 'فالورانت',
      labelEn: 'Valorant',
      activeClass: 'bg-[#ff4655]/15 text-[#ff6b77] ring-1 ring-[#ff4655]/30',
      icon: <BrandMark brand="valorant" className="w-4 h-4" />,
    },
    {
      id: 'esports',
      labelAr: 'الاستريمرز',
      labelEn: 'Esports',
      activeClass: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
      icon: <Tv className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#070a10]/85 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="page-wrap h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onSelectSection('home')}
          className="flex items-center gap-3 text-start shrink-0 group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00c8ff] via-[#c89b3c] to-[#ff4655] p-[1.5px] shadow-lg shadow-black/40">
            <div className="w-full h-full rounded-[10px] bg-[#070a10] flex items-center justify-center font-display font-bold text-sm text-white">
              RV
            </div>
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="font-display font-bold text-base tracking-wide text-white group-hover:text-[#00c8ff] transition-colors">
              RIFT & VAL <span className="text-[#ff4655]">PRO</span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Patch {liveVersion}</span>
            </div>
          </div>
        </button>

        {/* Pill Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#0e1420]/90 p-1 rounded-full border border-white/[0.06]">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? item.activeClass
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {item.icon}
                <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
              </button>
            );
          })}
        </nav>

        {/* Search + Actions */}
        <div className="flex items-center gap-2 flex-1 lg:flex-initial justify-end max-w-md">
          <div className="relative flex-1 lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث عن أي بطل، إيجنت، ستريمر...'
                  : 'Search any champion, agent, creator...'
              }
              className="w-full bg-[#0e1420]/90 border border-white/[0.08] focus:border-[#00c8ff]/60 rounded-full text-xs sm:text-sm text-white placeholder:text-slate-500 py-2 ps-10 pe-4 outline-none transition-colors"
            />
          </div>

          <button
            onClick={onToggleSavedOnly}
            title={lang === 'ar' ? 'المحفوظات' : 'Saved'}
            className={`px-3 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showSavedOnly
                ? 'bg-[#c89b3c]/20 border-[#c89b3c]/50 text-[#e6be6a]'
                : 'bg-[#0e1420]/90 border-white/[0.08] text-slate-300 hover:border-white/20'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={showSavedOnly ? 'currentColor' : 'none'} />
            <span className="font-display">{savedCount}</span>
          </button>

          <button
            onClick={onToggleLang}
            className="px-3 py-2 rounded-full bg-[#0e1420]/90 border border-white/[0.08] hover:border-white/20 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#00c8ff]" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Pill Bar */}
      <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto px-4 py-2 border-t border-white/[0.05] bg-[#070a10]/95">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                isActive ? item.activeClass : 'text-slate-400 bg-white/[0.03]'
              }`}
            >
              {item.icon}
              <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

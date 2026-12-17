import React from 'react';
import { BookOpen, Flame, Globe, Search, Tv } from 'lucide-react';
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
  savedCount: _savedCount,
  showSavedOnly: _showSavedOnly,
  onToggleSavedOnly: _onToggleSavedOnly,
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
      activeClass: 'bg-[#0379a1]/15 text-[#0379a1] ring-1 ring-[#0379a1]/30',
      icon: <BrandMark brand="wild-rift" className="w-4 h-4" />,
    },
    {
      id: 'lol-pc',
      labelAr: 'لول بي سي',
      labelEn: 'LoL PC',
      activeClass: 'bg-[#8c661c]/15 text-[#a67c28] ring-1 ring-[#8c661c]/30',
      icon: <BrandMark brand="lol-pc" className="w-4 h-4" />,
    },
    {
      id: 'valorant',
      labelAr: 'فالورانت',
      labelEn: 'Valorant',
      activeClass: 'bg-[#9b1c28]/15 text-[#c93845] ring-1 ring-[#9b1c28]/30',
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
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0379a1] via-[#8c661c] to-[#9b1c28] p-[1.5px] shadow-lg shadow-black/40">
            <div className="w-full h-full rounded-[10px] bg-[#070a10] flex items-center justify-center font-display font-bold text-sm text-white">
              RV
            </div>
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="font-display font-bold text-base tracking-wide text-white group-hover:text-[#0379a1] transition-colors">
              RIFT & VAL <span className="text-[#9b1c28]">PRO</span>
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
                <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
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
              aria-label={lang !== 'en' ? 'البحث في الموقع' : 'Search the site'}
              placeholder={
                lang !== 'en'
                  ? 'ابحث عن بطل، عميل، أداة، أو بطولة...'
                  : 'Search champion, agent, item, or tournament...'
              }
              className="w-full bg-[#0e1420]/90 border border-white/[0.08] focus:border-[#0379a1]/60 rounded-full text-xs sm:text-sm text-white placeholder:text-slate-500 py-2 ps-10 pe-4 outline-none transition-colors"
            />
          </div>

          <button
            onClick={onToggleLang}
            className="px-3 py-2 rounded-full bg-[#0e1420]/90 border border-white/[0.08] hover:border-white/20 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#0379a1]" />
            <span>{lang !== 'en' ? 'EN' : 'عربي'}</span>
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
              <span>{lang !== 'en' ? item.labelAr : item.labelEn}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

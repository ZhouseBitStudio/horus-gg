import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Eye, Flame, History, Radio, Sparkles } from 'lucide-react';
import { LEAKS_DATA } from '../data/leaksData';
import { fetchRecentDDragonVersions } from '../services/riotApi';
import type { Lang } from '../types';

interface LeaksViewProps {
  lang: Lang;
}

export const LeaksView: React.FC<LeaksViewProps> = ({ lang }) => {
  const [gameFilter, setGameFilter] = useState<'all' | 'lol-pc' | 'wild-rift' | 'valorant'>('all');
  const [liveVersions, setLiveVersions] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    fetchRecentDDragonVersions(8).then((vers) => {
      if (active) setLiveVersions(vers);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () => LEAKS_DATA.filter((l) => gameFilter === 'all' || l.game === gameFilter),
    [gameFilter]
  );

  const gameMeta = {
    'lol-pc': { label: 'LoL PC', color: '#c8aa6e' },
    'wild-rift': { label: 'Wild Rift', color: '#38bdf8' },
    valorant: { label: 'Valorant', color: '#ff4655' },
  };

  const statusLabel = {
    CONFIRMED: { ar: 'مؤكد رسمياً', en: 'CONFIRMED', cls: 'text-emerald-400 bg-emerald-500/15' },
    DATAMINED: { ar: 'تسريب ملفات (Datamine)', en: 'DATAMINED', cls: 'text-amber-400 bg-amber-500/15' },
    RUMOR: { ar: 'إشاعة قوية', en: 'RUMOR', cls: 'text-purple-400 bg-purple-500/15' },
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 text-xs font-extrabold">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>{lang === 'ar' ? 'تسريبات وتحديثات قادمة' : 'LEAKS & 2027 UPDATES'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">
            {lang === 'ar' ? 'التسريبات والتحديثات القادمة' : 'Upcoming Leaks & Roadmaps'}
          </h1>
          <p className="text-xs sm:text-sm max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? 'الأبطال والعملاء الجدد، الخرائط، والتغييرات القادمة في لول ووايلد ريفت وفالورانت.'
              : 'Confirmed roadmaps, datamines, and upcoming champions, agents & map changes.'}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', ar: 'الكل', en: 'All' },
            { id: 'lol-pc', ar: 'LoL PC', en: 'LoL PC' },
            { id: 'wild-rift', ar: 'Wild Rift', en: 'Wild Rift' },
            { id: 'valorant', ar: 'Valorant', en: 'Valorant' },
          ].map((g) => (
            <button
              key={g.id}
              onClick={() => setGameFilter(g.id as typeof gameFilter)}
              className="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
              style={{
                backgroundColor: gameFilter === g.id ? '#a855f7' : 'var(--bg-muted)',
                color: gameFilter === g.id ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              {lang === 'ar' ? g.ar : g.en}
            </button>
          ))}
        </div>
      </div>

      {/* Live Riot Official Patch Versions Feed */}
      {liveVersions.length > 0 && (
        <div className="riot-panel p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#38bdf8]">
            <History className="w-4 h-4" />
            <span>{lang === 'ar' ? 'أحدث إصدارات وتحديثات Riot الرسمية' : 'Latest Official Riot Patch Releases'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {liveVersions.map((ver, idx) => (
              <span
                key={ver}
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{
                  backgroundColor: idx === 0 ? 'rgba(200, 170, 110, 0.2)' : 'var(--bg-muted)',
                  color: idx === 0 ? '#38bdf8' : 'var(--text-primary)',
                }}
              >
                {idx === 0 ? `${ver} (${lang === 'ar' ? 'الحالي' : 'Live'})` : ver}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Editorial Timeline Flow (No Boxy Rectangles!) */}
      <div className="relative ps-6 sm:ps-10 space-y-10 before:content-[''] before:absolute before:top-2 before:bottom-2 before:start-2 sm:before:start-3 before:w-[2px] before:bg-gradient-to-b before:from-purple-500 before:via-[#0ac8b9] before:to-[#38bdf8]/30">
        {filtered.map((item) => {
          const gm = gameMeta[item.game];
          const st = statusLabel[item.status];
          return (
            <article key={item.id} className="relative space-y-3 pb-8 border-b last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
              {/* Timeline Dot */}
              <span
                className="absolute -start-[22px] sm:-start-[34px] top-1.5 w-3.5 h-3.5 rounded-full ring-4 ring-[#060911]"
                style={{ backgroundColor: gm.color }}
              />

              {/* Meta Strip */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="px-3 py-0.5 rounded-full text-[11px] font-extrabold"
                  style={{ backgroundColor: `${gm.color}20`, color: gm.color }}
                >
                  {gm.label}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${st.cls}`}>
                  <Eye className="w-3 h-3" />
                  {lang === 'ar' ? st.ar : st.en}
                </span>
                <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <Calendar className="w-3.5 h-3.5" />
                  {lang === 'ar' ? item.etaAr : item.etaEn}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black leading-snug">
                {lang === 'ar' ? item.titleAr : item.titleEn}
              </h2>

              <p className="text-sm leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? item.summaryAr : item.summaryEn}
              </p>

              <ul className="space-y-1.5 pt-1">
                {(lang === 'ar' ? item.highlightsAr : item.highlightsEn).map((hl, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm">
                    <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: gm.color }} />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      {/* Bottom Note */}
      <div className="flex items-center gap-2.5 text-xs pt-2" style={{ color: 'var(--text-secondary)' }}>
        <Flame className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          {lang === 'ar'
            ? 'يتم تحديث قسم التسريبات فور صدور إعلانات Riot الرسمية أو تسريبات ملفات التحديثات.'
            : 'Updated as official Riot announcements and verified datamines surface.'}
        </span>
      </div>
    </div>
  );
};

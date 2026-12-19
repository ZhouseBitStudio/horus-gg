import React, { useEffect, useMemo, useState } from 'react';
import { LEAKS_DATA } from '../data/leaksData';
import { fetchRecentDDragonVersions } from '../services/riotApi';
import type { Lang } from '../types';

interface LeaksViewProps {
  lang: Lang;
}

export const LeaksView: React.FC<LeaksViewProps> = ({ lang }) => {
  const [gameFilter, setGameFilter] = useState<'all' | 'lol-pc' | 'wild-rift' | 'valorant'>(() => {
    try {
      const saved = sessionStorage.getItem('horus_session_leaks_game');
      if (saved === 'all' || saved === 'lol-pc' || saved === 'wild-rift' || saved === 'valorant') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'all';
  });
  useEffect(() => {
    try {
      sessionStorage.setItem('horus_session_leaks_game', gameFilter);
    } catch {
      // ignore
    }
  }, [gameFilter]);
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
    'lol-pc': { label: lang !== 'en' ? 'لول بي سي' : 'LoL PC', color: '#8c661c' },
    'wild-rift': { label: lang !== 'en' ? 'وايلد ريفت' : 'Wild Rift', color: '#0284c7' },
    valorant: { label: lang !== 'en' ? 'فالورانت' : 'Valorant', color: '#9b1c28' },
  };
  const gameOrder = ['wild-rift', 'lol-pc', 'valorant'] as const;
  const grouped = gameOrder
    .map((game) => ({ game, items: filtered.filter((l) => l.game === game) }))
    .filter((g) => g.items.length > 0);

  const statusLabel = {
    CONFIRMED: { ar: 'مؤكد رسمياً', en: 'Confirmed', color: 'var(--emerald-text)' },
    DATAMINED: { ar: 'تسريب ملفات', en: 'Datamined', color: 'var(--amber-text)' },
    RUMOR: { ar: 'إشاعة قوية', en: 'Rumor', color: 'var(--stat-mpen)' },
  };

  return (
    <div className="page-wrap py-8 sm:py-10">
      {/* Header */}
      <div className="page-head">
        <div className="page-head__row">
          <div>
            <div className="ed-kicker">
              {lang !== 'en' ? 'الرادار' : 'Radar'}
            </div>
            <h1 className="page-head__title">
              {lang !== 'en' ? 'التسريبات والتحديثات القادمة' : 'Upcoming leaks and roadmaps'}
            </h1>
            <p className="page-head__deck">
              {lang !== 'en'
                ? 'الأبطال والعملاء الجدد، الخرائط، والتغييرات القادمة في لول ووايلد ريفت وفالورانت.'
                : 'Confirmed roadmaps, datamines, and upcoming champions, agents and map changes.'}
            </p>
          </div>

          <div className="page-head__actions">
            {[
              { id: 'all', ar: 'الكل', en: 'All' },
              { id: 'lol-pc', ar: 'لول بي سي', en: 'LoL PC' },
              { id: 'wild-rift', ar: 'وايلد ريفت', en: 'Wild Rift' },
              { id: 'valorant', ar: 'فالورانت', en: 'Valorant' },
            ].map((g) => (
              <button
                key={g.id}
                onClick={() => setGameFilter(g.id as typeof gameFilter)}
                className="ed-tab whitespace-nowrap"
                aria-pressed={gameFilter === g.id}
              >
                {lang !== 'en' ? g.ar : g.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live patch versions: one dense strip, no pills */}
      {gameFilter === 'lol-pc' && liveVersions.length > 0 && (
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 border-b text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'إصدارات Riot الرسمية' : 'Riot patch versions'}
          </span>
          {liveVersions.map((ver, idx) => (
            <span
              key={ver}
              className="font-display tabular-nums"
              style={{ color: idx === 0 ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: idx === 0 ? 700 : 400 }}
            >
              {ver}
              {idx === 0 ? (lang !== 'en' ? ' (الحالي)' : ' (live)') : ''}
            </span>
          ))}
        </div>
      )}

      {/* Rows grouped per game: hairline separated, no timeline, no cards */}
      {grouped.length === 0 && (
        <div className="riot-panel p-6 my-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {lang !== 'en' ? 'مفيش تسريبات أو تحديثات قادمة مسجلة للعبة دي حاليًا.' : 'No leaks or upcoming updates recorded for this game yet.'}
        </div>
      )}
      {grouped.map((group) => (
        <section key={group.game} aria-label={gameMeta[group.game].label}>
          <h2 className="flex items-center gap-2 pt-5 pb-1 text-sm font-black">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: gameMeta[group.game].color }} />
            {gameMeta[group.game].label}
          </h2>
          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {group.items.map((item) => {
          const gm = gameMeta[item.game];
          const st = statusLabel[item.status];
          const highlights = lang !== 'en' ? item.highlightsAr : item.highlightsEn;
          return (
            <article key={item.id} className="py-5 first:pt-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.14em]">
                <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: gm.color }} />
                  {gm.label}
                </span>
                <span style={{ color: st.color }}>{lang !== 'en' ? st.ar : st.en}</span>
                <span className="font-normal normal-case tracking-normal tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? item.etaAr : item.etaEn}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold leading-snug mt-2 break-words">
                {lang !== 'en' ? item.titleAr : item.titleEn}
              </h2>

              <p className="text-[13px] sm:text-sm leading-relaxed mt-1.5 max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? item.summaryAr : item.summaryEn}
              </p>

              {highlights.length > 0 && (
                <ul className="mt-3 space-y-1.5 max-w-3xl">
                  {highlights.map((hl, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed">
                      <span className="mt-[7px] w-2.5 h-px shrink-0" style={{ backgroundColor: 'var(--text-secondary)' }} />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
          </div>
        </section>
      ))}

      <p className="text-[11px] pt-4 border-t leading-relaxed" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
        {lang !== 'en'
          ? 'يتم تحديث القسم فور صدور إعلانات Riot الرسمية أو تسريبات ملفات التحديثات.'
          : 'Updated as official Riot announcements and verified datamines surface.'}
      </p>
    </div>
  );
};

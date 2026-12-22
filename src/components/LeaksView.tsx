import React, { useEffect, useMemo, useState } from 'react';
import { LEAKS_DATA } from '../data/leaksData';
import { fetchRecentDDragonVersions } from '../services/riotApi';
import type { Lang } from '../types';

interface LeaksViewProps {
  lang: Lang;
}

// Data Dragon versions are numbered by season (16.24.1 = Season 16), while
// the patch itself is named by year (26.24, see PATCH_TIMELINE 'lol-26-24'
// with seasonAr 'الموسم 16'). Showing the raw Data Dragon version as the
// patch number reads as a wrong/old patch, so convert for display:
// season 15 -> patch 25.x (2025), season 16 -> patch 26.x (2026).
function patchLabelFromDDragon(version: string): string {
  const [majorRaw, minorRaw] = version.split('.');
  const major = Number(majorRaw);
  const minor = Number(minorRaw);
  if (!Number.isFinite(major) || !Number.isFinite(minor)) return version;
  return major >= 15 ? `${major + 10}.${minor}` : `${major}.${minor}`;
}

// Isolate Latin runs (names like "League Next / New Dawn", "Summoner's
// Rift", numbers) inside Arabic text. Without isolation the bidi algorithm
// reorders them around quotes/slashes and the phrase reads backwards.
const LATIN_RUN = /[A-Za-z0-9]+(?:\.[0-9]+)?(?:['’][A-Za-z]+)?(?:(?:\s*[+\-/&]\s*|\s+)(?=[A-Za-z0-9])[A-Za-z0-9]+(?:\.[0-9]+)?(?:['’][A-Za-z]+)?)*/g;

function renderMixedDirection(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  LATIN_RUN.lastIndex = 0;
  while ((match = LATIN_RUN.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      <bdi key={match.index} dir="ltr" className="tabular-nums">
        {match[0]}
      </bdi>
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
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
    'lol-pc': { label: 'LoL PC', color: '#8c661c' },
    'wild-rift': { label: 'Wild Rift', color: '#0284c7' },
    valorant: { label: 'Valorant', color: '#9b1c28' },
  };

  const statusLabel = {
    UNCONFIRMED: { ar: 'غير مؤكد', en: 'Unconfirmed', color: 'var(--amber-text)' },
  };

  return (
    <div className="page-wrap py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] mb-2" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'تسريبات وتحديثات قادمة' : 'Leaks & upcoming'}
          </div>
          <h1 className="leading-tight">
            {lang !== 'en' ? 'التسريبات والتحديثات القادمة' : 'Upcoming leaks and roadmaps'}
          </h1>
          <p className="text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'تسريبات الأبطال والعملاء الجدد والخرائط والتغييرات القادمة في LoL PC ووايلد ريفت وفالورانت. كل اللي هنا غير مؤكد لحد ما يطلع إعلان رسمي.'
              : 'Leaks about upcoming champions, agents, maps and changes. Everything here is unconfirmed until an official announcement.'}
          </p>
        </div>

        {/* Filter: text tabs, same language as the tournament strips */}
        <div className="flex items-center gap-5 shrink-0">
          {[
            { id: 'all', ar: 'الكل', en: 'All' },
            { id: 'lol-pc', ar: 'LoL PC', en: 'LoL PC' },
            { id: 'wild-rift', ar: 'وايلد ريفت', en: 'Wild Rift' },
            { id: 'valorant', ar: 'فالورانت', en: 'Valorant' },
          ].map((g) => (
            <button
              key={g.id}
              onClick={() => setGameFilter(g.id as typeof gameFilter)}
              className="pb-1.5 min-h-[40px] inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap cursor-pointer border-b-2 transition-colors"
              style={{
                borderColor: gameFilter === g.id ? 'var(--text-primary)' : 'transparent',
                color: gameFilter === g.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {lang !== 'en' ? g.ar : g.en}
            </button>
          ))}
        </div>
      </div>

      {/* Live patch versions: one dense strip, no pills */}
      {liveVersions.length > 1 && (
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 border-b text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'باتشات LoL PC الرسمية' : 'Official LoL PC patches'}
          </span>
          {liveVersions.map((ver, idx) => (
            <span
              key={ver}
              className="font-display tabular-nums"
              style={{ color: idx === 0 ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: idx === 0 ? 700 : 400 }}
            >
              <bdi dir="ltr">{patchLabelFromDDragon(ver)}</bdi>
              {idx === 0 ? (lang !== 'en' ? ' (الحالي)' : ' (live)') : ''}
            </span>
          ))}
        </div>
      )}

      {/* Rows: hairline separated, no timeline, no cards */}
      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {filtered.map((item) => {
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
                  {lang !== 'en' ? renderMixedDirection(item.etaAr) : item.etaEn}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold leading-snug mt-2 break-words">
                {lang !== 'en' ? renderMixedDirection(item.titleAr) : item.titleEn}
              </h2>

              <p className="text-[13px] sm:text-sm leading-relaxed mt-1.5 max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? renderMixedDirection(item.summaryAr) : item.summaryEn}
              </p>

              {highlights.length > 0 && (
                <ul className="mt-3 space-y-1.5 max-w-3xl">
                  {highlights.map((hl, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed">
                      <span className="mt-[7px] w-2.5 h-px shrink-0" style={{ backgroundColor: 'var(--text-secondary)' }} />
                      <span>{lang !== 'en' ? renderMixedDirection(hl) : hl}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      <p className="text-[11px] pt-4 border-t leading-relaxed" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
        {lang !== 'en'
          ? 'كل التسريبات هنا غير مؤكدة ومفيش رابط مصدر رسمي ليها. أي حاجة تطلع بإعلان رسمي هتتنقل لقسم التحديثات.'
          : 'All leaks here are unconfirmed with no official source link. Anything officially announced moves to the updates section.'}
      </p>
    </div>
  );
};

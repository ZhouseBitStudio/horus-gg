import React, { useMemo } from 'react';
import { BrandMark } from './GameBrandIcon';
import {
  ArrowUpLeft,
  ArrowUpRight,
  ExternalLink,
  GitBranch,
  Globe2,
  Search,
  Tv,
  Users,
  X,
} from 'lucide-react';
// Match labels use the Cairo time zone (whose UTC offset changes seasonally).
// Left to wrap on its own in a narrow column it breaks at every space and ends
// up four short lines, so the date and the time are split deliberately and each
// half is kept on one line.
function splitTimeLabel(label: string): { date: string; time: string } {
  const parts = String(label || '').split(', ');
  if (parts.length < 2) return { date: String(label || ''), time: '' };
  return { date: parts.slice(0, -1).join(', '), time: parts[parts.length - 1] };
}

import { getItemIcon } from '../data/cdn';
import { crestUrlForTeam } from '../data/teamCrests';
import { seriesScore } from '../utils/matchState';
import { LEAKS_DATA } from '../data/leaksData';
import { PATCH_TIMELINE, getWildRiftOfficialImage } from '../data/patchHistoryData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { getGameColors } from '../utils/gameColors';
import { GRID_MARK } from './gridMark';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTournamentFeedItem,
  fetchEsportsMatchCenter,
  fetchLiveTournamentsFeed,
  getDDragonSplash,
} from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import type { SearchSuggestion } from './GlobalSearchView';

// A crest on its own is unreadable on this page: a dark logo sinks into the
// backdrop and a light one glares. Every crest sits on the same light tile, so
// both read, and every team gets one size and one radius.
const CrestTile: React.FC<{ logo?: string; name: string; size?: number }> = ({ logo, name, size = 32 }) => {
  const [failed, setFailed] = React.useState(false);
  const resolvedLogo = logo || crestUrlForTeam(name);
  const initials =
    (name || '')
      .replace(/[^\p{L}\p{N} ]+/gu, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase() || '?';
  const showLogo = Boolean(resolvedLogo) && !failed;
  return (
    <span
      className="shrink-0 inline-flex items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size / 4),
        padding: Math.max(3, Math.round(size * 0.1)),
        backgroundColor: '#e7e7ea',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.45)',
      }}
    >
      {showLogo ? (
        <img
          loading="lazy"
          decoding="async"
          src={resolvedLogo}
          alt={name}
          className="w-full h-full object-contain"
          // A pure white crest would vanish on a light tile, so every logo keeps
          // a thin dark contour; a black crest keeps the light tile behind it.
          style={{ filter: 'drop-shadow(0 0 1px rgba(0,0,0,0.55)) drop-shadow(0 1px 1px rgba(0,0,0,0.35))' }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-black leading-none" style={{ color: '#3f3f46', fontSize: Math.round(size * 0.32) }}>
          {initials}
        </span>
      )}
    </span>
  );
};

// A team's page lives at #/esports/teams/<game>/profile/<slug>. The display name
// rides along in the query so a team outside the curated list still opens with its
// real name instead of a de-slugged approximation.
const teamProfileHash = (name: string, game: 'valorant' | 'lol-pc' | 'wild-rift'): string => {
  const clean = (name || '').trim();
  if (!clean) return '#/esports/teams';
  return `#/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

interface HomeOverviewProps {
  lang: Lang;
  liveVersion: string;
  totalChampionsCount: number;
  totalAgentsCount: number;
  creators: CreatorProfile[];
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onSubmitSearch?: (q: string) => void;
  searchSuggestions?: SearchSuggestion[];
  theme?: 'dark' | 'light';
  onNavigate: (section: NavSection) => void;
}

export const HomeOverview: React.FC<HomeOverviewProps> = ({
  lang,
  liveVersion,
  totalChampionsCount,
  totalAgentsCount,
  creators,
  searchQuery = '',
  onSearchChange,
  onSubmitSearch,
  searchSuggestions = [],
  theme = 'dark',
  onNavigate,
}) => {
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;
  const [liveTournaments, setLiveTournaments] = React.useState<LiveTournamentFeedItem[]>([]);
  const [matchCenter, setMatchCenter] = React.useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });
  const [matchesLoaded, setMatchesLoaded] = React.useState(false);
  const [selectedMatch, setSelectedMatch] = React.useState<EsportsMatchEntry | null>(null);
  const [homeTourneyTab, setHomeTourneyTab] = React.useState<'upcoming' | 'past'>('upcoming');
  const [homeNewsTab, setHomeNewsTab] = React.useState<'patches' | 'leaks'>('patches');
  const [todayCairo] = React.useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }));

  React.useEffect(() => {
    let mounted = true;
    fetchLiveTournamentsFeed().then((items) => {
      if (mounted) setLiveTournaments(items);
    });
    fetchEsportsMatchCenter().then((data) => {
      if (mounted) {
        setMatchCenter(data);
        setMatchesLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const streamersList = useMemo(() => creators.filter((c) => c.kind !== 'team'), [creators]);
  const teamsList = useMemo(() => {
    const allTeams = creators.filter((c) => c.kind === 'team');
    const priorityIds = ['creator-nigma', 'creator-kr-t1', 'creator-falcons', 'creator-geekay', 'creator-losratones', 'creator-anubis'];
    const prioritized = priorityIds
      .map((id) => allTeams.find((t) => t.id === id))
      .filter((t): t is CreatorProfile => Boolean(t));
    const rest = allTeams.filter((t) => !priorityIds.includes(t.id));
    return [...prioritized, ...rest].slice(0, 6);
  }, [creators]);
  const featuredStreamers = useMemo(() => streamersList.filter((c) => c.featured).slice(0, 7), [streamersList]);
  const homeDisplayedTournaments = useMemo(() => {
    const pool =
      homeTourneyTab === 'past'
        ? liveTournaments.filter((t) => t.status === 'completed')
        : liveTournaments.filter((t) => t.status === 'ongoing' || t.status === 'upcoming');

    // Ensure LoL PC, Wild Rift, and VALORANT are all represented instead of showing 3 VALORANT-only events
    const picked: LiveTournamentFeedItem[] = [];
    const gamesOrder: ('lol-pc' | 'wild-rift' | 'valorant')[] = ['lol-pc', 'wild-rift', 'valorant'];
    for (const g of gamesOrder) {
      const match = pool.find((t) => t.game === g && !picked.some((p) => p.id === t.id));
      if (match) {
        picked.push(match);
      } else if (homeTourneyTab === 'past') {
        const fallback = TOURNAMENTS_DATA.find((t) =>
          t.game === g && t.winner && (!t.windowEnd || t.windowEnd <= todayCairo),
        );
        if (fallback) {
          picked.push({
            id: fallback.id,
            game: fallback.game,
            status: homeTourneyTab === 'past' ? 'completed' : 'upcoming',
            title: lang === 'ar' ? fallback.nameAr : fallback.nameEn,
            dates: fallback.year,
            prize: fallback.prizePool,
            url: `#/esports/tournaments/${fallback.game}/${fallback.id}`,
          });
        }
      }
    }
    return picked.slice(0, 3);
  }, [liveTournaments, homeTourneyTab, lang, todayCairo]);

  // Home spotlight: live matches when any are live, otherwise the nearest upcoming ones,
  // never more than four. Two explicit states so the block is never empty or wrong.
  const { homeSpotlight, spotlightMode } = useMemo(() => {
    const live = matchCenter.live.slice(0, 4);
    if (live.length > 0) {
      return { homeSpotlight: live, spotlightMode: 'live' as const };
    }
  const nearness = (label?: string) => {
      const t = String(label || '').toLowerCase();
      if (!t) return 2;
      if (/\bnow\b|\d+\s*m\b/.test(t)) return 0;
      if (/\d+\s*h\b/.test(t)) return 1;
      if (/\d+\s*(d|day|days)\b/.test(t)) return 2;
      return 3;
    };
    const upcoming = matchCenter.upcoming
      .map((m, i) => ({ m, i, r: nearness(m.timeLabel) }))
      .sort((a, b) => a.r - b.r || a.i - b.i)
      .map((x) => x.m)
      .slice(0, 4);
    return { homeSpotlight: upcoming, spotlightMode: 'upcoming' as const };
  }, [matchCenter]);

  const q = searchQuery.trim().toLowerCase();
  const quickMatches = useMemo(() => {
    if (!q) return { creators: [], tournaments: [] };
    return {
      creators: creators
        .filter((c) => c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q))
        .slice(0, 5),
      tournaments: TOURNAMENTS_DATA.filter(
        (t) =>
          t.nameAr.toLowerCase().includes(q) ||
          t.nameEn.toLowerCase().includes(q) ||
          t.winner.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [q, creators]);

  return (
    <div className="pb-12 space-y-10 sm:space-y-12">
      {/* 1. Grand Cinematic Varus Hero */}
      <section className="relative min-h-[300px] sm:min-h-[420px] flex items-end overflow-hidden">
        <img loading="lazy" decoding="async"
          src={getDDragonSplash('Varus', 0)}
          alt="Varus — HORUS GG"
          className={`absolute inset-0 w-full h-full object-cover object-[70%_20%] sm:object-[65%_20%] ${
            theme === 'dark' ? 'opacity-80' : 'opacity-90'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              theme === 'light'
                ? 'linear-gradient(180deg, rgba(15,23,42,0.28) 0%, rgba(15,23,42,0.58) 72%, rgba(15,23,42,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(3,4,6,0.22) 0%, rgba(3,4,6,0.58) 65%, #030406 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              lang === 'ar'
                ? theme === 'light'
                  ? 'linear-gradient(270deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.45) 50%, transparent 100%)'
                  : 'linear-gradient(270deg, rgba(3,4,6,0.88) 0%, rgba(3,4,6,0.45) 50%, transparent 100%)'
                : theme === 'light'
                  ? 'linear-gradient(90deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.45) 50%, transparent 100%)'
                  : 'linear-gradient(90deg, rgba(3,4,6,0.88) 0%, rgba(3,4,6,0.45) 50%, transparent 100%)',
          }}
        />

        <div className="relative z-10 page-wrap py-10 sm:py-14 space-y-5">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-[28px] sm:text-[40px] font-bold text-white leading-[1.25] tracking-tight">
              {lang === 'ar'
                ? 'منصة الرياضات الإلكترونية لأبطال وأدوات وبطولات Riot'
                : 'Esports Hub for Champions, Items & Leagues'}
            </h1>
            <p className="text-slate-200 text-[15px] sm:text-[16px] leading-[1.65]">
              {lang === 'ar'
                ? 'أبطال، أدوات، بطولات، وصناع محتوى وايلد ريفت ولول بي سي وفالورانت.'
                : 'Champions, items, tournaments, and creators for Wild Rift, LoL PC & VALORANT.'}
            </p>
          </div>

          {/* Clean Borderless Search */}
          {onSearchChange && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim() && onSubmitSearch) {
                  onSubmitSearch(searchQuery.trim());
                }
              }}
              className="max-w-lg space-y-2.5"
            >
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
                  style={{ color: theme === 'light' ? 'var(--text-secondary)' : '#cbd5e1' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  aria-label={lang === 'ar' ? 'ابحث عن بطل أو أداة أو صانع محتوى أو بطولة' : 'Search champion, item, creator, or tournament'}
                  placeholder={
                    lang === 'ar'
                      ? 'ابحث عن بطل، أداة، صانع محتوى، أو بطولة...'
                      : 'Search champion, item, creator, or tournament...'
                  }
                  className="w-full min-h-[46px] py-3 ps-11 pe-4 rounded-md text-sm sm:text-base outline-none transition-colors"
                  style={
                    theme === 'light'
                      ? {
                          backgroundColor: '#ffffff',
                          color: '#0f172a',
                        }
                      : {
                          backgroundColor: '#0f131a',
                          color: '#ffffff',
                        }
                  }
                />
              </div>

              {q && (searchSuggestions.length > 0 || quickMatches.creators.length > 0 || quickMatches.tournaments.length > 0) && (
                <div
                  className="p-3 rounded-2xl backdrop-blur-md border flex flex-wrap items-center gap-2"
                  style={{
                    backgroundColor: theme === 'light' ? 'var(--bg-surface)' : 'rgba(9,10,15,0.9)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {searchSuggestions.slice(0, 6).map((s) => (
                    <a
                      key={s.id}
                      href={s.href}
                      className="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold inline-flex items-center gap-1.5 bg-[#f59e0b]/15 text-[#f59e0b] hover:bg-[#f59e0b]/25 transition-colors"
                    >
                      <span>{s.title}</span>
                    </a>
                  ))}
                  {onSubmitSearch && (
                    <button
                      type="submit"
                      className="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-extrabold bg-[#f59e0b] text-[#0b0e14] cursor-pointer"
                    >
                      {lang === 'ar' ? 'عرض كل النتائج ←' : 'All Results →'}
                    </button>
                  )}
                </div>
              )}
            </form>
          )}

          {/* Single-Row Game Status Bar (First content after Hero, no 4 colored hero buttons) */}
        </div>
      </section>

      <div className="page-wrap space-y-10">
        {/* 1.5. Selected Game & Live Status Strip (Single Flat Row) */}
        <section
          className="riot-panel px-3 py-2 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"
          aria-label={lang === 'ar' ? 'حالة المنافسات الآن' : 'Current Competition Status'}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
            <span className="eyebrow-label uppercase" style={{ color: 'var(--brand-gold)' }}>
              {lang === 'ar' ? 'حالة اليوم' : 'TODAY'}
            </span>
            {(() => {
              const liveCount = matchCenter.live.length;
              const todayCount = matchCenter.upcoming.filter((m) => m.isToday).length;
              const resultsCount = matchCenter.results.length;
              const quiet = liveCount === 0 && todayCount === 0;
              return (
                <>
                  {liveCount > 0 ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      <span style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'مباشر الآن' : 'Live now'}</span>
                      <span className="font-display font-semibold tabular-nums">{liveCount}</span>
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {quiet
                        ? lang === 'ar'
                          ? 'مفيش ماتشات مباشرة أو قادمة النهاردة'
                          : 'Nothing live or upcoming today'
                        : lang === 'ar'
                        ? `${todayCount} مباريات النهاردة`
                        : `${todayCount} today`}
                    </span>
                  )}
                  {liveCount > 0 && todayCount > 0 && (
                    <span className="inline-flex items-center gap-2">
                      <span style={{ color: 'var(--border-subtle)' }}>|</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'مباريات النهاردة' : 'Today'}</span>
                      <span className="font-display font-semibold tabular-nums">{todayCount}</span>
                    </span>
                  )}
                  {resultsCount > 0 && (
                    <span className="inline-flex items-center gap-2">
                      <span style={{ color: 'var(--border-subtle)' }}>|</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'نتائج مسجلة' : 'Results'}</span>
                      <span className="font-display font-semibold tabular-nums">{resultsCount}</span>
                    </span>
                  )}
                </>
              );
            })()}
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <a
              href="#/esports/matches/lol-pc"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('matches');
              }}
              className="min-h-[36px] sm:min-h-[44px] inline-flex items-center gap-1.5 hover:underline"
              style={{ color: 'var(--accent-blue)' }}
            >
              <span>{lang === 'ar' ? 'مباريات اليوم' : 'Matches'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="#/esports/tournaments/lol-pc"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('esports');
              }}
              className="min-h-[36px] sm:min-h-[44px] inline-flex items-center gap-1.5 hover:underline"
              style={{ color: 'var(--accent-blue)' }}
            >
              <span>{lang === 'ar' ? 'البطولات' : 'Tournaments'}</span>
            </a>
          </div>
        </section>

        {/* Matches are the first content block so live and upcoming games are visible sooner. */}
        <section className="space-y-2" aria-label={lang === 'ar' ? 'المباريات المباشرة والقادمة' : 'Live and upcoming matches'}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full shrink-0 ${spotlightMode === 'live' ? 'bg-red-500 animate-pulse' : 'bg-[#f59e0b]'}`} />
              {spotlightMode === 'live'
                ? (lang === 'ar' ? 'مباريات مباشرة الآن' : 'Live right now')
                : (lang === 'ar' ? 'المباريات القادمة' : 'Upcoming matches')}
            </h2>
            <button type="button" onClick={() => onNavigate('matches')} className="min-h-[44px] text-xs sm:text-sm font-bold text-[#f59e0b] hover:underline">
              {lang === 'ar' ? 'كل المباريات ←' : 'All matches →'}
            </button>
          </div>
          {!matchesLoaded ? (
            <p className="py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'جارٍ تحميل المباريات…' : 'Loading matches…'}</p>
          ) : homeSpotlight.length ? (
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {homeSpotlight.slice(0, 3).map((m) => (
                <div key={m.id} className="py-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:grid-cols-[56px_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
                  <span className={`hidden sm:block w-14 shrink-0 text-center text-[10px] font-extrabold ${m.status === 'live' ? 'text-red-400' : ''}`} style={m.status === 'live' ? undefined : { color: 'var(--text-secondary)' }}>
                    {m.status === 'live' ? 'LIVE' : splitTimeLabel(m.timeLabel).time}
                  </span>
                  <a href={teamProfileHash(m.team1, m.game)} className="flex min-w-0 items-center justify-end gap-1.5 text-end text-xs sm:text-sm font-bold" title={m.team1}><span className="min-w-0 truncate">{m.team1}</span><CrestTile logo={m.team1Logo} name={m.team1} size={30} /></a>
                  <span className="flex shrink-0 flex-col items-center gap-0.5 px-1">
                    <span dir="ltr" className={`sm:hidden text-[10px] font-extrabold leading-none ${m.status === 'live' ? 'text-red-400' : ''}`} style={m.status === 'live' ? undefined : { color: 'var(--text-secondary)' }}>
                      {m.status === 'live' ? 'LIVE' : splitTimeLabel(m.timeLabel).time}
                    </span>
                    <bdi dir="ltr" className="text-xs sm:text-sm font-extrabold tabular-nums" style={{ color: m.status === 'live' ? '#f87171' : 'var(--text-secondary)' }}>
                      {m.status === 'upcoming' ? (lang === 'ar' ? 'ضد' : 'VS') : (() => { const score = seriesScore(m); return `${score?.a ?? '0'} – ${score?.b ?? '0'}`; })()}
                    </bdi>
                  </span>
                  <a href={teamProfileHash(m.team2, m.game)} className="flex min-w-0 items-center gap-1.5 text-start text-xs sm:text-sm font-bold" title={m.team2}><CrestTile logo={m.team2Logo} name={m.team2} size={30} /><span className="min-w-0 truncate">{m.team2}</span></a>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-2 text-sm" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'لا توجد مباريات مباشرة أو قادمة مسجّلة الآن.' : 'No live or upcoming matches on record right now.'}</p>
          )}
          {/* The data credit lives here and only here on the home page: one line,
              directly under the last match row, never in the footer. */}
          <div className="flex justify-end pt-1.5">
            <a
              href="https://grid.gg/riot-open-access/"
              target="_blank"
              rel="noreferrer"
              dir="ltr"
              aria-label="Esports data powered by GRID"
              className="inline-flex items-center gap-1.5 opacity-70 hover:opacity-100 transition-opacity"
            >
              <img src={GRID_MARK} alt="GRID" className="h-3.5 w-auto shrink-0" loading="lazy" />
              <span className="text-[10px] sm:text-[11px] leading-none whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                Esports data powered by GRID
              </span>
            </a>
          </div>
        </section>

        {/* 2. Choose Your Game (3 Game Tiles) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[20px] font-bold">
                {lang === 'ar' ? 'اختر لعبتك' : 'Choose Your Game'}
              </h2>
              <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'أبطال، أدوات، وبطولات الألعاب الثلاث' : 'Champions, items & tournaments across 3 titles'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                id: 'wild-rift' as NavSection,
                brand: 'wild-rift' as const,
                titleAr: 'وايلد ريفت',
                titleEn: 'Wild Rift',
                subAr: 'الأبطال، البيلدات، والأدوات',
                subEn: 'Champions, Builds & Items',
                img: getWildRiftOfficialImage('Gwen') || getDDragonSplash('Gwen', 0),
                accent: getGameColors('wild-rift', theme).accent,
                tag: 'MOBILE MOBA',
                tagAr: 'لعبة موبايل',
              },
              {
                id: 'lol-pc' as NavSection,
                brand: 'lol-pc' as const,
                titleAr: 'ليج أوف ليجيندز PC',
                titleEn: 'League of Legends',
                subAr: `${totalChampionsCount || '169+'} بطل بالمهارات، القصص، والتجهيزات`,
                subEn: `${totalChampionsCount || '169+'} Champions, Lore & Builds`,
                img: getDDragonSplash('Zaahen', 0),
                accent: getGameColors('lol-pc', theme).accent,
                tag: 'PC MOBA',
                tagAr: 'لعبة حاسوب',
              },
              {
                id: 'valorant' as NavSection,
                brand: 'valorant' as const,
                titleAr: 'فالورانت',
                titleEn: 'VALORANT',
                subAr: `${totalAgentsCount || '26+'} عميل بالقدرات، نقاط الإطلاق، ومؤشرات التصويب`,
                subEn: `${totalAgentsCount || '26+'} Agents, Lineups & Crosshairs`,
                img: '/agents/add6443a-41bd-e414-f6ad-e58d267f4e95.webp',
                imgFallback: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png',
                accent: getGameColors('valorant', theme).accent,
                tag: 'TACTICAL FPS',
                tagAr: 'تصويب تكتيكي',
              },
            ].map((g) => (
              <div
                key={g.id}
                onClick={() => onNavigate(g.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(g.id);
                  }
                }}
                className="group relative min-h-[210px] rounded-md overflow-hidden text-start cursor-pointer"
                style={{ backgroundColor: '#0f131a' }}
              >
                <img
                  src={g.img}
                  onError={(e) => {
                    const fb = (g as { imgFallback?: string }).imgFallback;
                    if (fb && e.currentTarget.src !== fb) e.currentTarget.src = fb;
                  }}
                  alt={g.titleEn}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-65 group-hover:opacity-80 group-hover:scale-[1.03] transition-all duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/65 to-transparent" />
                <div className="relative z-10 h-full p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="eyebrow-label uppercase"
                      style={{ color: g.accent }}
                    >
                      {lang === 'ar' ? g.tagAr : g.tag}
                    </span>
                    <ArrowIcon className="w-4 h-4 text-slate-300 group-hover:text-white transition-colors" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-2xl font-black text-white flex items-center gap-2.5">
                        <BrandMark brand={g.brand} className={g.brand === 'wild-rift' ? 'w-12 h-9 shrink-0' : 'w-7 h-7 shrink-0'} />
                        <span>{lang === 'ar' ? g.titleAr : g.titleEn}</span>
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-200 mt-1">{lang === 'ar' ? g.subAr : g.subEn}</p>
                    </div>
                    {/* Game-Specific Clean Inline Links (Not Pill Buttons) */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2.5 border-t border-white/15 text-xs font-bold text-slate-200">
                      {(g.id === 'wild-rift' || g.id === 'lol-pc') && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.hash = `#/items/${g.id}`;
                            }}
                            className="hover:text-[#f59e0b] hover:underline cursor-pointer transition-colors"
                          >
                            {lang === 'ar' ? 'الأدوات' : 'Items'}
                          </button>
                          <span className="text-white/30">•</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.hash = `#/esports/tournaments/${g.id}`;
                        }}
                        className="hover:text-[#f59e0b] hover:underline cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'البطولات والفرق' : 'Esports'}
                      </button>
                      <span className="text-white/30">•</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.hash = `#/streamers/${g.id}`;
                        }}
                        className="hover:text-[#f59e0b] hover:underline cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'صناع المحتوى' : 'Creators'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2.5. Prominent Featured Teams (Clean Horizontal Strip Below the 3 Games) */}
        {teamsList.length > 0 && (
          <section className="space-y-3.5">
            {/* The section action sits with its heading, not pinned to the far
                edge of the page: at this width the two ends read as unrelated. */}
            <div className="flex items-center justify-start gap-3 flex-wrap">
              <h2 className="text-[20px] font-bold flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: 'var(--accent-blue)' }} />
                <span>{lang === 'ar' ? 'أبرز الفرق' : 'Featured Teams'}</span>
              </h2>
              <a
                href="#/esports/teams"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('teams');
                }}
                className="min-h-[44px] inline-flex items-center text-xs sm:text-sm font-semibold hover:underline cursor-pointer shrink-0"
                style={{ color: 'var(--accent-blue)' }}
              >
                {lang === 'ar' ? 'كل الفرق ←' : 'All Teams →'}
              </a>
            </div>
            <div className="riot-panel grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse" style={{ borderColor: 'var(--border-subtle)' }}>
              {teamsList.map((tm) => {
                const mainGame = tm.games[0];
                const gLabel = mainGame === 'valorant' ? (lang === 'ar' ? 'فالورانت' : 'VALORANT') : mainGame === 'wild-rift' ? (lang === 'ar' ? 'وايلد ريفت' : 'Wild Rift') : (lang === 'ar' ? 'لول بي سي' : 'LoL PC');
                return (
                  <a
                    key={tm.id}
                    href={`#/esports/tournaments/${mainGame}/profile/${encodeURIComponent(tm.id)}`}
                    className="px-4 py-3 min-h-[52px] flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-white/[0.03] transition-colors border-b"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {(crestUrlForTeam(tm.name) || tm.avatarUrl) && (
                        <img
                          loading="lazy"
                          decoding="async"
                          src={crestUrlForTeam(tm.name) || tm.avatarUrl}
                          alt={tm.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                          onError={(e) => {
                            const img = e.currentTarget;
                            img.style.display = 'none';
                            const mono = img.nextElementSibling as HTMLElement | null;
                            if (mono) mono.style.display = 'flex';
                          }}
                        />
                      )}
                      <span
                        className="w-8 h-8 rounded-lg text-xs font-semibold items-center justify-center shrink-0"
                        style={{
                          display: (crestUrlForTeam(tm.name) || tm.avatarUrl) ? 'none' : 'flex',
                          backgroundColor: 'var(--bg-muted)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {tm.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="flex items-center gap-1.5 font-semibold text-sm min-w-0 flex-wrap">
                        <span className="break-words">{tm.name}</span>
                      </div>
                    </div>
                    <span className="text-[12px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {gLabel}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. Two Clean Feature Sections (Items & Creators) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate('items')}
            className="riot-card p-5 sm:p-6 text-start cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-blue)' }}>
                  <GitBranch className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'الأدوات' : 'Items'}</span>
                </span>
                <ArrowIcon className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
              </div>
              <h3 className="text-base font-semibold">
                {lang === 'ar' ? 'الأدوات الأساسية والأحذية والترقيات' : 'All Basic, Completed & Boot Items'}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'كل أدوات وايلد ريفت ولول بي سي بصفحات مخصصة، الخصائص، ومكونات كل أداة.'
                  : 'Every Wild Rift & LoL PC item with dedicated pages, stats, and component trees.'}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {['3031', '3078', '3089', '3026', '3153', '3071'].map((id) => (
                <img
                  key={id}
                  src={getItemIcon(id, liveVersion)!}
                  alt=""
                  loading="lazy"
                  className="w-9 h-9 rounded-lg"
                />
              ))}
            </div>
          </button>

          <button
            onClick={() => onNavigate('streamers')}
            className="riot-card p-5 sm:p-6 text-start cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--brand-gold)' }}>
                  <Tv className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'صناع المحتوى' : 'Creators'}</span>
                </span>
                <ArrowIcon className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              </div>
              <h3 className="text-base font-semibold">
                {lang === 'ar' ? 'أشهر صناع المحتوى وقنواتهم الرسمية' : 'Top Creators & Official Channels'}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'اكتشف صناع محتوى لول بي سي ووايلد ريفت وفالورانت مع المفضلة والترتيب الأبجدي.'
                  : 'Explore LoL PC, Wild Rift & Valorant creators with favorites and A-Z sorting.'}
              </p>
            </div>

            <div className="flex items-center -space-x-2 rtl:space-x-reverse">
              {featuredStreamers.map((c) =>
                c.avatarUrl ? (
                  <img
                    key={c.id}
                    src={c.avatarUrl}
                    alt={c.name}
                    loading="lazy"
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : null
              )}
            </div>
          </button>
        </section>

        {/* Global tournament schedule */}
        <section className="space-y-8">
          {/* Upcoming & Past Global Tournaments + Official Teams (Open Canvas, No Outer Box) */}
          <div className="space-y-5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-[#f59e0b]" />
                  <span>{lang === 'ar' ? 'البطولات العالمية (القادمة والسابقة)' : 'Global Tournaments (Upcoming & Past)'}</span>
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar'
                    ? 'جدول البطولات الكبرى في لول بي سي وفالورانت ووايلد ريفت'
                    : 'Major championships schedule across LoL PC, Valorant, and Wild Rift'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center gap-0.5 p-0.5 rounded-md border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => setHomeTourneyTab('upcoming')}
                    className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: homeTourneyTab === 'upcoming' ? 'var(--bg-elevated)' : 'transparent',
                      color: homeTourneyTab === 'upcoming' ? '#f59e0b' : 'var(--text-secondary)',
                    }}
                  >
                    {lang === 'ar' ? 'القادمة والجارية' : 'Upcoming'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHomeTourneyTab('past')}
                    className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: homeTourneyTab === 'past' ? 'var(--bg-elevated)' : 'transparent',
                      color: homeTourneyTab === 'past' ? '#f59e0b' : 'var(--text-secondary)',
                    }}
                  >
                    {lang === 'ar' ? 'السابقة' : 'Past'}
                  </button>
                </div>
                <a
                  href="#/esports/tournaments/lol-pc"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('esports');
                  }}
                  className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#f59e0b] hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'كل البطولات ←' : 'All →'}
                </a>
              </div>
            </div>

            {homeDisplayedTournaments.length > 0 ? (
              <div className="riot-panel divide-y overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
                {homeDisplayedTournaments.map((t) => {
                  const gameBadge =
                    lang === 'ar' ? (t.game === 'lol-pc' ? 'لول بي سي' : t.game === 'wild-rift' ? 'وايلد ريفت' : 'فالورانت') : (t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'Wild Rift' : 'VALORANT');
                  const gameColor = getGameColors(t.game, theme).accent;
                  const statusLabel =
                    t.status === 'ongoing'
                      ? lang === 'ar'
                        ? 'مباشر'
                        : 'Live'
                      : t.status === 'upcoming'
                        ? lang === 'ar'
                          ? 'قادمة'
                          : 'Upcoming'
                        : lang === 'ar'
                          ? 'انتهت'
                          : 'Completed';
                  const statusDot =
                    t.status === 'ongoing'
                      ? 'bg-red-500 animate-pulse'
                      : t.status === 'upcoming'
                        ? 'bg-amber-400'
                        : 'bg-zinc-500';

                  const isInternal = t.url.startsWith('#');
                  return (
                    <a
                      key={t.id}
                      href={t.url}
                      target={isInternal ? undefined : '_blank'}
                      rel={isInternal ? undefined : 'noreferrer'}
                      className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 hover:bg-white/[0.03] transition-colors group"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className="font-display text-[11px] font-bold uppercase tracking-wider min-w-[66px]"
                            style={{ color: gameColor }}
                          >
                            {gameBadge}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                            <span>{statusLabel}</span>
                          </span>
                        </div>
                        <div className="text-sm sm:text-[15px] font-bold break-words group-hover:text-[#f59e0b] transition-colors">
                          {t.title}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 text-xs shrink-0" style={{ color: 'var(--text-secondary)' }}>
                        <bdi dir="ltr" className="font-display text-xs">
                          {(t.dates || 'TBA').replace(/—|→/g, '–')}
                        </bdi>
                        <div className="flex items-center gap-1.5 min-w-[90px] justify-end">
                          {t.prize && <span className="font-display font-bold text-[#f59e0b]">{t.prize}</span>}
                          {isInternal ? (
                            <ArrowIcon className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 group-hover:text-[#f59e0b] transition-colors" />
                          ) : (
                            <ExternalLink className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs py-4" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'جاري تحميل جدول البطولات...' : 'Loading tournaments schedule...'}
              </div>
            )}
          </div>
        </section>

        {/* 4. Compact Tabbed Updates & Leaks (Zero Long Scroll) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 pb-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-5">
              {([
                { id: 'patches' as const, ar: 'آخر التحديثات', en: 'Patch notes' },
                { id: 'leaks' as const, ar: 'التسريبات القادمة', en: 'Upcoming leaks' },
              ]).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setHomeNewsTab(t.id)}
                  className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer border-b-2 transition-colors"
                  style={{
                    borderColor: homeNewsTab === t.id ? 'var(--text-primary)' : 'transparent',
                    color: homeNewsTab === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {lang === 'ar' ? t.ar : t.en}
                </button>
              ))}
            </div>

            <a
              href={homeNewsTab === 'patches' ? '#/wild-rift/all' : '#/leaks'}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(homeNewsTab === 'patches' ? 'wild-rift' : 'leaks');
              }}
              className="min-h-[44px] inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              {lang === 'ar' ? 'عرض الكل' : 'View all'}
            </a>
          </div>

          {homeNewsTab === 'patches' ? (
            <div className="divide-y border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {PATCH_TIMELINE.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  onClick={() => onNavigate('wild-rift')}
                  className="w-full py-3 text-start flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-display tabular-nums text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>{p.patch}</span>
                    <span className="text-[13px] sm:text-sm font-medium leading-snug break-words">{lang === 'ar' ? p.headlineAr : p.headlineEn}</span>
                  </div>
                  <span className="text-[11px] tabular-nums shrink-0" style={{ color: 'var(--text-secondary)' }}>{p.date}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="divide-y border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {LEAKS_DATA.slice(0, 3).map((lk) => (
                <button
                  key={lk.id}
                  onClick={() => onNavigate('leaks')}
                  className="w-full py-3 text-start flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-[0.14em] shrink-0"
                      style={{
                        color:
                          lk.game.toLowerCase().includes('lol') || lk.game.toLowerCase().includes('league')
                            ? getGameColors('lol-pc', theme).accent
                            : lk.game.toLowerCase().includes('val')
                              ? getGameColors('valorant', theme).accent
                              : getGameColors('wild-rift', theme).accent,
                      }}
                    >
                      {lk.game}
                    </span>
                    <span className="text-[13px] sm:text-sm font-medium leading-snug break-words">{lang === 'ar' ? lk.titleAr : lk.titleEn}</span>
                  </div>
                  <span className="text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? lk.etaAr : lk.etaEn}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Match Detail Modal on Home */}
      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl p-6 space-y-5 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                  style={{
                    backgroundColor: selectedMatch.game === 'valorant' ? 'rgba(255,70,85,0.15)' : 'rgba(200,170,110,0.15)',
                    color: selectedMatch.game === 'valorant' ? getGameColors('valorant', theme).accent : getGameColors('lol-pc', theme).accent,
                  }}
                >
                  {selectedMatch.game === 'valorant' ? (lang === 'ar' ? 'فالورانت' : 'VALORANT') : (lang === 'ar' ? 'رياضات لول' : 'LoL Esports')}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    selectedMatch.status === 'live'
                      ? 'bg-red-500 text-white'
                      : selectedMatch.status === 'upcoming'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-white/10'
                  }`}
                >
                  {selectedMatch.timeLabel}
                </span>
              </div>
              <button onClick={() => setSelectedMatch(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center space-y-1">
              <div className="text-xs font-extrabold text-[#f59e0b]">{selectedMatch.event}</div>
              {selectedMatch.roundInfo && (
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {selectedMatch.roundInfo}
                </div>
              )}
              {selectedMatch.mapInfo && (
                <div className="text-xs font-bold text-[#f59e0b]">{selectedMatch.mapInfo}</div>
              )}
            </div>

            <div
              className="p-5 rounded-2xl flex items-center justify-between gap-4"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                <a
                  href={teamProfileHash(selectedMatch.team1, selectedMatch.game)}
                  className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                >
                  <CrestTile logo={selectedMatch.team1Logo} name={selectedMatch.team1} size={48} />
                  <span className="font-black text-sm sm:text-base break-words leading-tight w-full">{selectedMatch.team1}</span>
                </a>
              </div>

              <div className="text-center shrink-0 px-2">
                {selectedMatch.score1 !== undefined && selectedMatch.score2 !== undefined ? (
                  <div className="font-display font-black text-2xl sm:text-3xl tracking-wider">
                    {selectedMatch.score1} <span className="text-zinc-500">:</span> {selectedMatch.score2}
                  </div>
                ) : (
                  <div className="font-display font-black text-lg text-[#f59e0b]">VS</div>
                )}
              </div>

              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                <a
                  href={teamProfileHash(selectedMatch.team2, selectedMatch.game)}
                  className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                >
                  <CrestTile logo={selectedMatch.team2Logo} name={selectedMatch.team2} size={48} />
                  <span className="font-black text-sm sm:text-base break-words leading-tight w-full">{selectedMatch.team2}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={selectedMatch.url}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors hover:opacity-90"
                style={{ backgroundColor: '#f59e0b', color: '#0b0e14' }}
              >
                <ExternalLink className="w-4 h-4" />
                <span>{lang === 'ar' ? 'صفحة المباراة الرسمية' : 'Official Match Page'}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import { navigateRoute } from '../utils/navigation';
import { matchesSearch } from '../utils/searchMatch';
import React, { useMemo } from 'react';
import { BrandMark } from './GameBrandIcon';
import { patchDateLabel, patchLabel } from '../utils/i18n';
import { ArrowUpRight, ExternalLink, Package, Search, Video, X } from 'lucide-react';

import { getItemIcon } from '../data/cdn';
import { crestUrlForTeam } from '../data/teamCrests';
import { seriesScore } from '../utils/matchState';
import { LEAKS_DATA } from '../data/leaksData';
import { PATCH_TIMELINE } from '../data/patchHistoryData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { getGameColors } from '../utils/gameColors';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTournamentFeedItem,
  fetchEsportsMatchCenter,
  fetchLiveTournamentsFeed,
} from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import type { SearchSuggestion } from './GlobalSearchView';

// Every crest sits on the same neutral tile so both dark and light logos read
// clearly, with one size and one radius across the page.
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
        borderRadius: 4,
        padding: Math.max(3, Math.round(size * 0.1)),
        backgroundColor: '#e9e7e0',
      }}
    >
      {showLogo ? (
        <img
          loading="lazy"
          decoding="async"
          width={size}
          height={size}
          src={resolvedLogo}
          alt=""
          className="w-full h-full object-contain"
          style={{ filter: 'drop-shadow(0 0 1px rgba(0,0,0,0.45))' }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-display leading-none" style={{ color: '#3f3f46', fontSize: Math.round(size * 0.32) }}>
          {initials}
        </span>
      )}
    </span>
  );
};

// A team's page lives at /esports/teams/<game>/profile/<slug>. The display name
// rides along in the query so a team outside the curated list still opens with
// its real name instead of a de-slugged approximation.
const teamProfileHash = (name: string, game: 'valorant' | 'lol-pc' | 'wild-rift'): string => {
  const clean = (name || '').trim();
  if (!clean) return '/esports/teams';
  return `/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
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
  const ar = lang !== 'en';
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
    const priorityIds = ['creator-nigma', 'creator-kr-t1', 'creator-falcons', 'creator-geekay', 'creator-losatones', 'creator-anubis'];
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

    // Keep LoL PC, Wild Rift and VALORANT represented instead of three events
    // from a single title.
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
            status: 'completed',
            title: ar ? fallback.nameAr : fallback.nameEn,
            dates: fallback.year,
            prize: fallback.prizePool,
            url: `/esports/tournaments/${fallback.game}/${fallback.id}`,
          });
        }
      }
    }
    return picked.slice(0, 3);
  }, [liveTournaments, homeTourneyTab, ar, todayCairo]);

  // Dedicated matches place: each game keeps its own block, never mixed.
  // Live first, then upcoming, then latest results from existing data only.
  const homeMatchesByGame = useMemo(() => {
    const games = ['lol-pc', 'wild-rift', 'valorant'] as const;
    const recency = (m: EsportsMatchEntry) => {
      const iso = m.startsAt ? Date.parse(m.startsAt) : NaN;
      if (!Number.isNaN(iso)) return iso;
      const date = String(m.timeLabel || '').match(/(20\d{2})-(\d{2})-(\d{2})/);
      if (date) return Date.parse(`${date[1]}-${date[2]}-${date[3]}`);
      const years = String(m.timeLabel || '').match(/20\d{2}/g);
      return years ? Date.parse(`${Math.max(...years.map(Number))}-12-31`) : 0;
    };
    return games.map((game) => {
      const seen = new Set<string>();
      const deduped = [
        ...matchCenter.live.filter((m) => m.game === game),
        ...matchCenter.upcoming.filter((m) => m.game === game),
        ...matchCenter.results
          .filter((m) => m.game === game && seriesScore(m))
          .sort((a, b) => recency(b) - recency(a)),
      ].filter((m) => {
        const key = `${m.team1}|${m.team2}|${m.score1 ?? ''}-${m.score2 ?? ''}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return { game, matches: deduped.slice(0, 3) };
    });
  }, [matchCenter]);

  const q = searchQuery.trim().toLowerCase();
  const quickMatches = useMemo(() => {
    if (!q) return { creators: [], tournaments: [] };
    return {
      creators: creators
        .filter(
          (c) =>
            matchesSearch(c.name, q) ||
            matchesSearch(c.nameAr || '', q) ||
            matchesSearch(c.handle, q) ||
            matchesSearch(c.specialtyAr || '', q)
        )
        .slice(0, 4),
      tournaments: TOURNAMENTS_DATA.filter(
        (t) =>
          matchesSearch(t.nameAr || '', q) ||
          matchesSearch(t.nameEn || '', q) ||
          matchesSearch(t.winner || '', q)
      ).slice(0, 3),
    };
  }, [q, creators]);

  const liveCount = matchCenter.live.length;
  const upcomingCount = matchCenter.upcoming.length;
  const resultsCount = matchCenter.results.length;

  React.useEffect(() => {
    if (!selectedMatch) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedMatch(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedMatch]);

  return (
    <div className="pb-12">
      {/* ───────────────────────── Hero ───────────────────────── */}
      <section className="hero-band" aria-label={ar ? 'واجهة HORUS GG' : 'HORUS GG front page'}>
        <img
          loading="eager"
          decoding="async"
          fetchPriority="high"
          width={865}
          height={642}
          src="/brand/horus-eye-hq.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{ animation: 'none' }}
          className="pointer-events-none select-none absolute top-1/2 -translate-y-1/2 -start-24 opacity-[0.08] sm:start-auto sm:end-[4%] lg:end-[8%] sm:opacity-[0.11] w-[380px] sm:w-[300px] lg:w-[340px] max-w-none"
        />
        <div className="page-wrap hero-grid">
        <div className="min-w-0">
          <h1 className="hero-title hero-brand">
            HORUS <span className="hero-brand__gg">GG</span>
          </h1>
          <p className="hero-lead hero-lead--definition">
            {ar
              ? 'منصة الإيسبورتس العربية لـ League of Legends وWild Rift وVALORANT: أدلة الأبطال والعملاء، الأدوات، البطولات، وصنّاع المحتوى.'
              : 'The Arab esports desk for League of Legends, Wild Rift and VALORANT: champion guides, items, tournaments and creators.'}
          </p>

          {onSearchChange && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim() && onSubmitSearch) onSubmitSearch(searchQuery.trim());
              }}
              className="hero-search"
              role="search"
            >
              <Search
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label={ar ? 'ابحث عن بطل أو أداة أو صانع محتوى أو بطولة' : 'Search champion, item, creator, or tournament'}
                placeholder={ar ? 'ابحث عن بطل، أداة، صانع محتوى، أو بطولة...' : 'Search champion, item, creator, or tournament...'}
                className="hero-search__input"
              />
              <button type="submit" className="hero-search__submit">
                {ar ? 'ابحث' : 'Search'}
              </button>
            </form>
          )}

          {q && (searchSuggestions.length > 0 || quickMatches.creators.length > 0 || quickMatches.tournaments.length > 0) && (
            <div
              className="mt-3 max-w-[620px] p-3 border flex flex-wrap items-center gap-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-md)' }}
            >
              {searchSuggestions.slice(0, 6).map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  className="px-2.5 py-1 min-h-[34px] inline-flex items-center border text-xs font-semibold hover:border-[var(--brand-gold)] transition-colors"
                  style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)', color: 'var(--text-primary)' }}
                >
                  {s.title}
                </a>
              ))}
              {onSubmitSearch && (
                <button
                  type="button"
                  onClick={() => {
                    const query = searchQuery.trim();
                    if (query && onSubmitSearch) onSubmitSearch(query);
                  }}
                  className="px-3 py-1 min-h-[34px] text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)', borderRadius: 'var(--r-sm)' }}
                >
                  {ar ? 'عرض كل النتائج' : 'All results'}
                </button>
              )}
            </div>
          )}

          <div className="stat-strip">
            <div className="stat-strip__item">
              <div className="stat-strip__value">{totalChampionsCount || '169+'}</div>
              <div className="stat-strip__label">{ar ? 'بطل في League PC' : 'LoL PC champions'}</div>
            </div>
            <div className="stat-strip__item">
              <div className="stat-strip__value">{totalAgentsCount || '30+'}</div>
              <div className="stat-strip__label">{ar ? 'عميل في VALORANT' : 'VALORANT agents'}</div>
            </div>
            <div className="stat-strip__item">
              <div className="stat-strip__value">{liveCount + upcomingCount + resultsCount}</div>
              <div className="stat-strip__label">{ar ? 'مباراة على الرادار' : 'Matches on the radar'}</div>
            </div>
            <div className="stat-strip__item">
              <div className="stat-strip__value font-num" dir="ltr">{liveVersion ? liveVersion.split('.').slice(0, 2).join('.') : '—'}</div>
              <div className="stat-strip__label">{ar ? 'آخر باتش' : 'Live patch'}</div>
            </div>
          </div>
        </div>
        </div>
      </section>

      <div className="page-wrap page-stack" style={{ marginTop: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
        {/* Quick ticker under the hero */}
        <section
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 border-y text-xs font-bold"
          style={{ borderColor: 'var(--border-subtle)' }}
          aria-label={ar ? 'روابط سريعة' : 'Quick links'}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold" style={{ color: 'var(--brand-gold)' }}>
              <span className="live-dot" aria-hidden="true" />
              {ar ? 'على الرادار' : 'On the radar'}
            </span>
            <button type="button" onClick={() => onNavigate('matches')} className="min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand-gold)] transition-colors">
              <span className="text-[var(--text-secondary)]">{ar ? 'المباريات' : 'Matches'}</span>
              <span className="font-num">{liveCount + upcomingCount + resultsCount}</span>
            </button>
            <button type="button" onClick={() => onNavigate('esports')} className="min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand-gold)] transition-colors">
              <span className="text-[var(--text-secondary)]">{ar ? 'البطولات' : 'Tournaments'}</span>
            </button>
            <button type="button" onClick={() => onNavigate('teams')} className="min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand-gold)] transition-colors">
              <span className="text-[var(--text-secondary)]">{ar ? 'الفرق' : 'Teams'}</span>
            </button>
            <button type="button" onClick={() => onNavigate('streamers')} className="min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand-gold)] transition-colors">
              <span className="text-[var(--text-secondary)]">{ar ? 'صنّاع المحتوى' : 'Creators'}</span>
            </button>
            <button type="button" onClick={() => onNavigate('leaks')} className="min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand-gold)] transition-colors">
              <span className="text-[var(--text-secondary)]">{ar ? 'التسريبات' : 'Leaks'}</span>
            </button>
          </div>
          <button type="button" onClick={() => onNavigate('standings')} className="min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand-gold)] transition-colors" style={{ color: 'var(--text-secondary)' }}>
            <span>{ar ? 'ترتيب الدوريات' : 'League standings'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </section>

        {/* Dedicated matches place: one broadcast panel per game, never mixed. */}
        <section aria-labelledby="home-matches-title">
          <div className="section-head">
            <div className="section-head__text">
              <h2 id="home-matches-title" className="section-head__title">{ar ? 'المباريات' : 'Matches'}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('matches')}
              className="arrow-link cursor-pointer"
            >
              <span>{ar ? 'كل المباريات' : 'All matches'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
            {homeMatchesByGame.map(({ game, matches }) => {
              const gameLabel = ar
                ? game === 'valorant' ? 'فالورانت' : game === 'wild-rift' ? 'وايلد ريفت' : 'LoL PC'
                : game === 'valorant' ? 'VALORANT' : game === 'wild-rift' ? 'Wild Rift' : 'LoL PC';
              const gameAccent = getGameColors(game, theme).accent;
              // Short clean date: "14 نوفمبر 2026", never raw ISO/time clutter.
              const matchDate = (m: EsportsMatchEntry) => {
                const iso = m.startsAt ? Date.parse(m.startsAt) : NaN;
                const raw = String(m.timeLabel || '').match(/(20\d{2})-(\d{2})-(\d{2})/);
                const when = !Number.isNaN(iso) ? new Date(iso) : raw ? new Date(`${raw[1]}-${raw[2]}-${raw[3]}T12:00:00`) : null;
                if (when && !Number.isNaN(when.getTime())) {
                  const date = new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Cairo',
                  }).format(when);
                  if (m.status === 'upcoming' && !Number.isNaN(iso)) {
                    const time = new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', {
                      hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo',
                    }).format(when);
                    return `${date} · ${time}`;
                  }
                  return date;
                }
                const year = String(m.timeLabel || '').match(/20\d{2}/);
                return year ? year[0] : '';
              };
              return (
                <div
                  key={game}
                  className="flex min-w-0 flex-col overflow-hidden rounded-xl border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', borderTop: `2px solid ${gameAccent}` }}
                >
                  <h3
                    className="flex items-center gap-2 border-b px-4 py-3 text-sm font-extrabold"
                    style={{ borderColor: 'var(--border-subtle)', color: gameAccent }}
                  >
                    <BrandMark brand={game} className={game === 'wild-rift' ? 'h-4 w-6 shrink-0' : 'h-4 w-4 shrink-0'} />
                    <span>{gameLabel}</span>
                  </h3>

                  {!matchesLoaded ? (
                    <div className="flex-1 divide-y divide-[var(--border-subtle)]" aria-busy="true">
                      <span className="sr-only">{ar ? 'جارٍ تحميل المباريات…' : 'Loading matches…'}</span>
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="animate-pulse px-4 py-4">
                          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
                            <div className="h-3.5" style={{ backgroundColor: 'var(--bg-elevated)', borderRadius: 3 }} />
                            <div className="h-6 w-14" style={{ backgroundColor: 'var(--bg-elevated)', borderRadius: 4 }} />
                            <div className="h-3.5" style={{ backgroundColor: 'var(--bg-elevated)', borderRadius: 3 }} />
                          </div>
                          <div className="mt-3 h-3 w-1/2" style={{ backgroundColor: 'var(--bg-elevated)', borderRadius: 3 }} />
                        </div>
                      ))}
                    </div>
                  ) : matches.length ? (
                    <div className="flex-1 divide-y divide-[var(--border-subtle)]">
                      {matches.map((m) => {
                        const score = m.status === 'upcoming' ? null : seriesScore(m);
                        const winner =
                          m.winnerIndex ??
                          (score && Number(score.a) !== Number(score.b)
                            ? Number(score.a) > Number(score.b) ? 1 : 2
                            : undefined);
                        const teamClass = (side: 1 | 2) =>
                          winner === side ? 'font-extrabold' : winner ? 'font-semibold opacity-55' : 'font-bold';
                        const statusLabel =
                          m.status === 'live'
                            ? ar ? 'مباشر' : 'LIVE'
                            : m.status === 'upcoming'
                              ? ar ? 'قادمة' : 'Upcoming'
                              : ar ? 'انتهت' : 'Final';
                        const date = matchDate(m);
                        const event = ar ? m.eventAr || m.event : m.event;
                        const round = ar ? m.roundInfoAr || m.roundInfo : m.roundInfo;
                        return (
                          <div key={m.id} className="px-4 py-3">
                            {([1, 2] as const).map((side) => {
                              const name = side === 1 ? m.team1 : m.team2;
                              const logo = side === 1 ? m.team1Logo : m.team2Logo;
                              const goals = side === 1 ? score?.a : score?.b;
                              const isWinner = winner === side;
                              return (
                                <a
                                  key={side}
                                  href={teamProfileHash(name, m.game)}
                                  className={`flex min-w-0 items-center gap-2.5 py-1 text-[13px] leading-snug transition-colors hover:text-[var(--brand-gold)] ${teamClass(side)}`}
                                  style={isWinner ? { color: 'var(--brand-gold)' } : undefined}
                                  title={name}
                                >
                                  <CrestTile logo={logo} name={name} size={28} />
                                  <span className="min-w-0 flex-1 truncate">{name}</span>
                                  <bdi
                                    dir="ltr"
                                    className="font-num w-7 shrink-0 text-center text-base font-extrabold tabular-nums"
                                    style={{
                                      color: m.status === 'live'
                                        ? 'var(--live)'
                                        : isWinner
                                          ? 'var(--brand-gold)'
                                          : winner
                                            ? 'var(--text-secondary)'
                                            : 'var(--text-primary)',
                                    }}
                                  >
                                    {m.status === 'upcoming' ? '–' : goals ?? '–'}
                                  </bdi>
                                </a>
                              );
                            })}
                            <div className="mt-2 flex items-center justify-between gap-3 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                              <span className="min-w-0 truncate" title={round ? `${event} · ${round}` : event}>
                                {event}
                                {round && <span className="hidden sm:inline"> · {round}</span>}
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                                {m.status === 'live' && (
                                  <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--live)' }} aria-hidden="true" />
                                )}
                                <span
                                  className="font-bold"
                                  style={m.status === 'live' ? { color: 'var(--live)' } : undefined}
                                >
                                  {statusLabel}
                                </span>
                                {date && <span>· {date}</span>}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="flex-1 px-4 py-4 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? 'لا يوجد مباريات حاليا' : 'No matches currently'}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('matches')}
                    className="mt-auto flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 border-t px-4 py-2.5 text-xs font-bold transition-colors hover:text-[var(--brand-gold)]"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                  >
                    <span>{ar ? `كل مباريات ${gameLabel}` : `All ${gameLabel} matches`}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ───────────────────────── Choose your game ───────────────────────── */}
        <section aria-labelledby="home-games-title">
          <div className="section-head">
            <div className="section-head__text">
              <div className="ed-kicker">{ar ? 'الألعاب' : 'Games'}</div>
              <h2 id="home-games-title" className="section-head__title">{ar ? 'اختر لعبتك' : 'Choose your game'}</h2>
              <p className="section-head__sub">
                {ar ? 'أبطال، أدوات، وبطولات لكل لعبة على حدة.' : 'Champions, items and esports for each title.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                id: 'wild-rift' as NavSection,
                brand: 'wild-rift' as const,
                titleAr: 'وايلد ريفت',
                titleEn: 'Wild Rift',
                subAr: 'أبطال، تجهيزات، وأدوات النسخة المحمولة.',
                subEn: 'Champions, builds and items for mobile.',
                img: '/hero/wild-rift-card.webp',
              },
              {
                id: 'lol-pc' as NavSection,
                brand: 'lol-pc' as const,
                titleAr: 'ليج أوف ليجيندز PC',
                titleEn: 'League of Legends',
                subAr: `${totalChampionsCount || '169+'} بطل بالمهارات والقصص والتجهيزات.`,
                subEn: `${totalChampionsCount || '169+'} champions with abilities, lore and builds.`,
                img: '/hero/zaahen-card.webp',
              },
              {
                id: 'valorant' as NavSection,
                brand: 'valorant' as const,
                titleAr: 'فالورانت',
                titleEn: 'VALORANT',
                subAr: `${totalAgentsCount || '30+'} عميل بالقدرات وخطوط القدرات وإعدادات التصويب.`,
                subEn: `${totalAgentsCount || '30+'} agents with abilities, lineups and crosshairs.`,
                img: '/agents/add6443a-41bd-e414-f6ad-e58d267f4e95.webp',
                imgFallback: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png',
              },
            ].map((g) => (
              <article
                key={g.id}
                className="game-card group"
                style={{ ['--game-accent' as string]: getGameColors(g.id === 'valorant' ? 'valorant' : g.id === 'wild-rift' ? 'wild-rift' : 'lol-pc', theme).accent } as React.CSSProperties}
                onClick={() => onNavigate(g.id)}
              >
                <div className="game-card__media">
                  <img
                    src={g.img}
                    onError={(e) => {
                      const fb = (g as { imgFallback?: string }).imgFallback;
                      if (fb && e.currentTarget.src !== fb) e.currentTarget.src = fb;
                    }}
                    alt=""
                    loading="lazy"
                  />
                  <div className="game-card__shade" />
                  <h3 className="game-card__name">
                    <BrandMark brand={g.brand} className={g.brand === 'wild-rift' ? 'w-10 h-8 shrink-0' : 'w-7 h-7 shrink-0'} />
                    <a
                      href={g.id === 'valorant' ? '/valorant/agents' : `/${g.id}/all`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate(g.id);
                      }}
                      className="focus-visible:underline"
                    >
                      {ar ? g.titleAr : g.titleEn}
                    </a>
                  </h3>
                </div>
                <div className="game-card__body">
                  <p className="game-card__desc">{ar ? g.subAr : g.subEn}</p>
                  <div className="game-card__links">
                    {(g.id === 'wild-rift' || g.id === 'lol-pc') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigateRoute(`/items/${g.id}`);
                        }}
                        className="game-card__link cursor-pointer"
                      >
                        {ar ? 'الأدوات' : 'Items'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateRoute(`/esports/tournaments/${g.id}`);
                      }}
                      className="game-card__link cursor-pointer"
                    >
                      {ar ? 'البطولات والفرق' : 'Esports'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateRoute(`/streamers/${g.id}`);
                      }}
                      className="game-card__link cursor-pointer"
                    >
                      {ar ? 'صنّاع المحتوى' : 'Creators'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ───────────────────────── Global tournaments ───────────────────────── */}
        <section aria-labelledby="home-tournaments-title">
          <div className="section-head">
            <div className="section-head__text">
              <div className="ed-kicker">{ar ? 'البطولات' : 'Tournaments'}</div>
              <h2 id="home-tournaments-title" className="section-head__title">
                {ar ? 'البطولات العالمية' : 'Global tournaments'}
              </h2>
              <p className="section-head__sub">
                {ar ? 'جدول البطولات الكبرى في LoL PC وفالورانت ووايلد ريفت.' : 'Major championships across LoL PC, VALORANT and Wild Rift.'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setHomeTourneyTab('upcoming')}
                  className="ed-tab cursor-pointer"
                  aria-pressed={homeTourneyTab === 'upcoming'}
                >
                  {ar ? 'القادمة والجارية' : 'Upcoming'}
                </button>
                <button
                  type="button"
                  onClick={() => setHomeTourneyTab('past')}
                  className="ed-tab cursor-pointer"
                  aria-pressed={homeTourneyTab === 'past'}
                >
                  {ar ? 'السابقة' : 'Past'}
                </button>
              </div>
              <a
                href="/esports/tournaments/lol-pc"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('esports');
                }}
                className="arrow-link"
              >
                <span>{ar ? 'كل البطولات' : 'All tournaments'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {homeDisplayedTournaments.length > 0 ? (
            <div className={`grid grid-cols-1 ${homeDisplayedTournaments.length > 1 ? 'md:grid-cols-2 lg:grid-cols-3' : ''} gap-4`}>
              {homeDisplayedTournaments.map((t) => {
                const gameBadge = ar
                  ? t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'وايلد ريفت' : 'فالورانت'
                  : t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'Wild Rift' : 'VALORANT';
                const gameColor = getGameColors(t.game, theme).accent;
                const statusLabel =
                  t.status === 'ongoing' ? (ar ? 'مباشر الآن' : 'Live now')
                    : t.status === 'upcoming' ? (ar ? 'قادمة' : 'Upcoming')
                      : ar ? 'انتهت' : 'Completed';
                const isInternal = t.url.startsWith('#');
                return (
                  <a
                    key={t.id}
                    href={t.url}
                    target={isInternal ? undefined : '_blank'}
                    rel={isInternal ? undefined : 'noreferrer'}
                    className={`tourney-card group${homeDisplayedTournaments.length === 1 ? ' tourney-card--solo' : ''}`}
                    style={{ ['--game-accent' as string]: gameColor } as React.CSSProperties}
                  >
                    <div className="tourney-card__main">
                      <div className="tourney-card__top">
                        <span className="tourney-card__game">
                          <BrandMark brand={t.game} className={t.game === 'wild-rift' ? 'w-5 h-4 shrink-0' : 'w-4 h-4 shrink-0'} />
                          {gameBadge}
                        </span>
                        <span className="tourney-card__status">
                          <span
                            className={`tourney-card__dot${t.status === 'ongoing' ? ' is-live' : ''}`}
                            style={{ backgroundColor: t.status === 'ongoing' ? 'var(--live)' : t.status === 'upcoming' ? 'var(--brand-gold)' : 'var(--border-strong)' }}
                          />
                          {statusLabel}
                        </span>
                      </div>
                      <h3 className="tourney-card__title">{t.title}</h3>
                      <div className="tourney-card__meta">
                        <bdi dir="ltr" className="font-num">
                          {(t.dates || 'TBA').replace(/—|→/g, '–')}
                        </bdi>
                        {t.prize && <span className="tourney-card__prize font-num">{t.prize}</span>}
                      </div>
                    </div>
                    <span className="tourney-card__cta">
                      {ar ? 'صفحة البطولة' : 'Tournament page'}
                      {isInternal ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                    </span>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="text-xs py-4" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'جارٍ تحميل جدول البطولات...' : 'Loading tournaments schedule...'}
            </div>
          )}
        </section>

        {/* ───────────────────────── Featured teams ───────────────────────── */}
        {teamsList.length > 0 && (
          <section aria-labelledby="home-teams-title">
            <div className="section-head">
              <div className="section-head__text">
                <div className="ed-kicker">{ar ? 'الفرق' : 'Teams'}</div>
                <h2 id="home-teams-title" className="section-head__title">{ar ? 'أبرز الفرق' : 'Featured teams'}</h2>
              </div>
              <a
                href="/esports/teams"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('teams');
                }}
                className="arrow-link"
              >
                <span>{ar ? 'كل الفرق' : 'All teams'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teamsList.map((tm) => {
                const mainGame = tm.games[0];
                const gLabel = mainGame === 'valorant' ? 'VALORANT' : mainGame === 'wild-rift' ? 'Wild Rift' : 'LoL PC';
                const crest = crestUrlForTeam(tm.name) || tm.avatarUrl;
                const gameAccent = getGameColors(mainGame, theme).accent;
                const gameTextColor = mainGame === 'valorant' ? 'var(--game-val-text)' : mainGame === 'wild-rift' ? 'var(--game-wr-text)' : 'var(--game-lol-text)';
                return (
                  <a
                    key={tm.id}
                    href={`/esports/tournaments/${mainGame}/profile/${encodeURIComponent(tm.id)}`}
                    className="team-tile group"
                    style={{ ['--game-accent' as string]: gameAccent } as React.CSSProperties}
                  >
                    <CrestTile logo={crest} name={tm.name} size={36} />
                    <span className="flex flex-col min-w-0 flex-1">
                      <span className="font-bold text-sm break-words leading-tight">{tm.name}</span>
                      <span className="text-[11px] font-bold mt-0.5" style={{ color: gameTextColor }}>
                        {gLabel}
                      </span>
                    </span>
                    <ArrowUpRight className="team-tile__arrow w-4 h-4 shrink-0" />
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* ───────────────────────── Items & creators ───────────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('items')}
            className="feature-panel text-start cursor-pointer flex flex-col justify-between gap-5 group"
          >
            <div>
              <div className="ed-kicker">
                <Package className="w-4 h-4" />
                <span>{ar ? 'الأدوات' : 'Items'}</span>
              </div>
              <h3 className="mt-2.5">
                {ar ? 'كل الأدوات الأساسية والمكتملة والأحذية' : 'All basic, completed and boot items'}
              </h3>
              <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--text-secondary)' }}>
                {ar
                  ? 'أدوات وايلد ريفت وLoL PC بصفحات مستقلة تعرض الخصائص والمكوّنات وشجرة الترقية.'
                  : 'Wild Rift and LoL PC items with dedicated pages showing stats, components and upgrade paths.'}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {['3031', '3078', '3089', '3026', '3153', '3071'].map((id) => (
                <img
                  key={id}
                  src={getItemIcon(id, liveVersion)!}
                  alt=""
                  loading="lazy"
                  className="w-9 h-9"
                  style={{ borderRadius: 4 }}
                />
              ))}
              <span className="ms-2 inline-flex items-center gap-1 text-xs font-bold group-hover:text-[var(--brand-gold)] transition-colors">
                {ar ? 'تصفّح الموسوعة' : 'Browse the codex'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('streamers')}
            className="feature-panel text-start cursor-pointer flex flex-col justify-between gap-5 group"
          >
            <div>
              <div className="ed-kicker">
                <Video className="w-4 h-4" />
                <span>{ar ? 'صنّاع المحتوى' : 'Creators'}</span>
              </div>
              <h3 className="mt-2.5">
                {ar ? 'أبرز صنّاع المحتوى وقنواتهم الرسمية' : 'Top creators and their official channels'}
              </h3>
              <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--text-secondary)' }}>
                {ar
                  ? 'دليل صنّاع محتوى LoL PC ووايلد ريفت وفالورانت، مع المفضلة والترتيب والتصفية حسب اللعبة.'
                  : 'A directory of LoL PC, Wild Rift and VALORANT creators with favorites, sorting and game filters.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center -space-x-2 rtl:space-x-reverse">
                {featuredStreamers.map((c) =>
                  c.avatarUrl ? (
                    <img
                      key={c.id}
                      src={c.avatarUrl}
                      alt={c.name}
                      loading="lazy"
                      className="w-9 h-9 rounded-full object-cover"
                      style={{ outline: '2px solid var(--bg-base)' }}
                    />
                  ) : null
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold group-hover:text-[var(--brand-gold)] transition-colors">
                {ar ? 'دليل الصنّاع' : 'Creator directory'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </section>

        {/* ───────────────────────── Patches & leaks ───────────────────────── */}
        <section aria-labelledby="home-updates-title">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <div className="flex items-center gap-5">
              <h2 id="home-updates-title" className="sr-only">{ar ? 'آخر التحديثات والتسريبات' : 'Latest patches and leaks'}</h2>
              {([
                { id: 'patches' as const, ar: 'آخر التحديثات', en: 'Patch notes' },
                { id: 'leaks' as const, ar: 'التسريبات القادمة', en: 'Upcoming leaks' },
              ]).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setHomeNewsTab(t.id)}
                  className="ed-tab cursor-pointer"
                  aria-pressed={homeNewsTab === t.id}
                >
                  {ar ? t.ar : t.en}
                </button>
              ))}
            </div>
            <a
              href={homeNewsTab === 'patches' ? '/wild-rift/all' : '/leaks'}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(homeNewsTab === 'patches' ? 'wild-rift' : 'leaks');
              }}
              className="arrow-link"
            >
              <span>{ar ? 'عرض الكل' : 'View all'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {homeNewsTab === 'patches' ? (
            <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {PATCH_TIMELINE.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate('wild-rift')}
                  className="list-row cursor-pointer"
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span className="font-num text-[11px] font-bold shrink-0" style={{ color: 'var(--brand-gold)' }}>{patchLabel(p.patch)}</span>
                    <span className="text-[13px] sm:text-sm font-medium leading-snug break-words text-start">{ar ? p.headlineAr : p.headlineEn}</span>
                  </span>
                  <span className="font-num text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>{patchDateLabel(p.date, lang)}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {LEAKS_DATA.slice(0, 3).map((lk) => (
                <button
                  key={lk.id}
                  type="button"
                  onClick={() => onNavigate('leaks')}
                  className="list-row cursor-pointer"
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span
                      className="text-[11px] font-bold shrink-0"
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
                    <span className="text-[13px] sm:text-sm font-medium leading-snug break-words text-start">{ar ? lk.titleAr : lk.titleEn}</span>
                  </span>
                  <span className="text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>{ar ? lk.etaAr : lk.etaEn}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Match detail dialog */}
      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg border p-5 sm:p-6 space-y-5"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-lg)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    color: selectedMatch.game === 'valorant' ? getGameColors('valorant', theme).accent : getGameColors('lol-pc', theme).accent,
                    borderRadius: 3,
                  }}
                >
                  {selectedMatch.game === 'valorant' ? 'VALORANT' : selectedMatch.game === 'wild-rift' ? 'Wild Rift' : 'LoL Esports'}
                </span>
                <span
                  className="px-2 py-0.5 text-[11px] font-bold"
                  style={{
                    borderRadius: 3,
                    backgroundColor: selectedMatch.status === 'live' ? 'var(--live)' : 'var(--bg-elevated)',
                    color: selectedMatch.status === 'live' ? 'var(--on-live)' : 'var(--text-secondary)',
                  }}
                >
                  {selectedMatch.timeLabel}
                </span>
              </div>
              <button type="button" onClick={() => setSelectedMatch(null)} aria-label={ar ? 'إغلاق' : 'Close'} className="site-icon-btn">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center space-y-1">
              <div className="text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>{ar ? selectedMatch.eventAr || selectedMatch.event : selectedMatch.event}</div>
              {(selectedMatch.roundInfo || selectedMatch.roundInfoAr) && (
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? selectedMatch.roundInfoAr || selectedMatch.roundInfo : selectedMatch.roundInfo}
                </div>
              )}
              {selectedMatch.mapInfo && (
                <div className="text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>{selectedMatch.mapInfo}</div>
              )}
            </div>

            <div
              className="p-5 flex items-center justify-between gap-4"
              style={{ backgroundColor: 'var(--bg-elevated)', borderRadius: 'var(--r-md)' }}
            >
              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                <a
                  href={teamProfileHash(selectedMatch.team1, selectedMatch.game)}
                  className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                >
                  <CrestTile logo={selectedMatch.team1Logo} name={selectedMatch.team1} size={48} />
                  <span className="font-bold text-sm break-words leading-tight w-full">{selectedMatch.team1}</span>
                </a>
              </div>

              <div className="text-center shrink-0 px-2">
                {selectedMatch.score1 !== undefined && selectedMatch.score2 !== undefined ? (
                  <div className="font-num font-bold text-2xl sm:text-3xl" dir="ltr">
                    {selectedMatch.score1} – {selectedMatch.score2}
                  </div>
                ) : (
                  <div className="font-display font-bold text-lg" style={{ color: 'var(--brand-gold)' }}>{ar ? 'ضد' : 'VS'}</div>
                )}
              </div>

              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                <a
                  href={teamProfileHash(selectedMatch.team2, selectedMatch.game)}
                  className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                >
                  <CrestTile logo={selectedMatch.team2Logo} name={selectedMatch.team2} size={48} />
                  <span className="font-bold text-sm break-words leading-tight w-full">{selectedMatch.team2}</span>
                </a>
              </div>
            </div>

            <a
              href={selectedMatch.url}
              target="_blank"
              rel="noreferrer"
              className="btn-volt w-full"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{ar ? 'صفحة المباراة الرسمية' : 'Official match page'}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

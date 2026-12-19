import React, { useMemo } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ExternalLink,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { navigateRoute } from '../utils/navigation';
import { BrandMark } from './GameBrandIcon';
import { patchDateLabel, patchLabel } from '../utils/i18n';
import { getChampIcon, getItemIcon } from '../data/cdn';
import { crestUrlForTeam } from '../data/teamCrests';
import { seriesScore } from '../utils/matchState';
import { LEAKS_DATA } from '../data/leaksData';
import { PATCH_TIMELINE } from '../data/patchHistoryData';
import { MOBA_BUILDS } from '../data/buildsData';
import { WR_CHAMPION_STATS } from '../data/championStatsData';
import { LOL_CHAMPION_DATA, WR_CHAMPION_DATA } from '../data/championLiveData';
import { getGameColors, type GameKey } from '../utils/gameColors';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTournamentFeedItem,
  fetchEsportsMatchCenter,
  fetchLiveTournamentsFeed,
} from '../services/riotApi';
import type { CreatorProfile, Lang, MobaBuild, NavSection } from '../types';
import type { SearchSuggestion } from './GlobalSearchView';

/* ------------------------------------------------------------------ helpers */

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]';
const MONO: React.CSSProperties = { fontFamily: 'var(--font-data)' };

/** Internal SPA navigation that still honours middle-click / cmd-click. */
function spaClick(href: string) {
  return (e: React.MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigateRoute(href);
  };
}

const AR_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2027-01-15" -> "15 يناير 2027" / "15 Jan 2027". Western digits, always. */
function formatIsoDate(iso: string, lang: Lang): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return iso || '';
  const day = Number(m[3]);
  const month = Number(m[2]) - 1;
  if (month < 0 || month > 11) return iso;
  return lang === 'en' ? `${day} ${EN_MONTHS[month]} ${m[1]}` : `${day} ${AR_MONTHS[month]} ${m[1]}`;
}

/** "20261209" (WR stats capture date) -> ISO, for formatIsoDate. */
function compactToIso(compact?: string): string {
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(compact || '');
  return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
}

/** First ISO date inside a feed label like "2027-01-15 → 2027-03-14". */
function firstIsoDate(label?: string): string {
  const m = /(\d{4}-\d{2}-\d{2})/.exec(label || '');
  return m ? m[1] : '';
}

function formatDateRange(label: string, lang: Lang): string {
  const dates = (label || '').match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (dates.length >= 2) return `${formatIsoDate(dates[0] ?? '', lang)} – ${formatIsoDate(dates[1] ?? '', lang)}`;
  if (dates.length === 1) return formatIsoDate(dates[0] ?? '', lang);
  return (label || '').replace(/—|→/g, '–');
}

/** Match time labels arrive as "Sat, Dec 20, 7:00 PM" (Cairo). Split so the
 *  date and the time never wrap into four short lines in a narrow column. */
function splitTimeLabel(label: string): { date: string; time: string } {
  const parts = String(label || '').split(', ');
  if (parts.length < 2) return { date: String(label || ''), time: '' };
  return { date: parts.slice(0, -1).join(', '), time: parts[parts.length - 1] ?? '' };
}

/** "JarvanIV" -> "Jarvan IV", "KogMaw" -> "Kog'Maw"-style camel keys read as names. */
const CHAMPION_NAME_FIXES: Record<string, string> = {
  KogMaw: "Kog'Maw",
  RekSai: "Rek'Sai",
  Belveth: "Bel'Veth",
  Kaisa: "Kai'Sa",
  Khazix: "Kha'Zix",
  Chogath: "Cho'Gath",
  Velkoz: "Vel'Koz",
  KSante: "K'Sante",
};
function prettyChampionName(key: string): string {
  if (CHAMPION_NAME_FIXES[key]) return CHAMPION_NAME_FIXES[key];
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\bI V\b/g, 'IV')
    .replace(/\bI I I\b/g, 'III');
}

const LANE_AR: Record<string, string> = {
  top: 'توب',
  jungle: 'جانجل',
  mid: 'ميد',
  adc: 'ADC',
  support: 'سابورت',
  'Baron (Top)': 'توب',
  Jungle: 'جانجل',
  Mid: 'ميد',
  'Dragon (ADC)': 'ADC',
  Support: 'سابورت',
};
const LANE_EN: Record<string, string> = {
  top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support',
  'Baron (Top)': 'Top', 'Dragon (ADC)': 'ADC',
};
const laneLabel = (lane: string, lang: Lang): string =>
  lang === 'en' ? LANE_EN[lane] || lane : LANE_AR[lane] || lane;

/** Match start in Cairo time, Arabic month names, Western digits. Falls back
 *  to the feed's own label when no ISO start time was provided. */
function formatMatchTime(m: EsportsMatchEntry, lang: Lang): string {
  if (m.startsAt) {
    const d = new Date(m.startsAt);
    if (!Number.isNaN(d.getTime())) {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', day: 'numeric', month: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit', hour12: true,
      }).formatToParts(d);
      const get = (t: string) => parts.find((x) => x.type === t)?.value || '';
      const date = formatIsoDate(
        `${get('year')}-${get('month').padStart(2, '0')}-${get('day').padStart(2, '0')}`,
        lang
      );
      const meridiem = lang === 'en' ? get('dayPeriod') : get('dayPeriod') === 'AM' ? 'صباحاً' : 'مساءً';
      return `${date} · ${get('hour')}:${get('minute')} ${meridiem}`;
    }
  }
  const { date, time } = splitTimeLabel(m.timeLabel);
  return [date, time].filter(Boolean).join(' · ');
}

const GAME_AR: Record<GameKey, string> = {
  'lol-pc': 'لول بي سي',
  'wild-rift': 'وايلد ريفت',
  valorant: 'فالورانت',
};
const GAME_EN: Record<GameKey, string> = {
  'lol-pc': 'LoL PC',
  'wild-rift': 'Wild Rift',
  valorant: 'VALORANT',
};
const gameLabel = (game: GameKey, lang: Lang): string => (lang === 'en' ? GAME_EN[game] : GAME_AR[game]);

/** A team's page lives at /esports/teams/<game>/profile/<slug>. The display
 *  name rides along in the query so a team outside the curated list still
 *  opens with its real name instead of a de-slugged approximation. */
const teamProfileHash = (name: string, game: GameKey): string => {
  const clean = (name || '').trim();
  if (!clean) return '/esports/teams';
  return `/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

/* ------------------------------------------------------------- small pieces */

/** Team crests sit on one flat light tile so dark and light logos both read.
 *  No shadow, no glow — a hairline border does the separating. */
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
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border"
      style={{
        width: size,
        height: size,
        padding: Math.max(3, Math.round(size * 0.1)),
        backgroundColor: '#e7e7ea',
        borderColor: 'var(--border-subtle)',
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
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="leading-none font-bold" style={{ color: '#3f3f46', fontSize: Math.round(size * 0.32) }}>
          {initials}
        </span>
      )}
    </span>
  );
};

/** Champion square icon with an initials fallback — a broken CDN image must
 *  never leave a hole in the row. */
const ChampIcon: React.FC<{ championKey: string; name: string; size?: number }> = ({ championKey, name, size = 36 }) => {
  const [failed, setFailed] = React.useState(false);
  if (failed) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center justify-center rounded-md border text-xs font-bold"
        style={{
          width: size,
          height: size,
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      loading="lazy"
      decoding="async"
      width={size}
      height={size}
      src={getChampIcon(championKey)}
      alt=""
      className="shrink-0 rounded-md border object-cover"
      style={{ width: size, height: size, borderColor: 'var(--border-subtle)' }}
      onError={() => setFailed(true)}
    />
  );
};

/** Percent value that never reorders inside RTL text: "55.7%" stays "55.7%". */
const Pct: React.FC<{ value: string; className?: string }> = ({ value, className }) => (
  <bdi dir="ltr" className={`tabular-nums ${className || ''}`} style={MONO}>
    {value}
  </bdi>
);

const SectionHead: React.FC<{
  title: string;
  sub?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}> = ({ title, sub, actionLabel, onAction, actionHref }) => (
  <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
    <div className="min-w-0">
      <div aria-hidden="true" className="mb-2 h-[2px] w-7" style={{ backgroundColor: 'var(--brand-gold)' }} />
      <h2 className="hg-section-title font-display text-lg font-extrabold sm:text-xl" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h2>
      {sub && (
        <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {sub}
        </p>
      )}
    </div>
    {actionLabel && (actionHref || onAction) && (
      <a
        href={actionHref || '#'}
        onClick={(e) => {
          e.preventDefault();
          if (onAction) onAction();
          else if (actionHref) navigateRoute(actionHref);
        }}
        className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] font-bold transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
        style={{ color: 'var(--text-secondary)' }}
      >
        {actionLabel}
        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:-scale-x-100" />
      </a>
    )}
  </div>
);

/* ------------------------------------------------------------------- props */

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
  const [tournamentsLoaded, setTournamentsLoaded] = React.useState(false);
  const [matchCenter, setMatchCenter] = React.useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });
  const [matchesLoaded, setMatchesLoaded] = React.useState(false);
  const [selectedMatch, setSelectedMatch] = React.useState<EsportsMatchEntry | null>(null);
  const [homeNewsTab, setHomeNewsTab] = React.useState<'patches' | 'leaks'>('patches');
  const [settledQuery, setSettledQuery] = React.useState('');

  React.useEffect(() => {
    let mounted = true;
    fetchLiveTournamentsFeed()
      .then((items) => {
        if (mounted) {
          setLiveTournaments(items);
          setTournamentsLoaded(true);
        }
      })
      .catch(() => {
        if (mounted) setTournamentsLoaded(true);
      });
    fetchEsportsMatchCenter()
      .then((data) => {
        if (mounted) {
          setMatchCenter(data);
          setMatchesLoaded(true);
        }
      })
      .catch(() => {
        if (mounted) setMatchesLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  /* Escape closes the match dialog; the page behind it must not scroll. */
  React.useEffect(() => {
    if (!selectedMatch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMatch(null);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedMatch]);

  const q = searchQuery.trim();
  /* Suggestions are computed by the parent a tick after typing; only claim
     "no results" once that has had time to settle. */
  React.useEffect(() => {
    if (!q) return;
    const t = window.setTimeout(() => setSettledQuery(q), 450);
    return () => window.clearTimeout(t);
  }, [q]);
  const showNoResults = Boolean(q) && settledQuery === q && searchSuggestions.length === 0;

  /* ---------------------------------------------------------- real numbers
     Every figure below is derived from the data files at render time.
     Nothing is hardcoded, so a data refresh updates the homepage by itself. */

  const lolBuilds = useMemo(
    () =>
      MOBA_BUILDS.filter((b) => b.game === 'lol-pc')
        .slice()
        .sort((a, b) => parseFloat(b.winRate) - parseFloat(a.winRate)),
    []
  );
  const wrBuilds = useMemo(
    () =>
      MOBA_BUILDS.filter((b) => b.game === 'wild-rift')
        .slice()
        .sort((a, b) => parseFloat(b.winRate) - parseFloat(a.winRate)),
    []
  );
  const topLolBuild: MobaBuild | undefined = lolBuilds[0];

  const wrTopWinRates = useMemo(
    () =>
      Object.entries(WR_CHAMPION_STATS)
        .map(([key, stat]) => ({ key, ...stat }))
        .sort((a, b) => b.winRate - a.winRate)
        .slice(0, 5),
    []
  );
  const topWrChampion = wrTopWinRates[0];

  const lolChampionCount = totalChampionsCount > 0 ? totalChampionsCount : Object.keys(LOL_CHAMPION_DATA).length;
  const wrChampionCount = Object.keys(WR_CHAMPION_DATA).length;

  const upcomingTournaments = useMemo(
    () =>
      liveTournaments
        .filter((t) => t.status === 'ongoing' || t.status === 'upcoming')
        .slice()
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'ongoing' ? -1 : 1;
          return firstIsoDate(a.dates).localeCompare(firstIsoDate(b.dates));
        }),
    [liveTournaments]
  );
  const completedTournaments = useMemo(
    () =>
      liveTournaments
        .filter((t) => t.status === 'completed')
        .slice()
        .sort((a, b) => firstIsoDate(b.dates).localeCompare(firstIsoDate(a.dates))),
    [liveTournaments]
  );
  const nextTournament = upcomingTournaments[0];
  const shownTournaments = (upcomingTournaments.length > 0 ? upcomingTournaments : completedTournaments).slice(0, 4);
  const tournamentsArePast = upcomingTournaments.length === 0 && completedTournaments.length > 0;

  const latestResult = matchCenter.results[0];

  /* Spotlight: live first, then today's results, then today's fixtures, then
     the nearest upcoming, then the most recent results. If the feed has
     nothing at all the whole block simply does not render. */
  const { spotlight, spotlightMode } = useMemo(() => {
    if (matchCenter.live.length > 0) return { spotlight: matchCenter.live.slice(0, 4), spotlightMode: 'live' as const };
    const todayResults = matchCenter.results.filter((m) => m.isToday).slice(0, 4);
    if (todayResults.length > 0) return { spotlight: todayResults, spotlightMode: 'results' as const };
    const todayUpcoming = matchCenter.upcoming.filter((m) => m.isToday).slice(0, 4);
    if (todayUpcoming.length > 0) return { spotlight: todayUpcoming, spotlightMode: 'upcoming' as const };
    if (matchCenter.upcoming.length > 0) return { spotlight: matchCenter.upcoming.slice(0, 4), spotlightMode: 'upcoming' as const };
    return { spotlight: matchCenter.results.slice(0, 4), spotlightMode: 'results' as const };
  }, [matchCenter]);

  const streamersList = useMemo(() => creators.filter((c) => c.kind !== 'team'), [creators]);
  const featuredStreamers = useMemo(() => streamersList.filter((c) => c.featured && c.avatarUrl).slice(0, 7), [streamersList]);
  const teamsList = useMemo(() => {
    const allTeams = creators.filter((c) => c.kind === 'team');
    const priorityIds = ['creator-nigma', 'creator-kr-t1', 'creator-falcons', 'creator-geekay', 'creator-losratones', 'creator-anubis'];
    const prioritized = priorityIds
      .map((id) => allTeams.find((t) => t.id === id))
      .filter((t): t is CreatorProfile => Boolean(t));
    const rest = allTeams.filter((t) => !priorityIds.includes(t.id));
    return [...prioritized, ...rest].slice(0, 6);
  }, [creators]);

  /* ------------------------------------------------------------- hero stats */

  interface HeroStat {
    id: string;
    label: string;
    value: React.ReactNode;
    detail: string;
    href?: string;
    onClick?: () => void;
  }
  const heroStats: HeroStat[] = [];
  if (topWrChampion) {
    heroStats.push({
      id: 'wr-top',
      label: ar ? 'أعلى نسبة فوز في وايلد ريفت' : 'Highest Wild Rift win rate',
      value: <Pct value={`${topWrChampion.winRate.toFixed(1)}%`} />,
      detail: `${prettyChampionName(topWrChampion.key)} · ${laneLabel(topWrChampion.lane, lang)} · ${formatIsoDate(compactToIso(topWrChampion.date), lang)}`,
      href: `/wild-rift/all/${topWrChampion.key}`,
    });
  }
  if (topLolBuild) {
    heroStats.push({
      id: 'lol-build',
      label: ar ? 'أعلى بيلد مميز في لول بي سي' : 'Top featured LoL PC build',
      value: <Pct value={topLolBuild.winRate} />,
      detail: `${topLolBuild.champion} · ${laneLabel(topLolBuild.lane, lang)} · ${ar ? 'نسبة فوز البيلد' : 'build win rate'}`,
      href: `/lol-pc/all/${topLolBuild.championKey}`,
    });
  }
  if (nextTournament) {
    const start = firstIsoDate(nextTournament.dates);
    heroStats.push({
      id: 'next-tournament',
      label:
        nextTournament.status === 'ongoing'
          ? ar
            ? 'بطولة شغالة دلوقتي'
            : 'Tournament live now'
          : ar
            ? 'البطولة الجاية'
            : 'Next tournament',
      value: <span className="tabular-nums whitespace-nowrap" style={{ fontFamily: 'var(--font-display)' }}>{start ? formatIsoDate(start, lang) : formatDateRange(nextTournament.dates, lang)}</span>,
      detail: nextTournament.title,
      href: nextTournament.url.startsWith('/') ? nextTournament.url : undefined,
      onClick: nextTournament.url.startsWith('/') ? undefined : () => window.open(nextTournament.url, '_blank', 'noopener,noreferrer'),
    });
  }
  const latestScore = latestResult ? seriesScore(latestResult) : null;
  if (latestResult && latestScore) {
    const score = latestScore;
    heroStats.push({
      id: 'latest-result',
      label: ar ? 'آخر نتيجة' : 'Latest result',
      value: (
        <bdi dir="ltr" className="tabular-nums" style={MONO}>
          {`${score.a} – ${score.b}`}
        </bdi>
      ),
      detail: `${latestResult.team1} ${ar ? 'ضد' : 'vs'} ${latestResult.team2}`,
      onClick: () => onNavigate('matches'),
    });
  }

  const suggestionCategoryAr: Record<SearchSuggestion['category'], string> = {
    champion: 'بطل',
    agent: 'عميل',
    item: 'أداة',
    player: 'لاعب',
    page: 'صفحة',
    creator: 'صانع محتوى',
    team: 'فريق',
    tournament: 'بطولة',
  };

  /* ---------------------------------------------------------------- render */

  return (
    <div className="pb-12">
      {/* ------------------------------------------------ first screen */}
      <section className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="page-wrap pt-8 pb-7 sm:pt-12 sm:pb-9">
          <p className="text-[11px] font-bold tracking-[0.18em] uppercase" style={{ color: 'var(--brand-gold)' }}>
            <bdi dir="ltr">HORUS GG</bdi>
            <span aria-hidden="true" className="mx-2 opacity-50">·</span>
            <span className="tracking-normal normal-case" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'ليج أوف ليجيندز، وايلد ريفت، فالورانت' : 'League of Legends, Wild Rift, VALORANT'}
            </span>
          </p>
          <h1
            className="font-display mt-3 max-w-2xl text-[28px] leading-[1.25] font-extrabold text-balance sm:text-4xl sm:leading-[1.2]"
            style={{ color: 'var(--text-primary)' }}
          >
            {ar ? 'قبل ما تدخل الجيم، اعرف مين بيكسب' : 'Know who is winning before you queue up'}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed sm:text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            {ar
              ? 'نسب فوز وبيلدات وأدوات وبطولات للول بي سي ووايلد ريفت وفالورانت، بالعربي وبأرقام تقدر تبني عليها.'
              : 'Win rates, builds, items and tournaments for LoL PC, Wild Rift and VALORANT — in Arabic, with numbers you can build on.'}
          </p>

          {onSearchChange && (
            <form
              className="mt-6 max-w-xl"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (q && onSubmitSearch) onSubmitSearch(q);
              }}
            >
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 start-3.5"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    type="text"
                    inputMode="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    aria-label={ar ? 'دوّر على بطل أو أداة أو فريق أو بطولة' : 'Search for a champion, item, team or tournament'}
                    placeholder={ar ? 'دوّر على بطل، أداة، فريق، أو بطولة…' : 'Search a champion, item, team or tournament…'}
                    className={`min-h-[48px] w-full rounded-md border ps-10 pe-11 text-sm transition-colors outline-none placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-gold)] ${FOCUS}`}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {q && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label={ar ? 'امسح البحث' : 'Clear search'}
                      className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md transition-colors hover:text-[var(--text-primary)] end-1 ${FOCUS}`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <X aria-hidden="true" className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {onSubmitSearch && (
                  <button
                    type="submit"
                    disabled={!q}
                    className={`hg-btn-primary min-h-[48px] shrink-0 rounded-md px-5 text-sm font-extrabold transition-opacity disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`}
                    style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand, #0a0a0b)' }}
                  >
                    {ar ? 'دوّر' : 'Search'}
                  </button>
                )}
              </div>

              {q && searchSuggestions.length > 0 && (
                <ul
                  className="hg-card mt-2 divide-y overflow-hidden rounded-md border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  aria-label={ar ? 'نتائج سريعة' : 'Quick results'}
                >
                  {searchSuggestions.slice(0, 6).map((s) => (
                    <li key={s.id} style={{ borderColor: 'var(--border-subtle)' }}>
                      <a
                        href={s.href}
                        onClick={s.href.startsWith('/') ? spaClick(s.href) : undefined}
                        className={`flex min-h-[48px] items-center gap-3 px-3.5 py-2 transition-colors hover:bg-white/[0.03] ${FOCUS}`}
                      >
                        {s.image ? (
                          <img
                            loading="lazy"
                            decoding="async"
                            src={s.image}
                            alt=""
                            className="h-8 w-8 shrink-0 rounded-md border object-cover"
                            style={{ borderColor: 'var(--border-subtle)' }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
                            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                          >
                            <Search className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                            {s.title}
                          </span>
                          {s.subtitle && (
                            <span className="block truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {s.subtitle}
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-bold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                          {ar ? suggestionCategoryAr[s.category] : s.category[0].toUpperCase() + s.category.slice(1)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {showNoResults && (
                <p className="mt-2.5 text-[13px]" style={{ color: 'var(--text-secondary)' }} role="status">
                  {ar
                    ? `مفيش نتائج مطابقة لـ«${q}». جرّب اسم بطل أو فريق تاني، أو اضغط «دوّر» للبحث الكامل.`
                    : `No matches for “${q}”. Try another champion or team name, or press Search for the full results.`}
                </p>
              )}
            </form>
          )}

          {heroStats.length > 0 && (
            <div
              className="mt-8 grid grid-cols-2 border-t lg:grid-cols-4"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label={ar ? 'أهم الأرقام دلوقتي' : 'Key numbers right now'}
            >
              {heroStats.map((stat, i) => {
                const inner = (
                  <>
                    <p className="text-[11px] font-bold tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                      {stat.label}
                    </p>
                    <p
                      className="font-display mt-1.5 text-[22px] leading-none font-extrabold break-words sm:text-[26px]"
                      style={{ color: 'var(--brand-gold)' }}
                    >
                      {stat.value}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed break-words" style={{ color: 'var(--text-secondary)' }}>
                      {stat.detail}
                    </p>
                  </>
                );
                const cellClass = `block min-h-[44px] py-4 pe-4 transition-colors hover:bg-white/[0.02] ${
                  i === 0 ? 'ps-0' : i === 2 ? 'ps-0 lg:border-s lg:ps-4' : 'border-s ps-4'
                } ${FOCUS}`;
                return (
                  <div key={stat.id} className={i >= 2 ? 'border-t lg:border-t-0' : ''} style={{ borderColor: 'var(--border-subtle)' }}>
                    {stat.href ? (
                      <a href={stat.href} onClick={spaClick(stat.href)} className={cellClass} style={{ borderColor: 'var(--border-subtle)' }}>
                        {inner}
                      </a>
                    ) : (
                      <button type="button" onClick={stat.onClick} className={`${cellClass} w-full cursor-pointer text-start`} style={{ borderColor: 'var(--border-subtle)' }}>
                        {inner}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="page-wrap space-y-10 pt-8 sm:space-y-12 sm:pt-10">
        {/* --------------------------------------- win rates & featured builds */}
        <section aria-label={ar ? 'أعلى نسب الفوز والبيلدات المميزة' : 'Top win rates and featured builds'}>
          <SectionHead
            title={ar ? 'أعلى نسب الفوز والبيلدات المميزة' : 'Top win rates & featured builds'}
            sub={
              ar
                ? 'مرتبة بنسبة الفوز. اضغط على أي بطل عشان تشوف بيلده الكامل والرونز والكونترز.'
                : 'Ranked by win rate. Open any champion for the full build, runes and counters.'
            }
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Wild Rift live win rates */}
            <div className="hg-card rounded-md border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3 className="flex items-center gap-2 text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: getGameColors('wild-rift', theme).accent }} />
                  {ar ? 'وايلد ريفت — أعلى نسبة فوز' : 'Wild Rift — top win rates'}
                </h3>
                <span className="text-[11px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                  {topWrChampion ? formatIsoDate(compactToIso(topWrChampion.date), lang) : ''}
                </span>
              </div>
              <ol className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {wrTopWinRates.map((row, idx) => (
                  <li key={row.key} style={{ borderColor: 'var(--border-subtle)' }}>
                    <a
                      href={`/wild-rift/all/${row.key}`}
                      onClick={spaClick(`/wild-rift/all/${row.key}`)}
                      className={`flex min-h-[52px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/[0.03] ${FOCUS}`}
                    >
                      <span className="w-4 shrink-0 text-center text-xs font-bold tabular-nums" style={{ ...MONO, color: 'var(--text-secondary)' }}>
                        {idx + 1}
                      </span>
                      <ChampIcon championKey={row.key} name={prettyChampionName(row.key)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          <bdi dir="ltr">{prettyChampionName(row.key)}</bdi>
                        </span>
                        <span className="block text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {laneLabel(row.lane, lang)}
                          <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                          {ar ? 'اختيار' : 'Pick'} <Pct value={`${row.pickRate.toFixed(1)}%`} />
                          <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                          {ar ? 'حظر' : 'Ban'} <Pct value={`${row.banRate.toFixed(1)}%`} />
                        </span>
                      </span>
                      <Pct value={`${row.winRate.toFixed(1)}%`} className="shrink-0 text-[15px] font-bold text-[var(--brand-gold)]" />
                    </a>
                  </li>
                ))}
              </ol>
            </div>

            {/* Featured builds, both MOBAs */}
            {([
              { game: 'lol-pc' as const, builds: lolBuilds, titleAr: 'لول بي سي — بيلدات مميزة', titleEn: 'LoL PC — featured builds' },
              { game: 'wild-rift' as const, builds: wrBuilds, titleAr: 'وايلد ريفت — بيلدات مميزة', titleEn: 'Wild Rift — featured builds' },
            ]).map((panel) => (
              <div
                key={panel.game}
                className={`hg-card rounded-md border ${panel.game === 'wild-rift' ? 'md:col-span-2 lg:col-span-1' : ''}`}
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h3 className="flex items-center gap-2 text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: getGameColors(panel.game, theme).accent }} />
                    {ar ? panel.titleAr : panel.titleEn}
                  </h3>
                  <span className="text-[11px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? 'نسبة فوز البيلد' : 'Build win rate'}
                  </span>
                </div>
                <ol className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {panel.builds.map((build, idx) => (
                    <li key={build.id} style={{ borderColor: 'var(--border-subtle)' }}>
                      <a
                        href={`/${panel.game}/all/${build.championKey}`}
                        onClick={spaClick(`/${panel.game}/all/${build.championKey}`)}
                        className={`flex min-h-[52px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/[0.03] ${FOCUS}`}
                      >
                        <span className="w-4 shrink-0 text-center text-xs font-bold tabular-nums" style={{ ...MONO, color: 'var(--text-secondary)' }}>
                          {idx + 1}
                        </span>
                        <ChampIcon championKey={build.championKey} name={build.champion} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                              <bdi dir="ltr">{build.champion}</bdi>
                            </span>
                            <span
                              className="shrink-0 rounded-md border px-1.5 py-px text-[10px] font-extrabold tabular-nums"
                              style={{ ...MONO, borderColor: 'var(--border-subtle)', color: 'var(--brand-gold)' }}
                            >
                              {build.tier}
                            </span>
                          </span>
                          <span className="block text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {laneLabel(build.lane, lang)}
                            <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                            {ar ? 'اختيار' : 'Pick'} <Pct value={build.pickRate} />
                          </span>
                        </span>
                        <Pct value={build.winRate} className="shrink-0 text-[15px] font-bold text-[var(--brand-gold)]" />
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------ tournaments & matches */}
        {(!tournamentsLoaded || shownTournaments.length > 0 || !matchesLoaded || spotlight.length > 0) && (
          <section aria-label={ar ? 'البطولات والماتشات' : 'Tournaments and matches'}>
            <SectionHead
              title={ar ? 'البطولات والماتشات' : 'Tournaments & matches'}
              actionLabel={ar ? 'كل البطولات' : 'All tournaments'}
              onAction={() => onNavigate('esports')}
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Tournaments */}
              <div className="hg-card rounded-md border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h3 className="flex items-center gap-2 text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    <Trophy aria-hidden="true" className="h-4 w-4" style={{ color: 'var(--brand-gold)' }} />
                    {tournamentsArePast
                      ? ar
                        ? 'آخر بطولات انتهت'
                        : 'Recently finished'
                      : ar
                        ? 'البطولات الجاية والجارية'
                        : 'Upcoming & ongoing'}
                  </h3>
                </div>
                {!tournamentsLoaded ? (
                  <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }} aria-busy="true">
                    <span className="sr-only">{ar ? 'بنحمّل جدول البطولات…' : 'Loading the tournament schedule…'}</span>
                    {[0, 1, 2].map((i) => (
                      <div key={i} aria-hidden="true" className="animate-pulse px-4 py-3.5">
                        <div className="h-3.5 w-2/3 rounded-sm bg-white/10" />
                        <div className="mt-2 h-3 w-1/3 rounded-sm bg-white/10" />
                      </div>
                    ))}
                  </div>
                ) : shownTournaments.length > 0 ? (
                  <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {shownTournaments.map((t) => {
                      const internal = t.url.startsWith('/');
                      const statusLabel =
                        t.status === 'ongoing' ? (ar ? 'شغالة دلوقتي' : 'Live now') : t.status === 'upcoming' ? (ar ? 'جاية' : 'Upcoming') : ar ? 'انتهت' : 'Finished';
                      return (
                        <li key={t.id} style={{ borderColor: 'var(--border-subtle)' }}>
                          <a
                            href={t.url}
                            {...(internal
                              ? { onClick: spaClick(t.url) }
                              : { target: '_blank', rel: 'noreferrer' })}
                            className={`flex min-h-[56px] flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-white/[0.03] ${FOCUS}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 shrink-0 rounded-full ${t.status === 'ongoing' ? 'animate-pulse' : ''}`}
                              style={{
                                backgroundColor:
                                  t.status === 'ongoing' ? 'var(--live, #d92638)' : getGameColors(t.game, theme).accent,
                              }}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm leading-snug font-bold break-words" style={{ color: 'var(--text-primary)' }}>
                                {t.title}
                              </span>
                              <span className="mt-0.5 block text-xs" style={{ color: 'var(--text-secondary)' }}>
                                {gameLabel(t.game, lang)}
                                <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                                {statusLabel}
                                {t.prize && (
                                  <>
                                    <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                                    <bdi dir="ltr" className="tabular-nums" style={MONO}>{t.prize}</bdi>
                                  </>
                                )}
                              </span>
                            </span>
                            <span className="ms-auto flex shrink-0 items-center gap-1.5 text-xs whitespace-nowrap tabular-nums max-sm:basis-full max-sm:ps-5" style={{ ...MONO, color: 'var(--text-secondary)' }}>
                              {formatDateRange(t.dates, lang)}
                              {!internal && <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>

              {/* Matches */}
              {(!matchesLoaded || spotlight.length > 0) && (
                <div className="hg-card rounded-md border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <h3 className="flex items-center gap-2 text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      <CalendarDays aria-hidden="true" className="h-4 w-4" style={{ color: 'var(--brand-gold)' }} />
                      {spotlightMode === 'live'
                        ? ar
                          ? 'ماتشات شغالة دلوقتي'
                          : 'Live right now'
                        : spotlightMode === 'results'
                          ? ar
                            ? 'آخر النتائج'
                            : 'Latest results'
                          : ar
                            ? 'الماتشات الجاية'
                            : 'Upcoming matches'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavigate('matches')}
                      className={`inline-flex min-h-[40px] items-center gap-1 rounded-md px-1.5 text-xs font-bold transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {ar ? 'كل الماتشات' : 'All matches'}
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:-scale-x-100" />
                    </button>
                  </div>
                  {!matchesLoaded ? (
                    <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }} aria-busy="true">
                      <span className="sr-only">{ar ? 'بنحمّل الماتشات…' : 'Loading matches…'}</span>
                      {[0, 1, 2].map((i) => (
                        <div key={i} aria-hidden="true" className="animate-pulse px-4 py-3.5">
                          <div className="h-3 w-1/3 rounded-sm bg-white/10" />
                          <div className="mt-2.5 h-4 w-3/4 rounded-sm bg-white/10" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      {spotlight.map((m) => {
                        const score = m.status === 'upcoming' ? null : seriesScore(m);
                        return (
                          <li key={m.id} className="px-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
                            <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                              <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold" style={{ color: 'var(--text-secondary)' }}>
                                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: getGameColors(m.game, theme).accent }} />
                                <span className="shrink-0 font-bold" style={{ color: 'var(--text-primary)' }}>
                                  {gameLabel(m.game, lang)}
                                </span>
                                {m.event && (
                                  <>
                                    <span aria-hidden="true" className="opacity-50">·</span>
                                    <span className="truncate">{ar ? m.eventAr || m.event : m.event}</span>
                                  </>
                                )}
                              </span>
                              {m.status === 'live' ? (
                                <span className="inline-flex shrink-0 items-center gap-1.5 font-extrabold" style={{ color: 'var(--live, #d92638)' }}>
                                  <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ backgroundColor: 'var(--live, #d92638)' }} />
                                  <bdi dir="ltr">LIVE</bdi>
                                </span>
                              ) : (
                                <span className="shrink-0 text-end whitespace-nowrap tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                  {formatMatchTime(m, lang)}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
                              <a
                                href={teamProfileHash(m.team1, m.game)}
                                onClick={spaClick(teamProfileHash(m.team1, m.game))}
                                className={`flex min-h-[40px] min-w-0 items-center justify-end gap-2 rounded-md text-end text-[13px] font-bold transition-colors hover:text-[var(--brand-gold)] sm:text-sm ${FOCUS}`}
                                style={{ color: 'var(--text-primary)' }}
                              >
                                <span className="line-clamp-2 leading-tight break-words">{m.team1}</span>
                                <CrestTile logo={m.team1Logo} name={m.team1} />
                              </a>
                              <button
                                type="button"
                                onClick={() => setSelectedMatch(m)}
                                aria-label={ar ? `تفاصيل ماتش ${m.team1} ضد ${m.team2}` : `Match details: ${m.team1} vs ${m.team2}`}
                                className={`flex min-h-[40px] min-w-[60px] cursor-pointer items-center justify-center rounded-md border px-2 text-[13px] font-extrabold tabular-nums transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] sm:text-sm ${FOCUS}`}
                                style={{ ...MONO, borderColor: 'var(--border-subtle)', color: m.status === 'live' ? 'var(--live, #d92638)' : 'var(--text-primary)' }}
                              >
                                <bdi dir="ltr">{m.status === 'upcoming' ? 'VS' : `${score?.a ?? '0'} – ${score?.b ?? '0'}`}</bdi>
                              </button>
                              <a
                                href={teamProfileHash(m.team2, m.game)}
                                onClick={spaClick(teamProfileHash(m.team2, m.game))}
                                className={`flex min-h-[40px] min-w-0 items-center gap-2 rounded-md text-start text-[13px] font-bold transition-colors hover:text-[var(--brand-gold)] sm:text-sm ${FOCUS}`}
                                style={{ color: 'var(--text-primary)' }}
                              >
                                <CrestTile logo={m.team2Logo} name={m.team2} />
                                <span className="line-clamp-2 leading-tight break-words">{m.team2}</span>
                              </a>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------------- choose your game */}
        <section aria-label={ar ? 'اختار لعبتك' : 'Choose your game'}>
          <SectionHead
            title={ar ? 'اختار لعبتك' : 'Choose your game'}
            sub={ar ? 'الأبطال والبيلدات والأدوات والبطولات، لكل لعبة لوحدها.' : 'Champions, builds, items and tournaments, per game.'}
          />
          <div className="hg-card divide-y rounded-md border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            {([
              {
                id: 'lol-pc' as const,
                nameAr: 'ليج أوف ليجيندز PC',
                nameEn: 'League of Legends PC',
                count: lolChampionCount,
                countAr: 'بطل بالمهارات والبيلدات والقصص',
                countEn: 'champions with abilities, builds and lore',
                href: '/lol-pc/all',
              },
              {
                id: 'wild-rift' as const,
                nameAr: 'وايلد ريفت',
                nameEn: 'Wild Rift',
                count: wrChampionCount,
                countAr: 'بطل بالبيلدات والأدوات والرونز',
                countEn: 'champions with builds, items and runes',
                href: '/wild-rift/all',
              },
              {
                id: 'valorant' as const,
                nameAr: 'فالورانت',
                nameEn: 'VALORANT',
                count: totalAgentsCount > 0 ? totalAgentsCount : 0,
                countAr: 'عميل بقدراتهم وأدوارهم',
                countEn: 'agents with abilities and roles',
                href: '/valorant/agents',
              },
            ]).map((g) => (
              <div key={g.id} className="px-4 py-4 sm:px-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span aria-hidden="true" className="h-9 w-[3px] shrink-0 rounded-sm" style={{ backgroundColor: getGameColors(g.id, theme).accent }} />
                  <BrandMark brand={g.id} className={g.id === 'wild-rift' ? 'h-7 w-9 shrink-0' : 'h-7 w-7 shrink-0'} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-extrabold sm:text-lg" style={{ color: 'var(--text-primary)' }}>
                      <a
                        href={g.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(g.id);
                        }}
                        className={`inline-flex min-h-[40px] items-center rounded-md transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
                      >
                        {ar ? g.nameAr : g.nameEn}
                      </a>
                    </h3>
                    <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                      {g.count > 0 ? (
                        <>
                          <span className="font-bold tabular-nums" style={{ ...MONO, color: 'var(--brand-gold)' }}>
                            {g.count.toLocaleString('en-US')}
                          </span>{' '}
                          {ar ? g.countAr : g.countEn}
                        </>
                      ) : ar ? (
                        'عملاء بقدراتهم وأدوارهم وخطوط القدرات'
                      ) : (
                        'Agents with abilities, roles and lineups'
                      )}
                    </p>
                  </div>
                  <nav
                    className="flex flex-wrap items-center gap-x-1 gap-y-1"
                    aria-label={ar ? `أقسام ${g.nameAr}` : `${g.nameEn} sections`}
                  >
                    {(g.id !== 'valorant'
                      ? [
                          { labelAr: 'الأبطال', labelEn: 'Champions', href: `/${g.id}/all` },
                          { labelAr: 'الأدوات', labelEn: 'Items', href: `/items/${g.id}` },
                          { labelAr: 'البطولات', labelEn: 'Tournaments', href: `/esports/tournaments/${g.id}` },
                          { labelAr: 'صنّاع المحتوى', labelEn: 'Creators', href: `/streamers/${g.id}` },
                        ]
                      : [
                          { labelAr: 'العملاء', labelEn: 'Agents', href: '/valorant/agents' },
                          { labelAr: 'البطولات', labelEn: 'Tournaments', href: '/esports/tournaments/valorant' },
                          { labelAr: 'صنّاع المحتوى', labelEn: 'Creators', href: '/streamers/valorant' },
                        ]
                    ).map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={spaClick(link.href)}
                        className={`inline-flex min-h-[40px] items-center rounded-md px-2.5 text-[13px] font-bold transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {ar ? link.labelAr : link.labelEn}
                      </a>
                    ))}
                  </nav>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------- featured teams */}
        {teamsList.length > 0 && (
          <section aria-label={ar ? 'فرق تتابعها' : 'Teams to follow'}>
            <SectionHead
              title={ar ? 'فرق تتابعها' : 'Teams to follow'}
              actionLabel={ar ? 'كل الفرق' : 'All teams'}
              onAction={() => onNavigate('teams')}
            />
            <div
              className="hg-card grid grid-cols-1 rounded-md border sm:grid-cols-2 lg:grid-cols-3"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              {teamsList.map((tm) => {
                const mainGame: GameKey = tm.games[0] || 'lol-pc';
                const href = `/esports/tournaments/${mainGame}/profile/${encodeURIComponent(tm.id)}`;
                return (
                  <a
                    key={tm.id}
                    href={href}
                    onClick={spaClick(href)}
                    className={`flex min-h-[56px] items-center gap-3 border-b px-4 py-3 transition-colors last:border-b-0 hover:bg-white/[0.03] sm:[&:nth-last-child(-n+2)]:border-b-0 lg:[&:nth-last-child(-n+3)]:border-b-0 ${FOCUS}`}
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <CrestTile logo={crestUrlForTeam(tm.name) || tm.avatarUrl} name={tm.name} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                        <bdi dir="ltr">{tm.name}</bdi>
                      </span>
                      {tm.nameAr && tm.nameAr !== tm.name && (
                        <span className="block truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {tm.nameAr}
                        </span>
                      )}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: getGameColors(mainGame, theme).accent }} />
                      {gameLabel(mainGame, lang)}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* ------------------------------------------- items & creators entry */}
        <section
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          aria-label={ar ? 'الأدوات وصنّاع المحتوى' : 'Items and creators'}
        >
          <div className="hg-card rounded-md border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <h2 className="hg-section-title font-display text-base font-extrabold sm:text-lg" style={{ color: 'var(--text-primary)' }}>
              {ar ? 'الأدوات' : 'Items'}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {ar
                ? 'كل أدوات لول بي سي ووايلد ريفت: الخصائص، المكونات، وسعر كل أداة في صفحة لوحدها.'
                : 'Every LoL PC and Wild Rift item: stats, components and cost, one page per item.'}
            </p>
            <div className="mt-4 flex items-center gap-2" aria-hidden="true">
              {['3031', '3078', '3089', '3026', '3153', '3071'].map((id) => {
                const src = getItemIcon(id, liveVersion);
                return src ? (
                  <img
                    key={id}
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-md border object-cover"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : null;
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href="/items/lol-pc"
                onClick={spaClick('/items/lol-pc')}
                className={`hg-btn-quiet inline-flex min-h-[40px] items-center rounded-md border px-3.5 text-[13px] font-bold transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] ${FOCUS}`}
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {ar ? 'أدوات لول بي سي' : 'LoL PC items'}
              </a>
              <a
                href="/items/wild-rift"
                onClick={spaClick('/items/wild-rift')}
                className={`hg-btn-quiet inline-flex min-h-[40px] items-center rounded-md border px-3.5 text-[13px] font-bold transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] ${FOCUS}`}
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {ar ? 'أدوات وايلد ريفت' : 'Wild Rift items'}
              </a>
            </div>
          </div>

          <div className="hg-card rounded-md border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <h2 className="hg-section-title font-display text-base font-extrabold sm:text-lg" style={{ color: 'var(--text-primary)' }}>
              {ar ? 'صنّاع المحتوى' : 'Creators'}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {streamersList.length > 0
                ? ar
                  ? `${streamersList.length.toLocaleString('en-US')} صانع محتوى للول بي سي ووايلد ريفت وفالورانت، بقنواتهم الرسمية.`
                  : `${streamersList.length.toLocaleString('en-US')} LoL PC, Wild Rift and VALORANT creators with their official channels.`
                : ar
                  ? 'صنّاع محتوى لول بي سي ووايلد ريفت وفالورانت، بقنواتهم الرسمية.'
                  : 'LoL PC, Wild Rift and VALORANT creators with their official channels.'}
            </p>
            {featuredStreamers.length > 0 && (
              <div className="mt-4 flex items-center" aria-hidden="true">
                {featuredStreamers.map((c, i) => (
                  <img
                    key={c.id}
                    src={c.avatarUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={36}
                    height={36}
                    className={`h-9 w-9 rounded-full border object-cover ${i > 0 ? '-ms-2' : ''}`}
                    style={{ borderColor: 'var(--bg-surface)' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ))}
              </div>
            )}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => onNavigate('streamers')}
                className={`hg-btn-quiet inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border px-3.5 text-[13px] font-bold transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] ${FOCUS}`}
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {ar ? 'شوف صنّاع المحتوى' : 'Browse creators'}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:-scale-x-100" />
              </button>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------- patches & leaks */}
        <section aria-label={ar ? 'آخر التحديثات والتسريبات' : 'Latest patches and leaks'}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div>
              <div aria-hidden="true" className="mb-2 h-[2px] w-7" style={{ backgroundColor: 'var(--brand-gold)' }} />
              <div className="flex items-center gap-1" aria-label={ar ? 'التحديثات أو التسريبات' : 'Patches or leaks'}>
                {([
                  { id: 'patches' as const, ar: 'آخر التحديثات', en: 'Patch notes' },
                  { id: 'leaks' as const, ar: 'تسريبات جاية', en: 'Upcoming leaks' },
                ]).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={homeNewsTab === t.id}
                    onClick={() => setHomeNewsTab(t.id)}
                    className={`font-display inline-flex min-h-[40px] cursor-pointer items-center border-b-2 px-2.5 text-base font-extrabold transition-colors sm:text-lg ${FOCUS}`}
                    style={{
                      color: homeNewsTab === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                      borderColor: homeNewsTab === t.id ? 'var(--brand-gold)' : 'transparent',
                    }}
                  >
                    {ar ? t.ar : t.en}
                  </button>
                ))}
              </div>
            </div>
            <a
              href={homeNewsTab === 'patches' ? '/wild-rift/all' : '/leaks'}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(homeNewsTab === 'patches' ? 'wild-rift' : 'leaks');
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2 text-[13px] font-bold transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {ar ? 'شوف الكل' : 'View all'}
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:-scale-x-100" />
            </a>
          </div>

          <div className="hg-card divide-y rounded-md border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            {homeNewsTab === 'patches'
              ? PATCH_TIMELINE.slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onNavigate('wild-rift')}
                    className={`flex min-h-[52px] w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-start transition-colors hover:bg-white/[0.03] ${FOCUS}`}
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="flex min-w-0 items-baseline gap-3">
                      <span className="shrink-0 text-xs font-bold tabular-nums" style={{ ...MONO, color: 'var(--brand-gold)' }}>
                        <bdi dir="ltr">{patchLabel(p.patch)}</bdi>
                      </span>
                      <span className="text-sm leading-snug font-semibold break-words" style={{ color: 'var(--text-primary)' }}>
                        {ar ? p.headlineAr : p.headlineEn}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {patchDateLabel(p.date, lang)}
                    </span>
                  </button>
                ))
              : LEAKS_DATA.slice(0, 3).map((lk) => {
                  const game: GameKey = lk.game;
                  return (
                    <button
                      key={lk.id}
                      type="button"
                      onClick={() => onNavigate('leaks')}
                      className={`flex min-h-[52px] w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-start transition-colors hover:bg-white/[0.03] ${FOCUS}`}
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: getGameColors(game, theme).accent }} />
                          {gameLabel(game, lang)}
                        </span>
                        <span className="text-sm leading-snug font-semibold break-words" style={{ color: 'var(--text-primary)' }}>
                          {ar ? lk.titleAr : lk.titleEn}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {ar ? lk.etaAr : lk.etaEn}
                      </span>
                    </button>
                  );
                })}
          </div>
        </section>
      </div>

      {/* ------------------------------------------------ match detail dialog */}
      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ar ? `تفاصيل ماتش ${selectedMatch.team1} ضد ${selectedMatch.team2}` : `Match details: ${selectedMatch.team1} vs ${selectedMatch.team2}`}
            className="hg-card w-full max-w-lg rounded-md border p-5 sm:p-6"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="inline-flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: getGameColors(selectedMatch.game, theme).accent }} />
                {gameLabel(selectedMatch.game, lang)}
                <span aria-hidden="true" className="opacity-50">·</span>
                <span style={selectedMatch.status === 'live' ? { color: 'var(--live, #d92638)' } : undefined}>
                  {selectedMatch.status === 'live' ? (ar ? 'شغال دلوقتي' : 'Live now') : selectedMatch.timeLabel}
                </span>
              </span>
              <button
                type="button"
                autoFocus
                onClick={() => setSelectedMatch(null)}
                aria-label={ar ? 'اقفل' : 'Close'}
                className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-md transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
                style={{ color: 'var(--text-secondary)' }}
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="pt-4 text-center">
              <p className="text-sm font-extrabold break-words" style={{ color: 'var(--brand-gold)' }}>
                {ar ? selectedMatch.eventAr || selectedMatch.event : selectedMatch.event}
              </p>
              {(selectedMatch.roundInfo || selectedMatch.roundInfoAr) && (
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? selectedMatch.roundInfoAr || selectedMatch.roundInfo : selectedMatch.roundInfo}
                </p>
              )}
              {selectedMatch.mapInfo && (
                <p className="mt-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {selectedMatch.mapInfo}
                </p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
              {([
                { name: selectedMatch.team1, logo: selectedMatch.team1Logo },
                { name: selectedMatch.team2, logo: selectedMatch.team2Logo },
              ] as const).map((team, i) => (
                <React.Fragment key={team.name}>
                  {i === 1 && (
                    <div className="text-center">
                      {selectedMatch.score1 !== undefined && selectedMatch.score2 !== undefined ? (
                        <span className="font-display text-3xl font-extrabold tabular-nums" style={MONO}>
                          <bdi dir="ltr">
                            {selectedMatch.score1} – {selectedMatch.score2}
                          </bdi>
                        </span>
                      ) : (
                        <span className="font-display text-lg font-extrabold" style={{ color: 'var(--brand-gold)' }}>
                          <bdi dir="ltr">VS</bdi>
                        </span>
                      )}
                    </div>
                  )}
                  <a
                    href={teamProfileHash(team.name, selectedMatch.game)}
                    onClick={spaClick(teamProfileHash(team.name, selectedMatch.game))}
                    className={`flex min-h-[44px] min-w-0 flex-col items-center gap-2 rounded-md px-1 py-1 text-center transition-colors hover:text-[var(--brand-gold)] ${FOCUS}`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <CrestTile logo={team.logo} name={team.name} size={48} />
                    <span className="w-full text-sm leading-tight font-extrabold break-words">{team.name}</span>
                  </a>
                </React.Fragment>
              ))}
            </div>

            {selectedMatch.url && (
              <a
                href={selectedMatch.url}
                target="_blank"
                rel="noreferrer"
                className={`hg-btn-primary mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-extrabold transition-opacity hover:opacity-90 ${FOCUS}`}
                style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand, #0a0a0b)', minHeight: 48 }}
              >
                {ar ? 'صفحة الماتش الرسمية' : 'Official match page'}
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

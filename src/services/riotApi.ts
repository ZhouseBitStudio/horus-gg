import { TOURNAMENTS_DATA } from '../data/tournamentsData';

/** Team logos arrive from lolesports over plain http, which https pages block. */
const secureLogo = (u?: string | null): string | undefined =>
  u ? u.replace(/^http:\/\//i, 'https://') : undefined;

export interface DDragonChampionSummary {
  id: string;
  key: string;
  name: string;
  title: string;
  blurb: string;
  tags: string[];
  partype: string;
  info: { attack: number; defense: number; magic: number; difficulty: number };
  stats: {
    hp: number;
    mp: number;
    movespeed: number;
    armor: number;
    attackdamage: number;
    attackrange: number;
  };
}

export interface DDragonChampionDetail extends DDragonChampionSummary {
  lore: string;
  allytips: string[];
  enemytips: string[];
  passive: {
    name: string;
    description: string;
    image: { full: string };
  };
  spells: {
    id: string;
    name: string;
    description: string;
    cooldownBurn: string;
    costBurn: string;
    image: { full: string };
  }[];
  skins: { id: string; num: number; name: string }[];
}

export interface DDragonItemInfo {
  name: string;
  plaintext: string;
  description: string;
  gold: { base?: number; total: number; sell: number; purchasable: boolean };
  tags: string[];
  maps?: Record<string, boolean>;
  from?: string[];
  into?: string[];
}

export interface DDragonRune {
  id: number;
  key: string;
  icon: string;
  name: string;
  shortDesc: string;
  longDesc: string;
}

export interface DDragonRuneTree {
  id: number;
  key: string;
  icon: string;
  name: string;
  slots: { runes: DDragonRune[] }[];
}

export interface DDragonSummonerSpell {
  id: string;
  name: string;
  description: string;
  cooldownBurn: string;
  summonerLevel: number;
  modes: string[];
  image: { full: string };
}

export interface ValorantApiAgent {
  uuid: string;
  displayName: string;
  description: string;
  developerName: string;
  releaseDate: string;
  displayIcon: string;
  fullPortrait: string;
  bustPortrait: string;
  backgroundGradientColors: string[];
  role: {
    uuid: string;
    displayName: string;
    description: string;
    displayIcon: string;
  } | null;
  abilities: {
    slot: string;
    displayName: string;
    description: string;
    displayIcon: string | null;
  }[];
}

const FALLBACK_VERSION = '16.24.1';

export async function fetchLatestDDragonVersion(): Promise<string> {
  try {
    const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json', { cache: 'no-store' });
    if (!res.ok) return FALLBACK_VERSION;
    const versions: string[] = await res.json();
    return versions[0] || FALLBACK_VERSION;
  } catch {
    return FALLBACK_VERSION;
  }
}

export async function fetchRecentDDragonVersions(limit = 10): Promise<string[]> {
  try {
    const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json', { cache: 'no-store' });
    if (!res.ok) return [FALLBACK_VERSION];
    const versions: string[] = await res.json();
    return versions.slice(0, limit);
  } catch {
    return [FALLBACK_VERSION];
  }
}

export interface LiveTwitchStreamInfo {
  login: string;
  title: string;
  gameName: string;
  viewerCount: number;
}

export interface UpcomingMatchItem {
  id: string;
  game: 'valorant' | 'lol-pc' | 'wild-rift';
  event: string;
  team1: string;
  team2: string;
  timeLabel: string;
  url: string;
}

export interface LiveTournamentFeedItem {
  id: string;
  game: 'lol-pc' | 'valorant' | 'wild-rift';
  status: 'ongoing' | 'upcoming' | 'completed';
  title: string;
  dates: string;
  prize?: string;
  thumb?: string;
  url: string;
  // VLR.gg event id and region, so a curated tournament can pull its live prize,
  // region and status from the feed by event id.
  eventId?: string;
  region?: string;
}

const OFFICIAL_SCHEDULE_FALLBACK: LiveTournamentFeedItem[] = [
  {
    id: 'lol-lec-2026',
    game: 'lol-pc',
    status: 'upcoming',
    title: 'LEC Winter 2027 — EMEA',
    dates: '2027-01-15 → 2027-03-14',
    url: '#/esports/tournaments/lol-pc/lol-lec-2026',
  },
  {
    id: 'lol-worlds-2026',
    game: 'lol-pc',
    status: 'completed',
    title: 'League of Legends World Championship (Worlds 2026)',
    dates: '2026-10-15 → 2026-11-14',
    prize: 'US$5,000,000',
    url: '#/esports/tournaments/lol-pc/lol-worlds-2026',
  },
  {
    id: 'val-champions-2026',
    game: 'valorant',
    status: 'completed',
    title: 'VALORANT Champions 2026 (Shanghai)',
    dates: '2026-08-01 → 2026-08-25',
    url: '#/esports/tournaments/valorant/val-champions-2026',
  },
  {
    id: 'wr-super-2026',
    game: 'wild-rift',
    status: 'completed',
    title: 'Wild Rift Super League (WRL) 2025–2026',
    dates: '2026-02-01 → 2026-08-30',
    url: '#/esports/tournaments/wild-rift/wr-super-2026',
  },
];

export async function fetchLiveTournamentsFeed(): Promise<LiveTournamentFeedItem[]> {
  const events: LiveTournamentFeedItem[] = [];

  // 1. Try Vercel Serverless Function first (zero CORS issues in production)
  try {
    const apiRes = await fetch('/api/esports-tournaments');
    if (apiRes.ok && (apiRes.headers.get('content-type') || '').includes('application/json')) {
      const json = (await apiRes.json()) as { events?: LiveTournamentFeedItem[] };
      if (Array.isArray(json.events) && json.events.length > 0) {
        events.push(...json.events);
      }
    }
  } catch {
    // fallback to direct public APIs in local dev
  }

  // 2. Direct free public APIs fallback (uses Vite /vlr-api proxy in local dev + LoL Esports CORS API)
  if (events.length === 0) {
    const today = new Date().toISOString().slice(0, 10);
    const lolLeagues = [
      { id: '98767975604431411', name: 'Worlds' },
      { id: '98767991325878492', name: 'MSI' },
      { id: '113464388705111224', name: 'First Stand' },
      { id: '98767991310872058', name: 'LCK' },
      { id: '98767991314006698', name: 'LPL' },
      { id: '98767991302996019', name: 'LEC' },
      { id: '109545772895506419', name: 'Arabian League' },
    ];

    try {
      const [vlrUp, vlrDone, ...lolResults] = await Promise.all([
        fetch('/vlr-api/events?q=upcoming').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/vlr-api/events?q=completed').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ...lolLeagues.map((lg) =>
          fetch(`https://esports-api.lolesports.com/persisted/gw/getTournamentsForLeague?hl=en-US&leagueId=${lg.id}`, {
            headers: { 'x-api-key': '0TvQnueqKa5mxJntVWt0w4LpLfEkrV1Ta8rQBb9Z' },
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => ({ league: lg.name, data: j }))
            .catch(() => ({ league: lg.name, data: null }))
        ),
      ]);

      for (const seg of vlrUp?.data?.segments || []) {
        events.push({
          id: `vlr-up-${seg.event_id || seg.title}`,
          game: 'valorant',
          status: seg.status === 'ongoing' ? 'ongoing' : 'upcoming',
          title: seg.title,
          dates: seg.dates || '',
          prize: seg.prize && seg.prize !== '$0' ? seg.prize : undefined,
          thumb: seg.thumb,
          url: seg.url_path || 'https://www.vlr.gg/events',
        });
      }

      for (const seg of (vlrDone?.data?.segments || []).slice(0, 10)) {
        events.push({
          id: `vlr-done-${seg.event_id || seg.title}`,
          game: 'valorant',
          status: 'completed',
          title: seg.title,
          dates: seg.dates || '',
          prize: seg.prize && seg.prize !== '$0' ? seg.prize : undefined,
          thumb: seg.thumb,
          url: seg.url_path || 'https://www.vlr.gg/events',
        });
      }

      for (const lr of lolResults) {
        const list = lr.data?.data?.leagues?.[0]?.tournaments || [];
        for (const t of list.slice(0, 4)) {
          const start = t.startDate || '';
          const end = t.endDate || '';
          const status: 'ongoing' | 'upcoming' | 'completed' =
            start && end && today >= start && today <= end
              ? 'ongoing'
              : start > today
              ? 'upcoming'
              : 'completed';
          events.push({
            id: `lol-ev-${t.id}`,
            game: 'lol-pc',
            status,
            title: `${lr.league} — ${String(t.slug || '').replace(/_/g, ' ').toUpperCase()}`,
            dates: start && end ? `${start} → ${end}` : start,
            url: 'https://lolesports.com/schedule',
          });
        }
      }
    } catch {
      // ignore
    }
  }

  // 3. Ensure upcoming & Wild Rift official global tournaments are always represented without duplicates
  const existingKeys = new Set(events.map((e) => e.title.toLowerCase().trim()));
  for (const fb of OFFICIAL_SCHEDULE_FALLBACK) {
    const key = fb.title.toLowerCase().trim();
    const hasUpcomingForGame = events.some((e) => e.game === fb.game && e.status === fb.status);
    if (fb.game === 'wild-rift' || !hasUpcomingForGame) {
      if (!existingKeys.has(key)) {
        events.push(fb);
        existingKeys.add(key);
      }
    }
  }

  return events;
}

export interface EsportsMatchEntry {
  id: string;
  status: 'live' | 'upcoming' | 'completed';
  game: 'valorant' | 'lol-pc' | 'wild-rift';
  event: string;
  roundInfo?: string;
  team1: string;
  team2: string;
  team1Logo?: string;
  team2Logo?: string;
  score1?: string;
  score2?: string;
  winnerIndex?: 1 | 2;
  timeLabel: string;
  mapInfo?: string;
  url: string;
  isToday?: boolean;
}

export interface EsportsMatchCenterData {
  live: EsportsMatchEntry[];
  upcoming: EsportsMatchEntry[];
  results: EsportsMatchEntry[];
}

// "2h 55m from now" means today; "1d 3h", "1w 2d" and "2mo" do not. Matching bare
// letters wrongly fired on the "w" inside "now", which marked every upcoming match
// as not-today and left the home page's today strip empty.
function isTodayRelativeLabel(label?: string): boolean {
  const s = String(label || '').toLowerCase();
  if (!s) return false;
  return !/\d+\s*(d|w|mo|day|days|week|weeks|month|months)\b/.test(s);
}

export async function fetchEsportsMatchCenter(): Promise<EsportsMatchCenterData> {
  const live: EsportsMatchEntry[] = [];
  const upcoming: EsportsMatchEntry[] = [];
  const results: EsportsMatchEntry[] = [];

  // 1. Try Cloudflare Worker edge-cached endpoint first (production)
  let loadedFromWorker = false;
  try {
    const apiRes = await fetch('/api/esports-matches', {
      signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(5000) : undefined,
    });
    if (apiRes.ok && (apiRes.headers.get('content-type') || '').includes('application/json')) {
      const json = (await apiRes.json()) as {
        live?: EsportsMatchEntry[];
        upcoming?: EsportsMatchEntry[];
        results?: EsportsMatchEntry[];
      };
      if (Array.isArray(json.live)) live.push(...json.live);
      if (Array.isArray(json.upcoming)) upcoming.push(...json.upcoming);
      if (Array.isArray(json.results)) results.push(...json.results);
      if (live.length > 0 || upcoming.length > 0 || results.length > 0) {
        loadedFromWorker = true;
      }
    }
  } catch {
    // fallback to direct endpoints in local dev
  }

  // 2. Local dev / fallback direct endpoints
  if (!loadedFromWorker) {
    try {
      const withTimeout = (url: string, init?: RequestInit) =>
        fetch(url, {
          ...init,
          signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(4500) : undefined,
        }).catch(() => null);

      const [vlrLiveRes, vlrUpRes, vlrResRes, lolRes] = await Promise.all([
        withTimeout('/vlr-api/match?q=live_score'),
        withTimeout('/vlr-api/match?q=upcoming'),
        withTimeout('/vlr-api/match?q=results'),
        withTimeout('https://esports-api.lolesports.com/persisted/gw/getSchedule?hl=en-US', {
          headers: { 'x-api-key': '0TvQnueqKa5mxJntVWt0w4LpLfEkrV1Ta8rQBb9Z' },
        }),
      ]);

    if (vlrLiveRes?.ok) {
      const j = (await vlrLiveRes.json()) as { data?: { segments?: Array<Record<string, string>> } };
      for (const m of j.data?.segments || []) {
        live.push({
          id: `vlr-live-${m.match_id || m.team1}-${m.team2}`,
          status: 'live',
          game: 'valorant',
          event: m.match_event || 'VALORANT',
          roundInfo: m.match_series,
          team1: m.team1,
          team2: m.team2,
          team1Logo: secureLogo(m.team1_logo),
          team2Logo: secureLogo(m.team2_logo),
          score1: m.score1,
          score2: m.score2,
          timeLabel: 'LIVE',
          mapInfo: m.current_map ? `Map ${m.map_number || ''}: ${m.current_map}` : undefined,
          url: m.match_page?.startsWith('http') ? m.match_page : `https://www.vlr.gg${m.match_page || ''}`,
          isToday: true,
        });
      }
    }

    if (vlrUpRes?.ok) {
      const j = (await vlrUpRes.json()) as { data?: { segments?: Array<Record<string, string>> } };
      for (const m of (j.data?.segments || []).slice(0, 14)) {
        const until = String(m.time_until_match || '').toLowerCase();
        const isTodayMatch = isTodayRelativeLabel(until);
        upcoming.push({
          id: `vlr-up-${m.team1}-${m.team2}-${m.unix_timestamp || m.match_event}`,
          status: 'upcoming',
          game: 'valorant',
          event: m.match_event || 'VALORANT',
          roundInfo: m.match_series,
          team1: m.team1,
          team2: m.team2,
          timeLabel: m.time_until_match || m.unix_timestamp || '',
          url: m.match_page?.startsWith('http') ? m.match_page : `https://www.vlr.gg${m.match_page || ''}`,
          isToday: isTodayMatch,
        });
      }
    }

    if (vlrResRes?.ok) {
      const j = (await vlrResRes.json()) as { data?: { segments?: Array<Record<string, string>> } };
      for (const m of (j.data?.segments || []).slice(0, 16)) {
        const s1 = Number(m.score1);
        const s2 = Number(m.score2);
        results.push({
          id: `vlr-res-${m.team1}-${m.team2}-${m.time_completed}`,
          status: 'completed',
          game: 'valorant',
          event: m.tournament_name || 'VALORANT',
          roundInfo: m.round_info,
          team1: m.team1,
          team2: m.team2,
          score1: m.score1,
          score2: m.score2,
          winnerIndex: !Number.isNaN(s1) && !Number.isNaN(s2) && s1 !== s2 ? (s1 > s2 ? 1 : 2) : undefined,
          timeLabel: m.time_completed || '',
          url: m.match_page?.startsWith('http') ? m.match_page : `https://www.vlr.gg${m.match_page || ''}`,
        });
      }
    }

    if (lolRes?.ok) {
      const lj = (await lolRes.json()) as {
        data?: {
          schedule?: {
            events?: Array<{
              id?: string;
              startTime: string;
              state: string;
              blockName?: string;
              league?: { name: string };
              match?: {
                teams?: Array<{
                  name: string;
                  code: string;
                  image?: string;
                  result?: { outcome?: string; gameWins?: number };
                }>;
              };
            }>;
          };
        };
      };
      for (const ev of lj.data?.schedule?.events || []) {
        const teams = ev.match?.teams || [];
        if (teams.length < 2) continue;
        const t1 = teams[0];
        const t2 = teams[1];
        const dt = new Date(ev.startTime);
        const formattedTime = Number.isNaN(dt.getTime())
          ? ev.startTime
          : `${dt.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' })} (Cairo)`;

        if (ev.state === 'inProgress') {
          live.push({
            id: `lol-live-${ev.id || ev.startTime}`,
            status: 'live',
            game: 'lol-pc',
            event: ev.league?.name || 'LoL Esports',
            roundInfo: ev.blockName,
            team1: t1.name,
            team2: t2.name,
            team1Logo: secureLogo(t1.image),
            team2Logo: secureLogo(t2.image),
            score1: String(t1.result?.gameWins ?? 0),
            score2: String(t2.result?.gameWins ?? 0),
            timeLabel: 'LIVE',
            url: 'https://lolesports.com/live',
            isToday: true,
          });
        } else if (ev.state === 'unstarted' && upcoming.length < 28) {
          const isTodayMatch =
            !Number.isNaN(dt.getTime()) && dt.toDateString() === new Date().toDateString();
          upcoming.push({
            id: `lol-up-${ev.id || ev.startTime}`,
            status: 'upcoming',
            game: 'lol-pc',
            event: ev.league?.name || 'LoL Esports',
            roundInfo: ev.blockName,
            team1: t1.name,
            team2: t2.name,
            team1Logo: secureLogo(t1.image),
            team2Logo: secureLogo(t2.image),
            timeLabel: formattedTime,
            url: 'https://lolesports.com/schedule',
            isToday: isTodayMatch,
          });
        } else if (ev.state === 'completed' && results.length < 32) {
          const w1 = t1.result?.gameWins ?? 0;
          const w2 = t2.result?.gameWins ?? 0;
          results.push({
            id: `lol-res-${ev.id || ev.startTime}`,
            status: 'completed',
            game: 'lol-pc',
            event: ev.league?.name || 'LoL Esports',
            roundInfo: ev.blockName,
            team1: t1.name,
            team2: t2.name,
            team1Logo: secureLogo(t1.image),
            team2Logo: secureLogo(t2.image),
            score1: String(w1),
            score2: String(w2),
            winnerIndex: t1.result?.outcome === 'win' ? 1 : t2.result?.outcome === 'win' ? 2 : w1 !== w2 ? (w1 > w2 ? 1 : 2) : undefined,
            timeLabel: formattedTime,
            url: 'https://lolesports.com/schedule',
          });
        }
      }
    }
    } catch {
      // graceful fallback
    }
  }

  // Fallback to verified TOURNAMENTS_DATA results when VLR upstream is down (502/503) and for Wild Rift
  const hasValResults = results.some((r) => r.game === 'valorant');
  const hasWrResults = results.some((r) => r.game === 'wild-rift');
  for (const t of TOURNAMENTS_DATA) {
    if (t.game === 'valorant' && hasValResults) continue;
    if (t.game === 'wild-rift' && hasWrResults) continue;
    if (t.game === 'lol-pc') continue;

    if (t.matches && t.matches.length > 0) {
      for (const m of t.matches) {
        results.push({
          id: `tourn-res-${t.id}-${m.id}`,
          status: 'completed',
          game: t.game,
          event: t.nameEn,
          roundInfo: m.stageEn,
          team1: m.team1,
          team2: m.team2,
          score1: String(m.score1),
          score2: String(m.score2),
          winnerIndex: m.winnerIndex,
          timeLabel: m.timeCairo ? `${m.date} ${m.timeCairo} (Cairo)` : m.date,
          url: `#/esports/tournaments/${t.game}/${t.id}`,
        });
      }
    } else if (t.runnerUp) {
      const firstScore = t.score;
      results.push({
        id: `tourn-final-${t.id}`,
        status: 'completed',
        game: t.game,
        event: t.nameEn,
        roundInfo: 'Grand Final',
        team1: t.winner,
        team2: t.runnerUp,
        team1Logo: secureLogo(t.winnerLogo),
        score1: firstScore ? firstScore.split('-')[0]?.trim() : undefined,
        score2: firstScore ? firstScore.split('-')[1]?.trim() : undefined,
        winnerIndex: 1,
        timeLabel: t.year,
        url: `#/esports/tournaments/${t.game}/${t.id}`,
      });
    }
  }

  return { live, upcoming, results };
}

export async function fetchUpcomingEsportsMatches(): Promise<UpcomingMatchItem[]> {
  const center = await fetchEsportsMatchCenter();
  return center.upcoming.map((m) => ({
    id: m.id,
    game: m.game,
    event: m.event,
    team1: m.team1,
    team2: m.team2,
    timeLabel: m.timeLabel,
    url: m.url,
  }));
}

export async function fetchTwitchLiveStreams(): Promise<{
  configured: boolean;
  liveMap: Record<string, LiveTwitchStreamInfo>;
}> {
  try {
    const res = await fetch('/api/twitch-live');
    if (!res.ok) return { configured: false, liveMap: {} };
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return { configured: false, liveMap: {} };
    const data = await res.json();
    return {
      configured: Boolean(data.configured),
      liveMap: (data.liveMap || {}) as Record<string, LiveTwitchStreamInfo>,
    };
  } catch {
    return { configured: false, liveMap: {} };
  }
}

// Key-free Twitch live check: the channel page itself says whether it is live, so
// the badge works even when the Twitch API credentials are not configured.
export async function fetchTwitchOpenLiveStreams(
  logins: string[]
): Promise<Record<string, LiveTwitchStreamInfo>> {
  const list = [...new Set(logins.filter(Boolean).map((l) => l.toLowerCase()))];
  if (list.length === 0) return {};
  const out: Record<string, LiveTwitchStreamInfo> = {};
  for (let i = 0; i < list.length; i += 20) {
    const chunk = list.slice(i, i + 20);
    try {
      const res = await fetch(`/api/twitch-live-open?slugs=${encodeURIComponent(chunk.join(','))}`);
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) continue;
      const data = await res.json();
      Object.assign(out, (data.liveMap || {}) as Record<string, LiveTwitchStreamInfo>);
    } catch {
      // keep the chunks that worked
    }
  }
  return out;
}

// YouTube live status comes from the channel's own /live page, read server-side by
// the worker. Handles are batched because each check pulls one page.
export async function fetchYouTubeLiveStreams(
  handles: string[],
  useOfficialApi = false
): Promise<Record<string, LiveTwitchStreamInfo>> {
  const list = [...new Set(handles.filter(Boolean).map((h) => h.replace(/^@/, '').toLowerCase()))];
  if (list.length === 0) return {};
  const out: Record<string, LiveTwitchStreamInfo> = {};
  for (let i = 0; i < list.length; i += 14) {
    const chunk = list.slice(i, i + 14);
    try {
      const res = await fetch(
        `/api/youtube-live?handles=${encodeURIComponent(chunk.join(','))}${useOfficialApi ? '' : '&source=page'}`
      );
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) continue;
      const data = await res.json();
      Object.assign(out, (data.liveMap || {}) as Record<string, LiveTwitchStreamInfo>);
    } catch {
      // keep whatever the other chunks returned
    }
  }
  return out;
}

// Kick has no public API key requirement for channel reads: the channel JSON
// reports a non-null livestream while the streamer is live. The worker proxies it
// so the browser never talks to kick.com directly.
export async function fetchKickLiveStreams(
  slugs: string[]
): Promise<Record<string, LiveTwitchStreamInfo>> {
  const list = [...new Set(slugs.filter(Boolean).map((s) => s.toLowerCase()))];
  if (list.length === 0) return {};
  try {
    const res = await fetch(`/api/kick-live?slugs=${encodeURIComponent(list.join(','))}`);
    if (!res.ok) return {};
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return {};
    const data = await res.json();
    return (data.liveMap || {}) as Record<string, LiveTwitchStreamInfo>;
  } catch {
    return {};
  }
}

export async function fetchAllLolChampions(
  version: string,
  lang: 'ar' | 'en' = 'ar'
): Promise<DDragonChampionSummary[]> {
  const locale = lang === 'ar' ? 'ar_AE' : 'en_US';
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/champion.json`
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Object.values(json.data) as DDragonChampionSummary[];
  } catch {
    return [];
  }
}

export async function fetchChampionDetail(
  version: string,
  championId: string,
  lang: 'ar' | 'en' = 'ar'
): Promise<DDragonChampionDetail | null> {
  const locale = lang === 'ar' ? 'ar_AE' : 'en_US';
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/champion/${championId}.json`
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json.data[championId] as DDragonChampionDetail;
  } catch {
    return null;
  }
}

const ARABIC_ITEM_NAME_FIXES: Record<string, string> = {
  'قوة الثلاثوت': 'قوة الثالوث',
  'معيق الخطوات': 'حذاء السرعة',
  'قبعة موت رابدون': 'قبعة الموت رابدون',
  'تحية اللورد دومينيك': 'تحيات اللورد دومينيك',
};

export async function fetchAllItems(
  version: string,
  lang: 'ar' | 'en' = 'ar'
): Promise<Record<string, DDragonItemInfo>> {
  const locale = lang === 'ar' ? 'ar_AE' : 'en_US';
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/item.json`
    );
    if (!res.ok) return {};
    const json = await res.json();
    const data = (json.data || {}) as Record<string, DDragonItemInfo>;
    if (lang === 'ar') {
      for (const item of Object.values(data)) {
        if (item?.name && ARABIC_ITEM_NAME_FIXES[item.name]) {
          item.name = ARABIC_ITEM_NAME_FIXES[item.name];
        }
      }
    }
    return data;
  } catch {
    return {};
  }
}

export async function fetchAllRunes(
  version: string,
  lang: 'ar' | 'en' = 'ar'
): Promise<DDragonRuneTree[]> {
  const locale = lang === 'ar' ? 'ar_AE' : 'en_US';
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/runesReforged.json`
    );
    if (!res.ok) return [];
    return (await res.json()) as DDragonRuneTree[];
  } catch {
    return [];
  }
}

export function getDDragonRuneIcon(iconPath: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/${iconPath}`;
}

export async function fetchAllSummonerSpells(
  version: string,
  lang: 'ar' | 'en' = 'ar'
): Promise<DDragonSummonerSpell[]> {
  const locale = lang === 'ar' ? 'ar_AE' : 'en_US';
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/summoner.json`
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Object.values(json.data || {}) as DDragonSummonerSpell[];
  } catch {
    return [];
  }
}

export async function fetchAllValorantAgents(
  lang: 'ar' | 'en' = 'ar'
): Promise<ValorantApiAgent[]> {
  const locale = lang === 'ar' ? 'ar-AE' : 'en-US';
  try {
    const res = await fetch(
      `https://valorant-api.com/v1/agents?isPlayableCharacter=true&language=${locale}`
    );
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data || []) as ValorantApiAgent[];
  } catch {
    return [];
  }
}

export interface ValorantApiWeapon {
  uuid: string;
  displayName: string;
  category: string;
  displayIcon: string;
  shopData?: {
    cost: number;
    categoryText: string;
  };
  weaponStats?: {
    fireRate: number;
    magazineSize: number;
    reloadTimeSeconds: number;
    equipTimeSeconds?: number;
    firstBulletAccuracy?: number;
    wallPenetration: string;
    adsStats?: {
      zoomMultiplier: number;
      fireRate: number;
    };
    damageRanges: Array<{
      rangeStartMeters: number;
      rangeEndMeters: number;
      headDamage: number;
      bodyDamage: number;
      legDamage: number;
    }>;
  };
  skins?: Array<{
    uuid: string;
    displayName: string;
    displayIcon?: string;
    wallpaper?: string;
    chromas?: Array<{
      uuid: string;
      displayName: string;
      displayIcon?: string;
      fullRender?: string;
      swatch?: string;
    }>;
    levels?: Array<{
      uuid: string;
      displayName: string;
      levelItem?: string;
      displayIcon?: string;
      streamedVideo?: string;
    }>;
  }>;
}

export interface ValorantApiMap {
  uuid: string;
  displayName: string;
  tacticalDescription?: string;
  coordinates?: string;
  displayIcon?: string;
  listViewIcon?: string;
  splash: string;
  callouts?: Array<{
    regionName: string;
    superRegionName: string;
  }>;
}

export async function fetchValorantWeapons(
  lang: 'ar' | 'en' = 'ar'
): Promise<ValorantApiWeapon[]> {
  const locale = lang === 'ar' ? 'ar-AE' : 'en-US';
  try {
    const res = await fetch(`https://valorant-api.com/v1/weapons?language=${locale}`);
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data || []) as ValorantApiWeapon[];
  } catch {
    return [];
  }
}

export async function fetchValorantMaps(
  lang: 'ar' | 'en' = 'ar'
): Promise<ValorantApiMap[]> {
  const locale = lang === 'ar' ? 'ar-AE' : 'en-US';
  try {
    const res = await fetch(`https://valorant-api.com/v1/maps?language=${locale}`);
    if (!res.ok) return [];
    const json = await res.json();
    return ((json.data || []) as ValorantApiMap[]).filter(
      (m) => m.splash && !m.displayName.toLowerCase().includes('the range')
    );
  } catch {
    return [];
  }
}

export function getDDragonPassiveIcon(version: string, file: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/passive/${file}`;
}

export function getDDragonSpellIcon(version: string, file: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/spell/${file}`;
}

export function getDDragonChampSquare(version: string, champId: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${champId}.png`;
}

export function getDDragonSplash(champId: string, num = 0): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champId}_${num}.jpg`;
}

export function getDDragonLoadingPortrait(champId: string, num = 0): string {
  if (num === 0) return `/champs/${champId}.webp`;
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${champId}_${num}.jpg`;
}

export function getDDragonLoadingPortraitRemote(champId: string, num = 0): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${champId}_${num}.jpg`;
}

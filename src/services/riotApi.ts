import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { HIDE_LIVE_MATCHES } from '../utils/featureFlags';
import { MENA_CRESTS } from '../../menaCrests';

/** Team logos arrive from lolesports over plain http, which https pages block. */
// A supplied MENA crest wins over the feed's logo, so a team looks the same in a
// match row as it does on its own page.
const crestFor = (teamName?: string | null): string | undefined => {
  const slug = (teamName || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return slug ? MENA_CRESTS[slug] : undefined;
};

const secureLogo = (u?: string | null, teamName?: string | null): string | undefined =>
  crestFor(teamName) || (u ? u.replace(/^http:\/\//i, 'https://') : undefined);

export interface DDragonChampionSummary {
  id: string;
  key: string;
  name: string;
  /** Canonical English name, kept even when the UI is Arabic (for search). */
  nameEn?: string;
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
  /** Canonical English name, kept when the UI is Arabic (for search). */
  nameEn?: string;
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
  // Tournament id and region, so a curated tournament can pull its live prize,
  // region and status from the feed by event id.
  eventId?: string;
  region?: string;
}

const OFFICIAL_SCHEDULE_FALLBACK: LiveTournamentFeedItem[] = [
  {
    id: 'lol-lec-winter-2027',
    game: 'lol-pc',
    status: 'upcoming',
    title: 'LEC Winter 2027 — EMEA',
    dates: '2027-01-15 → 2027-03-14',
    // The 2027 Winter split has no curated results page yet. Keep the link on
    // the tournament hub instead of opening the unrelated 2026 season record.
    url: '/esports/tournaments/lol-pc',
  },
  {
    id: 'lol-worlds-2026',
    game: 'lol-pc',
    status: 'completed',
    title: 'League of Legends World Championship (Worlds 2026)',
    dates: '2026-10-15 → 2026-11-14',
    prize: 'US$5,000,000',
    url: '/esports/tournaments/lol-pc/lol-worlds-2026',
  },
  {
    id: 'val-champions-2026',
    game: 'valorant',
    status: 'completed',
    title: 'VALORANT Champions 2026 (Shanghai)',
    dates: '2026-09-24 → 2026-10-18',
    url: '/esports/tournaments/valorant/val-champions-2026',
  },
  {
    id: 'wr-super-2026',
    game: 'wild-rift',
    status: 'completed',
    title: 'Wild Rift Super League (WRL) 2025–2026',
    dates: '2026-02-01 → 2026-08-30',
    url: '/esports/tournaments/wild-rift/wr-super-2026',
  },
];

export async function fetchLiveTournamentsFeed(): Promise<LiveTournamentFeedItem[]> {
  const events: LiveTournamentFeedItem[] = [];

  // Read authenticated tournament data from the same-origin server endpoint.
  try {
    const apiRes = await fetch('/api/esports-tournaments', {
      signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(5000) : undefined,
    });
    if (apiRes.ok && (apiRes.headers.get('content-type') || '').includes('application/json')) {
      const json = (await apiRes.json()) as { events?: LiveTournamentFeedItem[] };
      if (Array.isArray(json.events) && json.events.length > 0) {
        events.push(...json.events);
      }
    }
  } catch {
    // Continue with the built-in tournament schedule.
  }

  // Ensure upcoming and Wild Rift tournaments remain available when the API is down.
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
  /** Arabic event name for the Arabic UI (the feed itself is English). */
  eventAr?: string;
  roundInfo?: string;
  roundInfoAr?: string;
  team1: string;
  team2: string;
  team1Logo?: string;
  team2Logo?: string;
  score1?: string;
  score2?: string;
  winnerIndex?: 1 | 2;
  timeLabel: string;
  /** ISO start time from the feed, when the source gave one. */
  startsAt?: string;
  mapInfo?: string;
  url: string;
  isToday?: boolean;
  source?: 'grid';
}

export interface EsportsMatchCenterData {
  live: EsportsMatchEntry[];
  upcoming: EsportsMatchEntry[];
  results: EsportsMatchEntry[];
  /** True when the live feed could not be read (curated fallbacks may still stand). */
  error?: boolean;
}

const cleanMatchEntry = (m: EsportsMatchEntry): EsportsMatchEntry => ({
  ...m,
  score1: m.score1 === undefined || m.score1 === null || String(m.score1) === 'undefined' || String(m.score1) === 'null' ? undefined : String(m.score1),
  score2: m.score2 === undefined || m.score2 === null || String(m.score2) === 'undefined' || String(m.score2) === 'null' ? undefined : String(m.score2),
  winnerIndex: m.winnerIndex === 1 || m.winnerIndex === 2 ? m.winnerIndex : undefined,
});

export async function fetchEsportsMatchCenter(): Promise<EsportsMatchCenterData> {
  const live: EsportsMatchEntry[] = [];
  const upcoming: EsportsMatchEntry[] = [];
  const results: EsportsMatchEntry[] = [];
  let feedError = false;

  // Fetch match data through the same-origin worker endpoint.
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
      if (Array.isArray(json.live)) live.push(...json.live.map(cleanMatchEntry));
      if (Array.isArray(json.upcoming)) upcoming.push(...json.upcoming.map(cleanMatchEntry));
      if (Array.isArray(json.results)) results.push(...json.results.map(cleanMatchEntry));
    } else {
      feedError = true;
    }
  } catch {
    feedError = true;
    // Curated results below keep the page useful when the worker is unavailable.
  }

  // Keep curated match results available when the worker is unavailable.

  // Fallback to verified TOURNAMENTS_DATA results when the worker is down and for Wild Rift
  const hasValResults = results.some((r) => r.game === 'valorant');
  const hasWrResults = results.some((r) => r.game === 'wild-rift');
  const hasLolResults = results.some((r) => r.game === 'lol-pc');
  for (const t of TOURNAMENTS_DATA) {
    if (t.teamAchievement) continue;
    if (t.game === 'valorant' && hasValResults) continue;
    if (t.game === 'wild-rift' && hasWrResults) continue;
    if (t.game === 'lol-pc' && hasLolResults) continue;

    if (t.matches && t.matches.length > 0) {
      for (const m of t.matches) {
        results.push({
          id: `tourn-res-${t.id}-${m.id}`,
          status: 'completed',
          game: t.game,
          event: t.nameEn,
          eventAr: t.nameAr,
          roundInfo: m.stageEn,
          roundInfoAr: m.stageAr,
          team1: m.team1,
          team2: m.team2,
          score1: m.score1 === undefined ? undefined : String(m.score1),
          score2: m.score2 === undefined ? undefined : String(m.score2),
          winnerIndex: m.winnerIndex,
          timeLabel: m.timeCairo ? `${m.date} ${m.timeCairo} EET` : m.date,
          url: `/esports/tournaments/${t.game}/${t.id}`,
        });
      }
    } else if (
      t.runnerUp &&
      // A tournament with several champions has no single final; joining the
      // winners ("Fnatic / Team Liquid / ...") as one team would read like a
      // real fixture with no score.
      !String(t.winner).includes(' / ') &&
      !String(t.runnerUp).includes(' / ')
    ) {
      const firstScore = t.score;
      results.push({
        id: `tourn-final-${t.id}`,
        status: 'completed',
        game: t.game,
        event: t.nameEn,
        eventAr: t.nameAr,
        roundInfo: 'Grand Final',
        roundInfoAr: 'النهائي',
        team1: t.winner,
        team2: t.runnerUp,
        team1Logo: secureLogo(t.winnerLogo, t.winner),
        score1: firstScore ? firstScore.split('-')[0]?.trim() : undefined,
        score2: firstScore ? firstScore.split('-')[1]?.trim() : undefined,
        winnerIndex: 1,
        timeLabel: t.year,
        url: `/esports/tournaments/${t.game}/${t.id}`,
      });
    }
  }

  return { live: HIDE_LIVE_MATCHES ? [] : live, upcoming, results, error: feedError };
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
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<DDragonChampionSummary[]> {
  const locale = lang !== 'en' ? 'ar_AE' : 'en_US';
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/champion.json`
    );
    if (!res.ok) return [];
    const json = await res.json();
    const champions = Object.values(json.data) as DDragonChampionSummary[];
    if (locale === 'en_US') return champions.map((c) => ({ ...c, nameEn: c.name }));
    // Also fetch the English list so searching "Wukong" works while the UI
    // shows "ووكونغ". Failures are non-fatal: the Arabic list still works.
    const enRes = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`
    );
    if (!enRes.ok) return champions;
    const enJson = await enRes.json();
    const enById = enJson.data as Record<string, { name?: string }>;
    return champions.map((c) => ({ ...c, nameEn: enById[c.id]?.name || c.name }));
  } catch {
    return [];
  }
}

export async function fetchChampionDetail(
  version: string,
  championId: string,
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<DDragonChampionDetail | null> {
  const locale = lang !== 'en' ? 'ar_AE' : 'en_US';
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
  'معيق الخطوات': 'كاسر الخطى (Stridebreaker)',
  'قبعة موت رابدون': 'قبعة الموت رابدون',
  'تحية اللورد دومينيك': 'تحيات اللورد دومينيك',
};

export async function fetchAllItems(
  version: string,
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<Record<string, DDragonItemInfo>> {
  const locale = lang !== 'en' ? 'ar_AE' : 'en_US';
  try {
    const [res, enRes] = await Promise.all([
      fetch(`https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/item.json`),
      lang !== 'en'
        ? fetch(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`).catch(() => null)
        : Promise.resolve(null),
    ]);
    if (!res.ok) return {};
    const json = await res.json();
    const data = (json.data || {}) as Record<string, DDragonItemInfo>;
    if (lang !== 'en') {
      let enData: Record<string, { name?: string }> | null = null;
      if (enRes && enRes.ok) {
        try {
          enData = ((await enRes.json()).data || {}) as Record<string, { name?: string }>;
        } catch {
          enData = null;
        }
      }
      for (const [id, item] of Object.entries(data)) {
        if (item?.name && ARABIC_ITEM_NAME_FIXES[item.name]) {
          item.name = ARABIC_ITEM_NAME_FIXES[item.name];
        }
        const enName = enData?.[id]?.name;
        if (enName) item.nameEn = enName;
      }
    }
    return data;
  } catch {
    return {};
  }
}

export async function fetchAllRunes(
  version: string,
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<DDragonRuneTree[]> {
  const locale = lang !== 'en' ? 'ar_AE' : 'en_US';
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
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<DDragonSummonerSpell[]> {
  const locale = lang !== 'en' ? 'ar_AE' : 'en_US';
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
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<ValorantApiAgent[]> {
  const locale = lang !== 'en' ? 'ar-AE' : 'en-US';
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
  /** Canonical English name, kept when the UI is Arabic (for search). */
  displayNameEn?: string;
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
  /** Canonical English name, kept when the UI is Arabic (for search). */
  displayNameEn?: string;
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
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<ValorantApiWeapon[]> {
  const locale = lang !== 'en' ? 'ar-AE' : 'en-US';
  try {
    const [res, enRes] = await Promise.all([
      fetch(`https://valorant-api.com/v1/weapons?language=${locale}`),
      lang !== 'en'
        ? fetch('https://valorant-api.com/v1/weapons?language=en-US').catch(() => null)
        : Promise.resolve(null),
    ]);
    if (!res.ok) return [];
    const json = await res.json();
    const data = (json.data || []) as ValorantApiWeapon[];
    if (enRes && enRes.ok) {
      try {
        const enJson = await enRes.json();
        const enById = new Map(
          ((enJson.data || []) as ValorantApiWeapon[]).map((w) => [w.uuid, w.displayName])
        );
        for (const w of data) w.displayNameEn = enById.get(w.uuid);
      } catch {
        // English names are only used for search; the page still works without them.
      }
    }
    return data;
  } catch {
    return [];
  }
}

export async function fetchValorantMaps(
  lang: 'ar' | 'en' | 'eg' = 'ar'
): Promise<ValorantApiMap[]> {
  const locale = lang !== 'en' ? 'ar-AE' : 'en-US';
  try {
    const [res, enRes] = await Promise.all([
      fetch(`https://valorant-api.com/v1/maps?language=${locale}`),
      lang !== 'en'
        ? fetch('https://valorant-api.com/v1/maps?language=en-US').catch(() => null)
        : Promise.resolve(null),
    ]);
    if (!res.ok) return [];
    const json = await res.json();
    const data = (json.data || []) as ValorantApiMap[];
    if (enRes && enRes.ok) {
      try {
        const enJson = await enRes.json();
        const enById = new Map(
          ((enJson.data || []) as ValorantApiMap[]).map((m) => [m.uuid, m.displayName])
        );
        for (const m of data) m.displayNameEn = enById.get(m.uuid);
      } catch {
        // English names are only used for search; the page still works without them.
      }
    }
    // The Range is localized ("ميدان الرماية") in Arabic, so filter on the
    // canonical English name when we have it.
    return data.filter(
      (m) => m.splash && !(m.displayNameEn || m.displayName).toLowerCase().includes('the range')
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

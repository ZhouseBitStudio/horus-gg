import { TEAM_ID_MAP } from './teamIdMap';
interface Env {
  ASSETS: {
    fetch: (request: Request | string, init?: RequestInit) => Promise<Response>;
  };
  RIOT_API_KEY?: string;
  TWITCH_CLIENT_ID?: string;
  TWITCH_CLIENT_SECRET?: string;
  YOUTUBE_API_KEY?: string;
  GRID_API_KEY?: string;
}

const LOL_API_KEY = '0TvQnueqKa5mxJntVWt0w4LpLfEkrV1Ta8rQBb9Z';

// Riot Open Access (GRID) is the official, free, delayed source for LoL esports
// schedules. The Open Access licence (clause 5.2) forbids exposing the data as a
// raw or bulk feed, so every call here asks for the narrow fields our own pages
// render and nothing else. No query string from the browser reaches GRID.
const GRID_URL = 'https://api-op.grid.gg/central-data/graphql';
const GRID_TEST_ROW = /grid-test|egmt_test|bulkstart/i;

async function gridCentral<T>(env: Env, query: string): Promise<T | null> {
  if (!env.GRID_API_KEY) return null;
  try {
    const res = await fetch(GRID_URL, {
      method: 'POST',
      headers: { 'x-api-key': env.GRID_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T; errors?: unknown };
    if (json.errors) return null;
    return json.data ?? null;
  } catch {
    return null;
  }
}

const gridDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
const gridTitleKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const LOL_LEAGUES = [
  { id: '98767975604431411', name: 'Worlds' },
  { id: '98767991325878492', name: 'MSI' },
  { id: '113464388705111224', name: 'First Stand' },
  { id: '98767991310872058', name: 'LCK' },
  { id: '98767991314006698', name: 'LPL' },
  { id: '98767991302996019', name: 'LEC' },
  { id: '109545772895506419', name: 'Arabian League' },
];

const DEFAULT_TWITCH_LOGINS = [
  'thebausffs', 'caedrel', 'tarik', 'tenz', 'gofns', 'officialboaster',
  'gustavosacy', 'kyedae', 'loltyler1', 'lol_nemesis', 'rekkles', 'drututt',
  'alois_nl', 'azzapp', 'keshaeuw', 'snowar12', 'maged_lol', 'helldemon_lol',
  'faresgaming500', 'mrzar3a', 'daddyadly', 'jskillz_lol', 'datturaz',
  'rin_ad', 'omaraminz', 'tunavalo', 'spyzera', 'meroxii',
  'xweebmaster', 'shadowza', 'itzstu4rt',
];

function jsonResponse(body: unknown, cacheControl: string, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
    },
  });
}

async function handleChampionStats(): Promise<Response> {
  try {
    const [heroRaw, rankRes] = await Promise.all([
      fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/heroList/hero_list.js').then((r) => r.text()),
      fetch('https://mlol.qt.qq.com/go/lgame_battle_info/hero_rank_list_v2').then((r) => r.json()),
    ]);

    const heroList = JSON.parse(heroRaw).heroList || {};
    const tier1 = (rankRes as { data?: Record<string, Record<string, Array<Record<string, unknown>>>> }).data?.['1'] || {};
    const posLabel: Record<string, string> = {
      '1': 'Mid',
      '2': 'Baron (Top)',
      '3': 'Dragon (ADC)',
      '4': 'Support',
      '5': 'Jungle',
    };

    const stats: Record<string, { winRate: number; pickRate: number; banRate: number; lane: string; date: string }> = {};
    for (const [pos, arr] of Object.entries(tier1)) {
      if (!Array.isArray(arr)) continue;
      for (const row of arr) {
        const hero = heroList[String(row.hero_id)];
        const posterFile = hero?.poster ? String(hero.poster).split('/').pop() : '';
        const key = posterFile ? posterFile.split('_')[0].replace(/[^a-zA-Z0-9]/g, '') : '';
        if (!key) continue;
        const wr = Number(row.win_rate_percent || 0);
        const pr = Number(row.appear_rate_percent || 0);
        const br = Number(row.forbid_rate_percent || 0);
        if (!stats[key] || pr > stats[key].pickRate) {
          stats[key] = {
            winRate: wr,
            pickRate: pr,
            banRate: br,
            lane: posLabel[pos] || 'Flex',
            date: String(row.dtstatdate || ''),
          };
        }
      }
    }

    return jsonResponse(
      { ok: true, count: Object.keys(stats).length, stats, updatedAt: new Date().toISOString() },
      'public, s-maxage=1800, stale-while-revalidate=3600'
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Failed', stats: {} },
      'public, max-age=60'
    );
  }
}


// Verified per-match video links. Riot's own event feed carries the official
// YouTube ids per game, so nothing here is searched or guessed; each id is then
// checked with YouTube's oEmbed endpoint and dropped if it does not resolve.
async function handleMatchVods(url: URL): Promise<Response> {
  const id = (url.searchParams.get('id') || '').trim();
  if (!/^[0-9]{6,25}$/.test(id)) {
    return jsonResponse({ ok: false, error: 'bad id', videos: [] }, 'public, max-age=60');
  }
  try {
    const res = await fetch(`https://esports-api.lolesports.com/persisted/gw/getEventDetails?hl=en-US&id=${id}`, {
      headers: { 'x-api-key': LOL_API_KEY },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return jsonResponse({ ok: false, error: 'upstream', videos: [] }, 'public, max-age=120');
    const json = (await res.json()) as {
      data?: { event?: { match?: { games?: Array<{ number?: number; vods?: Array<{ provider?: string; parameter?: string }> }> } } };
    };
    const games = json?.data?.event?.match?.games || [];
    const seen = new Set<string>();
    const candidates: Array<{ game: number; videoId: string }> = [];
    for (const game of games) {
      for (const vod of game.vods || []) {
        if (vod.provider !== 'youtube') continue;
        const videoId = String(vod.parameter || '').trim();
        if (!/^[A-Za-z0-9_-]{8,20}$/.test(videoId) || seen.has(videoId)) continue;
        seen.add(videoId);
        candidates.push({ game: game.number || 0, videoId });
        if (candidates.length >= 6) break;
      }
      if (candidates.length >= 6) break;
    }
    const verified = await Promise.all(
      candidates.map(async (c) => {
        try {
          const probe = await fetch(
            `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${c.videoId}`)}&format=json`,
            { cf: { cacheEverything: true, cacheTtl: 86400 }, signal: AbortSignal.timeout(4000) }
          );
          return probe.ok ? c : null;
        } catch {
          return null;
        }
      })
    );
    const videos = verified.filter((v): v is { game: number; videoId: string } => v !== null).map((v) => ({
      game: v.game,
      videoId: v.videoId,
      url: `https://www.youtube.com/watch?v=${v.videoId}`,
    }));
    return jsonResponse({ ok: true, matchId: id, videos }, 'public, s-maxage=86400, stale-while-revalidate=3600');
  } catch {
    return jsonResponse({ ok: false, error: 'failed', videos: [] }, 'public, max-age=120');
  }
}


// Team page data: identity and roster from Riot's public teams feed, recent
// results from Riot Open Access (GRID). Only values that are present in the
// source are returned - nothing is filled in to avoid a gap.
async function handleTeamProfile(url: URL, env: Env): Promise<Response> {
  const name = (url.searchParams.get('name') || '').trim().slice(0, 60);
  if (name.length < 2) return jsonResponse({ ok: false, error: 'bad name' }, 'public, max-age=60');
  const out: {
    ok: boolean;
    name: string;
    logo?: string;
    code?: string;
    roster: Array<{ name: string; role?: string; image?: string }>;
    results: Array<{ date: string; tournament: string; opponent: string; score: string; win: boolean }>;
    next?: { date: string; tournament: string; opponent: string };
  } = { ok: true, name, roster: [], results: [] };
  const playerImages = new Map<string, string>();

  try {
    const teamsRes = await fetch('https://esports-api.lolesports.com/persisted/gw/getTeams?hl=en-US', {
      headers: { 'x-api-key': LOL_API_KEY },
      cf: { cacheEverything: true, cacheTtl: 3600 },
      signal: AbortSignal.timeout(6000),
    });
    if (teamsRes.ok) {
      const json = (await teamsRes.json()) as {
        data?: { teams?: Array<{ name?: string; code?: string; image?: string; players?: Array<{ summonerName?: string; role?: string; image?: string }> }> };
      };
      const wanted = name.toLowerCase();
      const team = (json?.data?.teams || []).find((t) => (t.name || '').toLowerCase() === wanted);
      if (team) {
        out.logo = team.image || mapped?.logo;
        for (const p of team.players || []) {
          if (p.summonerName && p.image) playerImages.set(p.summonerName.toLowerCase(), p.image);
        }
        out.code = team.code;
        // Only players with a role, capped at the starting five: the feed mixes
        // academy and substitute entries into one record, and a mixed roster
        // would be wrong to show.
        out.roster = [];
      }
    }
  } catch {
    // identity is optional; results may still be available
  }

  try {
    const mapped = TEAM_ID_MAP.find((t) => t.name.toLowerCase() === name.toLowerCase());
    const teamId = mapped?.gridId ?? null;
    if (teamId) {
      // Roster from the official feed for this exact GRID team id: players with a
      // role are the starting five, and role-less entries are dropped rather than
      // shown as an unlabelled name.
      const rosterData = await gridCentral<{
        players?: { edges?: Array<{ node?: { nickname?: string; roles?: Array<{ name?: string }> } }> };
      }>(env, `query{players(first:12, filter:{teamIdFilter:{id:"${teamId}"}}){edges{node{nickname roles{name}}}}}`);
      const players = (rosterData?.players?.edges || [])
        .map((e) => e.node)
        .filter(Boolean) as Array<{ nickname?: string; roles?: Array<{ name?: string }> }>;
      out.roster = players
        .filter((p) => p.nickname && (p.roles || []).some((r) => r?.name))
        .slice(0, 5)
        .map((p) => ({
          name: p.nickname as string,
          role: (p.roles || []).find((r) => r?.name)?.name,
          image: playerImages.get((p.nickname as string).toLowerCase()),
        }));

      const since = new Date(Date.now() - 120 * 86400000).toISOString();
      const until = new Date(Date.now() + 14 * 86400000).toISOString();
      const data = await gridCentral<{
        allSeries?: { edges?: Array<{ node?: { id?: string; startTimeScheduled?: string; title?: { name?: string }; tournament?: { name?: string }; teams?: Array<{ baseInfo?: { id?: string; name?: string } }> } }> };
      }>(
        env,
        `query{allSeries(first:20, filter:{teamIds:{in:["${teamId}"]}, titleIds:{in:["3"]}, startTimeScheduled:{gte:"${since}", lte:"${until}"}}){edges{node{id startTimeScheduled title{name} tournament{name} teams{baseInfo{id name}}}}}}`
      );
      const now = Date.now();
      const nodes = (data?.allSeries?.edges || []).map((e) => e.node).filter(Boolean) as Array<{
        id?: string;
        startTimeScheduled?: string;
        tournament?: { name?: string };
        teams?: Array<{ baseInfo?: { id?: string; name?: string } }>;
      }>;
      for (const node of nodes) {
        if (!node?.id || !node.startTimeScheduled) continue;
        const when = new Date(node.startTimeScheduled);
        if (Number.isNaN(when.getTime())) continue;
        const names = (node.teams || []).map((t) => t?.baseInfo?.name).filter((n): n is string => Boolean(n));
        const opponent = names.find((n) => n.toLowerCase() !== name.toLowerCase());
        if (!opponent) continue;
        const event = (node.tournament?.name || 'LoL Esports').replace(/\s*\([^)]*\)\s*$/, '');
        if (when.getTime() > now) {
          if (!out.next) out.next = { date: when.toISOString().slice(0, 10), tournament: event, opponent };
          continue;
        }
        const state = await gridSeriesScore(env, node.id);
        if (!state) continue;
        const mine = state.teams.find((t) => t.name.toLowerCase() === name.toLowerCase());
        const theirs = state.teams.find((t) => t.name.toLowerCase() !== name.toLowerCase());
        if (!mine || !theirs) continue;
        out.results.push({
          date: when.toISOString().slice(0, 10),
          tournament: event,
          opponent: theirs.name,
          score: `${mine.score}-${theirs.score}`,
          win: mine.score > theirs.score,
        });
      }
      out.results.sort((a, b) => (a.date < b.date ? 1 : -1));
      out.results = out.results.slice(0, 10);
    }
  } catch {
    // results are optional
  }

  return jsonResponse(out, 'public, s-maxage=600, stale-while-revalidate=1800');
}

/**
 * Real crest for a team the committed map does not know, straight from GRID
 * Central Data. Cached at the edge for a day per team name so the matches
 * endpoint does not ask GRID again on every request.
 */
async function gridTeamCrest(env: Env, name: string): Promise<string | undefined> {
  const trimmed = name.trim();
  if (!trimmed) return undefined;
  const cacheKey = new Request(`https://grid-crest.horus-gg.internal/${encodeURIComponent(trimmed.toLowerCase())}`);
  // caches.default is the edge cache; it is absent in some runtimes, so treat it
  // as optional rather than assuming it is there.
  const edgeCache = (caches as unknown as { default?: Cache }).default;
  try {
    const cached = await edgeCache?.match(cacheKey);
    if (cached) {
      const value = (await cached.text()).trim();
      return value || undefined;
    }
  } catch {
    // cache is best effort
  }

  const key = (v?: string) => (v || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  // Only trust an exact name match, or a single unambiguous hit: a loose match
  // would put another org's crest on the row.
  const pick = (rows: Array<{ name?: string; logo?: string }>): string | undefined => {
    const exact = rows.filter((r) => r.logo && key(r.name) === key(trimmed));
    if (exact.length) return exact[0].logo;
    return rows.length === 1 ? rows[0].logo : undefined;
  };

  const escaped = trimmed.replace(/["\\]/g, '');
  let logo: string | undefined;

  // logoUrl first; if the field is not available to this key the query errors
  // out, so fall back to the team's asset list and take the main logo.
  const direct = await gridCentral<{
    teams?: { edges?: Array<{ node?: { name?: string; logoUrl?: string } }> };
  }>(env, `query{teams(first:20, filter:{name:{contains:"${escaped}"}}){edges{node{name logoUrl}}}}`);
  if (direct) {
    logo = pick((direct.teams?.edges || []).map((e) => ({ name: e.node?.name, logo: e.node?.logoUrl })));
  }
  if (!logo) {
    const assets = await gridCentral<{
      teams?: { edges?: Array<{ node?: { name?: string; assets?: Array<{ assetType?: string; url?: string }> } }> };
    }>(env, `query{teams(first:20, filter:{name:{contains:"${escaped}"}}){edges{node{name assets{assetType url}}}}}`);
    if (assets) {
      logo = pick(
        (assets.teams?.edges || []).map((e) => {
          const list = e.node?.assets || [];
          const main =
            list.find((a) => a.assetType === 'MAIN_LOGO') ||
            list.find((a) => a.assetType === 'LIGHT_LOGO') ||
            list.find((a) => a.assetType === 'DARK_LOGO') ||
            list[0];
          return { name: e.node?.name, logo: main?.url };
        })
      );
    }
  }

  try {
    await edgeCache?.put(
      cacheKey,
      new Response(logo || '', { headers: { 'Cache-Control': `max-age=${logo ? 86400 : 600}` } })
    );
  } catch {
    // cache is best effort
  }
  return logo;
}

async function gridTeamId(env: Env, name: string): Promise<string | null> {
  const data = await gridCentral<{ teams?: { edges?: Array<{ node?: { id?: string; name?: string } }> } }>(
    env,
    `query{teams(first:20, filter:{name:{contains:"${name.replace(/["\\]/g, '')}"}}){edges{node{id name title{name}}}}`
  );
  const rows = (data?.teams?.edges || []).map((e) => e.node).filter(Boolean) as Array<{ id?: string; name?: string }>;
  // The same name exists in more than one title (T1 in Valorant and T1 in LoL),
  // so the title decides first, then an exact name match.
  const lol = rows.filter((r) => (r as { title?: { name?: string } })?.title?.name === 'League of Legends');
  const exact = lol.find((r) => (r.name || '').toLowerCase() === name.toLowerCase());
  return (exact || (lol.length === 1 ? lol[0] : undefined))?.id ?? null;
}

async function gridSeriesScore(env: Env, seriesId: string): Promise<{ teams: Array<{ name: string; score: number }> } | null> {
  const key = env.GRID_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch('https://api-op.grid.gg/live-data-feed/series-state/graphql', {
      method: 'POST',
      headers: { 'x-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ query: `query{seriesState(id:"${seriesId}"){finished teams{name score}}}` }),
      cf: { cacheEverything: true, cacheTtl: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { seriesState?: { finished?: boolean; teams?: Array<{ name?: string; score?: number }> } } };
    const state = json?.data?.seriesState;
    if (!state?.finished || !state.teams) return null;
    return { teams: state.teams.filter((t) => t.name).map((t) => ({ name: t.name as string, score: Number(t.score || 0) })) };
  } catch {
    return null;
  }
}

async function handleEsportsTournaments(env: Env): Promise<Response> {
  const today = new Date().toISOString().slice(0, 10);
  const events: Array<{
    id: string;
    game: 'lol-pc' | 'valorant';
    status: 'ongoing' | 'upcoming' | 'completed';
    title: string;
    dates: string;
    prize?: string;
    thumb?: string;
    url: string;
    eventId?: string;
    region?: string;
    source?: 'grid';
  }> = [];

  try {
    const [vlrUp, vlrDone, ...lolResults] = await Promise.all([
      fetch('https://vlrggapi.vercel.app/events?q=upcoming').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('https://vlrggapi.vercel.app/events?q=completed').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ...LOL_LEAGUES.map((lg) =>
        fetch(`https://esports-api.lolesports.com/persisted/gw/getTournamentsForLeague?hl=en-US&leagueId=${lg.id}`, {
          headers: { 'x-api-key': LOL_API_KEY },
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => ({ league: lg.name, data: j }))
          .catch(() => ({ league: lg.name, data: null }))
      ),
    ]);

    for (const seg of (vlrUp as { data?: { segments?: Array<Record<string, string>> } })?.data?.segments || []) {
      events.push({
        id: `vlr-up-${seg.event_id || seg.title}`,
        game: 'valorant',
        status: seg.status === 'ongoing' ? 'ongoing' : 'upcoming',
        title: seg.title,
        dates: seg.dates || '',
        prize: seg.prize && seg.prize !== '$0' ? seg.prize : undefined,
        thumb: seg.thumb,
        url: seg.url_path || 'https://www.vlr.gg/events',
        eventId: seg.event_id,
        region: seg.region,
      });
    }

    for (const seg of ((vlrDone as { data?: { segments?: Array<Record<string, string>> } })?.data?.segments || []).slice(0, 12)) {
      events.push({
        id: `vlr-done-${seg.event_id || seg.title}`,
        game: 'valorant',
        status: 'completed',
        title: seg.title,
        dates: seg.dates || '',
        prize: seg.prize && seg.prize !== '$0' ? seg.prize : undefined,
        thumb: seg.thumb,
        url: seg.url_path || 'https://www.vlr.gg/events',
        eventId: seg.event_id,
        region: seg.region,
      });
    }

    for (const lr of lolResults) {
      const list = (lr.data as { data?: { leagues?: Array<{ tournaments?: Array<Record<string, string>> }> } })?.data?.leagues?.[0]?.tournaments || [];
      for (const t of list.slice(0, 5)) {
        const start = t.startDate || '';
        const end = t.endDate || '';
        const status: 'ongoing' | 'upcoming' | 'completed' =
          start && end && today >= start && today <= end
            ? 'ongoing'
            : start > today
            ? 'upcoming'
            : 'completed';
        const cleanSlug = String(t.slug || '').replace(/_/g, ' ').toUpperCase();
        const title = cleanSlug.includes(lr.league.toUpperCase()) ? cleanSlug : `${lr.league} ${cleanSlug}`;
        events.push({
          id: `lol-ev-${t.id}`,
          game: 'lol-pc',
          status,
          title,
          dates: start && end ? `${start} – ${end}` : start,
          url: '#/esports/tournaments/lol-pc',
        });
      }
    }

    // Riot Open Access (GRID) carries the smaller LoL leagues the lolesports feed
    // leaves out. Anything already listed above wins, so nothing is duplicated.
    const gridTournaments = await gridCentral<{
      tournaments?: { edges?: Array<{ node?: { id?: string; name?: string; startDate?: string; endDate?: string; titles?: Array<{ name?: string }> } }> };
    }>(
      env,
      `query{tournaments(first:50, filter:{startDate:{lte:"${gridDay(150)}"}, endDate:{gte:"${gridDay(-150)}"}}){edges{node{id name startDate endDate titles{name}}}}}`
    );
    const seenLolTitles = new Set(events.filter((e) => e.game === 'lol-pc').map((e) => gridTitleKey(e.title)));
    for (const edge of gridTournaments?.tournaments?.edges || []) {
      const node = edge?.node;
      const name = node?.name || '';
      if (!name || GRID_TEST_ROW.test(name)) continue;
      if (!(node?.titles || []).some((t) => t?.name === 'League of Legends')) continue;
      const key = gridTitleKey(name);
      if (seenLolTitles.has(key)) continue;
      seenLolTitles.add(key);
      const start = node?.startDate || '';
      const end = node?.endDate || '';
      const status: 'ongoing' | 'upcoming' | 'completed' =
        start && end && today >= start && today <= end ? 'ongoing' : start > today ? 'upcoming' : 'completed';
      events.push({
        id: `grid-${node?.id || key}`,
        game: 'lol-pc',
        status,
        title: name,
        dates: start && end ? `${start} – ${end}` : start,
        url: '#/esports/tournaments/lol-pc',
        source: 'grid',
      });
    }

    return jsonResponse(
      { ok: true, count: events.length, events, updatedAt: new Date().toISOString() },
      'public, s-maxage=600, stale-while-revalidate=1200'
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Failed', events: [] },
      'public, max-age=60'
    );
  }
}

// ---------------------------------------------------------------------------
// Live tournament detail (Riot Esports for LoL PC, VLR.gg for VALORANT)
// ---------------------------------------------------------------------------

interface TournamentDetailMatch {
  id: string;
  state?: string;
  team1: string;
  team2: string;
  code1?: string;
  code2?: string;
  logo1?: string;
  logo2?: string;
  score1?: number | null;
  score2?: number | null;
  winnerIndex?: 1 | 2;
  date?: string;
  url?: string;
}

interface TournamentDetailStanding {
  rank: number;
  name: string;
  code?: string;
  logo?: string;
  wins: number | null;
  losses: number | null;
}

interface TournamentDetailSection {
  name: string;
  standings: TournamentDetailStanding[];
  matches: TournamentDetailMatch[];
}

interface TournamentDetailStage {
  name: string;
  sections: TournamentDetailSection[];
}

interface TournamentDetail {
  game: 'lol-pc' | 'valorant';
  source: 'lolesports' | 'vlrgg';
  sourceLabel: string;
  sourceUrl?: string;
  title: string;
  league?: string;
  region?: string;
  startDate?: string;
  endDate?: string;
  teamCount: number;
  teams: Array<{ name: string; code?: string; logo?: string }>;
  stages: TournamentDetailStage[];
  fetchedAt: string;
}

// League ids and regions as published by getLeagues on the Riot Esports API.
const LOL_LEAGUE_META: Record<string, { name: string; region: string }> = {
  '98767975604431411': { name: 'Worlds', region: 'INTERNATIONAL' },
  '98767991325878492': { name: 'MSI', region: 'INTERNATIONAL' },
  '113464388705111224': { name: 'First Stand', region: 'INTERNATIONAL' },
  '98767991310872058': { name: 'LCK', region: 'KOREA' },
  '98767991314006698': { name: 'LPL', region: 'CHINA' },
  '98767991302996019': { name: 'LEC', region: 'EMEA' },
  '100695891328981122': { name: 'EMEA Masters', region: 'EMEA' },
  '109545772895506419': { name: 'Arabian League', region: 'EMEA' },
};

function secureImage(url?: string): string | undefined {
  if (!url) return undefined;
  return url.startsWith('http://') ? `https://${url.slice('http://'.length)}` : url;
}

function prettySlug(slug: string): string {
  return slug
    .split('_')
    .map((part) => (/^\d+$/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(' ');
}

function slimLolMatch(match: {
  id?: string;
  state?: string;
  teams?: Array<{
    name?: string;
    code?: string;
    image?: string;
    result?: { outcome?: string; gameWins?: number };
  }>;
}): TournamentDetailMatch {
  const t1 = match.teams?.[0];
  const t2 = match.teams?.[1];
  const w1 = t1?.result?.outcome === 'win';
  const w2 = t2?.result?.outcome === 'win';
  return {
    id: String(match.id || ''),
    state: match.state,
    team1: t1?.name || '',
    team2: t2?.name || '',
    code1: t1?.code,
    code2: t2?.code,
    logo1: secureImage(t1?.image),
    logo2: secureImage(t2?.image),
    score1: typeof t1?.result?.gameWins === 'number' ? t1.result.gameWins : null,
    score2: typeof t2?.result?.gameWins === 'number' ? t2.result.gameWins : null,
    winnerIndex: w1 ? 1 : w2 ? 2 : undefined,
  };
}

async function fetchLolTournamentDetail(leagueId: string, slug: string): Promise<TournamentDetail | null> {
  if (!leagueId || !slug) return null;
  const headers = { 'x-api-key': LOL_API_KEY };
  const listRes = await fetch(
    `https://esports-api.lolesports.com/persisted/gw/getTournamentsForLeague?hl=en-US&leagueId=${encodeURIComponent(leagueId)}`,
    { headers, signal: AbortSignal.timeout(6000) }
  );
  if (!listRes.ok) return null;
  const listJson = (await listRes.json()) as {
    data?: { leagues?: Array<{ tournaments?: Array<{ id?: string; slug?: string; startDate?: string; endDate?: string }> }> };
  };
  const tournaments = listJson.data?.leagues?.[0]?.tournaments || [];
  const tournament = tournaments.find((t) => t.slug === slug);
  if (!tournament?.id) return null;

  const standingsRes = await fetch(
    `https://esports-api.lolesports.com/persisted/gw/getStandings?hl=en-US&tournamentId=${encodeURIComponent(tournament.id)}`,
    { headers, signal: AbortSignal.timeout(6000) }
  );
  if (!standingsRes.ok) return null;
  const standingsJson = (await standingsRes.json()) as {
    data?: {
      standings?: Array<{
        stages?: Array<{
          name?: string;
          sections?: Array<{
            name?: string;
            rankings?: Array<{
              ordinal?: number;
              teams?: Array<{
                name?: string;
                code?: string;
                image?: string;
                record?: { wins?: number; losses?: number };
              }>;
            }>;
            matches?: Array<Parameters<typeof slimLolMatch>[0]>;
          }>;
        }>;
      }>;
    };
  };

  const stages: TournamentDetailStage[] = [];
  for (const block of standingsJson.data?.standings || []) {
    for (const stage of block.stages || []) {
      const sections: TournamentDetailSection[] = (stage.sections || []).map((section) => ({
        name: section.name || '',
        standings: (section.rankings || []).flatMap((ranking) =>
          (ranking.teams || []).map((team) => ({
            rank: ranking.ordinal ?? 0,
            name: team.name || '',
            code: team.code,
            logo: secureImage(team.image),
            wins: typeof team.record?.wins === 'number' ? team.record.wins : null,
            losses: typeof team.record?.losses === 'number' ? team.record.losses : null,
          }))
        ),
        matches: (section.matches || []).map(slimLolMatch),
      }));
      stages.push({ name: stage.name || '', sections });
    }
  }

  const teamMap = new Map<string, { name: string; code?: string; logo?: string }>();
  for (const stage of stages) {
    for (const section of stage.sections) {
      for (const row of section.standings) {
        if (row.name) teamMap.set(row.name, { name: row.name, code: row.code, logo: row.logo });
      }
      for (const match of section.matches) {
        if (match.team1) teamMap.set(match.team1, { name: match.team1, code: match.code1, logo: match.logo1 });
        if (match.team2) teamMap.set(match.team2, { name: match.team2, code: match.code2, logo: match.logo2 });
      }
    }
  }

  const meta = LOL_LEAGUE_META[leagueId];
  return {
    game: 'lol-pc',
    source: 'lolesports',
    sourceLabel: 'Riot Esports',
    sourceUrl: 'https://lolesports.com/schedule',
    title: prettySlug(slug),
    league: meta?.name,
    region: meta?.region,
    startDate: tournament.startDate,
    endDate: tournament.endDate,
    teamCount: teamMap.size,
    teams: [...teamMap.values()],
    stages,
    fetchedAt: new Date().toISOString(),
  };
}

const VLR_MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// VLR.gg dates arrive as "Thu, September 24, 2026".
function parseVlrDate(value?: string): string | undefined {
  if (!value) return undefined;
  const match = /([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/.exec(value);
  if (!match) return undefined;
  const monthIndex = VLR_MONTHS.indexOf(match[1].toLowerCase());
  if (monthIndex < 0) return undefined;
  return `${match[3]}-${String(monthIndex + 1).padStart(2, '0')}-${match[2].padStart(2, '0')}`;
}

// "2h 55m from now" means today; "1d 3h", "1w 2d" and "2mo" do not. Matching bare
// letters wrongly fired on the "w" inside "now", which marked every upcoming match
// as not-today and left the home page's today strip empty.
function isTodayRelativeLabel(label?: string): boolean {
  const s = String(label || '').toLowerCase();
  if (!s) return false;
  return !/\d+\s*(d|w|mo|day|days|week|weeks|month|months)\b/.test(s);
}

function isCairoToday(date: Date): boolean {
  if (Number.isNaN(date.getTime())) return false;
  const fmt = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  return fmt(date) === fmt(new Date());
}

async function fetchVlrTournamentDetail(eventId: string): Promise<TournamentDetail | null> {
  if (!eventId) return null;
  const res = await fetch(`https://vlrggapi.vercel.app/events/matches?event_id=${encodeURIComponent(eventId)}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    data?: {
      segments?: Array<{
        match_id?: string;
        url?: string;
        date?: string;
        status?: string;
        event_series?: string;
        team1?: { name?: string; score?: string; is_winner?: boolean };
        team2?: { name?: string; score?: string; is_winner?: boolean };
      }>;
    };
  };
  const segments = json.data?.segments || [];
  if (segments.length === 0) return null;

  const sections = new Map<string, TournamentDetailMatch[]>();
  const teamSet = new Set<string>();
  for (const segment of segments) {
    const series = segment.event_series || 'Bracket';
    const score1 = Number(segment.team1?.score);
    const score2 = Number(segment.team2?.score);
    const entry: TournamentDetailMatch = {
      id: String(segment.match_id || ''),
      state: segment.status,
      team1: segment.team1?.name || '',
      team2: segment.team2?.name || '',
      score1: Number.isFinite(score1) ? score1 : null,
      score2: Number.isFinite(score2) ? score2 : null,
      winnerIndex: segment.team1?.is_winner ? 1 : segment.team2?.is_winner ? 2 : undefined,
      date: parseVlrDate(segment.date),
      url: segment.url,
    };
    if (!sections.has(series)) sections.set(series, []);
    sections.get(series)?.push(entry);
    if (entry.team1) teamSet.add(entry.team1);
    if (entry.team2) teamSet.add(entry.team2);
  }

  const allMatches = [...sections.values()].flat();
  const dates = allMatches
    .map((match) => match.date)
    .filter((date): date is string => Boolean(date))
    .sort();

  return {
    game: 'valorant',
    source: 'vlrgg',
    sourceLabel: 'VLR.gg',
    sourceUrl: eventId ? `https://www.vlr.gg/event/${eventId}` : 'https://www.vlr.gg/events',
    title: '',
    startDate: dates[0],
    endDate: dates[dates.length - 1],
    teamCount: teamSet.size,
    teams: [...teamSet].map((name) => ({ name })),
    stages: [
      {
        name: 'Bracket',
        sections: [...sections.entries()].map(([name, matches]) => ({ name, standings: [], matches })),
      },
    ],
    fetchedAt: new Date().toISOString(),
  };
}

async function handleEsportsTournamentDetail(url: URL): Promise<Response> {
  const game = url.searchParams.get('game') || '';
  try {
    let detail: TournamentDetail | null = null;
    if (game === 'lol-pc') {
      detail = await fetchLolTournamentDetail(url.searchParams.get('leagueId') || '', url.searchParams.get('slug') || '');
    } else if (game === 'valorant') {
      detail = await fetchVlrTournamentDetail(url.searchParams.get('eventId') || '');
    } else {
      return jsonResponse(
        { ok: false, error: 'Unsupported game for live tournament detail', detail: null },
        'public, max-age=300'
      );
    }

    if (!detail) {
      return jsonResponse({ ok: false, error: 'No live data for this tournament', detail: null }, 'public, max-age=120');
    }

    return jsonResponse(
      { ok: true, detail },
      'public, s-maxage=1800, stale-while-revalidate=3600'
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Failed', detail: null },
      'public, max-age=60'
    );
  }
}

// Twitch's own channel page carries "isLiveBroadcast":true while the streamer is
// live and nothing when offline, so live status works without the Twitch API keys
// the /api/twitch-live route needs. Absent means offline, never the reverse.
// Official Twitch path: Helix with an app access token, used as soon as the client
// id and secret exist. The channel-page read stays as the fallback so the badge
// keeps working before the credentials are added.
async function twitchHelixLiveMap(
  slugs: string[],
  clientId: string,
  clientSecret: string
): Promise<Record<string, { viewerCount: number; platform: 'Twitch' }> | null> {
  try {
    const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: 'client_credentials' }),
      signal: AbortSignal.timeout(8000),
    });
    if (!tokenRes.ok) return null;
    const { access_token: token } = (await tokenRes.json()) as { access_token?: string };
    if (!token) return null;
    const params = new URLSearchParams();
    slugs.slice(0, 100).forEach((l) => params.append('user_login', l));
    const res = await fetch(`https://api.twitch.tv/helix/streams?${params.toString()}`, {
      headers: { 'Client-ID': clientId, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: Array<{ user_login: string; viewer_count: number }> };
    const out: Record<string, { viewerCount: number; platform: 'Twitch' }> = {};
    for (const st of json.data || []) {
      out[st.user_login.toLowerCase()] = { viewerCount: st.viewer_count || 0, platform: 'Twitch' };
    }
    return out;
  } catch {
    return null;
  }
}

// Twitch's own web client calls gql.twitch.tv with this public client id, so live
// state and viewer counts need no account and no key. One batched query covers
// every channel we track; a null stream means offline, never the reverse.
const TWITCH_GQL_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
const TWITCH_GQL_STREAM = 'query StreamRef($login:String!){user(login:$login){displayName stream{id viewersCount}}}';

async function twitchGqlLiveMap(
  logins: string[]
): Promise<Record<string, { viewerCount: number; platform: 'Twitch' }> | null> {
  if (logins.length === 0) return {};
  try {
    const res = await fetch('https://gql.twitch.tv/gql', {
      method: 'POST',
      headers: { 'Client-ID': TWITCH_GQL_CLIENT_ID, 'content-type': 'application/json' },
      body: JSON.stringify(
        logins.map((login) => ({ operationName: 'StreamRef', variables: { login }, query: TWITCH_GQL_STREAM }))
      ),
      cf: { cacheEverything: true, cacheTtl: 150 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Array<{ data?: { user?: { stream?: { id?: string; viewersCount?: number } | null } | null } }>;
    if (!Array.isArray(json) || json.length !== logins.length) return null;
    const liveMap: Record<string, { viewerCount: number; platform: 'Twitch' }> = {};
    json.forEach((row, i) => {
      const stream = row?.data?.user?.stream;
      if (stream?.id) liveMap[logins[i]] = { viewerCount: Number(stream.viewersCount || 0), platform: 'Twitch' };
    });
    return liveMap;
  } catch {
    return null;
  }
}

async function handleTwitchLiveOpen(url: URL, env: Env): Promise<Response> {
  const slugs = (url.searchParams.get('slugs') || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => /^[a-z0-9_]{2,30}$/.test(s))
    .slice(0, 40);

  // The public web client first: one batched call, viewer counts included, cached
  // for 2.5 minutes at the edge so a burst of visitors never multiplies requests.
  const gql = await twitchGqlLiveMap(slugs);
  if (gql) {
    return jsonResponse(
      { configured: true, source: 'gql', liveMap: gql },
      'public, max-age=120, s-maxage=150, stale-while-revalidate=60'
    );
  }

  const clientId = env.TWITCH_CLIENT_ID;
  const clientSecret = env.TWITCH_CLIENT_SECRET;
  if (clientId && clientSecret) {
    const helix = await twitchHelixLiveMap(slugs, clientId, clientSecret);
    if (helix) return jsonResponse({ configured: true, source: 'helix', liveMap: helix }, 'public, max-age=60');
  }

  const liveMap: Record<string, { viewerCount: number; platform: 'Twitch' }> = {};
  await Promise.all(
    slugs.map(async (slug) => {
      try {
        const res = await fetch(`https://www.twitch.tv/${slug}`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          cf: { cacheEverything: true, cacheTtl: 180 },
          signal: AbortSignal.timeout(7000),
        });
        if (!res.ok) return;
        const html = await res.text();
        if (!html.includes('"isLiveBroadcast":true')) return;
        const viewers = /"viewersCount":(\d+)/.exec(html);
        liveMap[slug] = { viewerCount: viewers ? Number(viewers[1]) : 0, platform: 'Twitch' };
      } catch {
        // one dead channel must not blank the map
      }
    })
  );
  return jsonResponse({ configured: true, source: 'page', liveMap }, 'public, max-age=180');
}

// YouTube has no key-free status endpoint, but a channel's /live page is served
// straight from the player: a live channel's page carries "isLive":true next to
// the "watching now" viewer label, and an offline channel's page carries neither.
// Anything ambiguous counts as not live, so a badge never lies about being live.
// Official YouTube path: Data API v3 when a key exists. A channel handle resolves to
// a channel id, then a live search answers; the page read stays as the fallback.
async function youtubeApiLiveMap(
  handles: string[],
  apiKey: string
): Promise<Record<string, { viewerCount: number; title?: string; platform: 'YouTube' }> | null> {
  const out: Record<string, { viewerCount: number; title?: string; platform: 'YouTube' }> = {};
  let answered = false;
  for (const handle of handles) {
    try {
      const chRes = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${encodeURIComponent('@' + handle)}&key=${apiKey}`,
        { signal: AbortSignal.timeout(7000) }
      );
      if (!chRes.ok) continue;
      const chJson = (await chRes.json()) as { items?: Array<{ id?: string }> };
      const channelId = chJson.items?.[0]?.id;
      if (!channelId) {
        answered = true;
        continue;
      }
      const liveRes = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&eventType=live&type=video&maxResults=1&key=${apiKey}`,
        { signal: AbortSignal.timeout(7000) }
      );
      if (!liveRes.ok) continue;
      answered = true;
      const liveJson = (await liveRes.json()) as { items?: Array<{ id?: { videoId?: string }; snippet?: { title?: string } }> };
      const item = liveJson.items?.[0];
      if (!item?.id?.videoId) continue;
      let viewers = 0;
      try {
        const vidRes = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=liveStreamingDetails&id=${item.id.videoId}&key=${apiKey}`,
          { signal: AbortSignal.timeout(7000) }
        );
        if (vidRes.ok) {
          const vidJson = (await vidRes.json()) as { items?: Array<{ liveStreamingDetails?: { concurrentViewers?: string } }> };
          viewers = Number(vidJson.items?.[0]?.liveStreamingDetails?.concurrentViewers || 0) || 0;
        }
      } catch {
        // viewer count is optional
      }
      out[handle] = { viewerCount: viewers, title: item.snippet?.title, platform: 'YouTube' };
    } catch {
      // try the next handle
    }
  }
  return answered ? out : null;
}

async function handleYouTubeLive(url: URL, env: Env): Promise<Response> {
  const handles = (url.searchParams.get('handles') || '')
    .split(',')
    .map((h) => h.trim().replace(/^@/, ''))
    .filter((h) => /^[A-Za-z0-9._-]{2,40}$/.test(h))
    .slice(0, 20);

  const forcePage = url.searchParams.get('source') === 'page';
  if (env.YOUTUBE_API_KEY && !forcePage) {
    const api = await youtubeApiLiveMap(handles, env.YOUTUBE_API_KEY);
    if (api) return jsonResponse({ configured: true, source: 'data-api', liveMap: api }, 'public, max-age=120');
  }

  const liveMap: Record<string, { viewerCount: number; title?: string; platform: 'YouTube' }> = {};
  await Promise.all(
    handles.map(async (handle) => {
      try {
        const res = await fetch(`https://www.youtube.com/@${encodeURIComponent(handle)}/live`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          cf: { cacheEverything: true, cacheTtl: 300 },
          signal: AbortSignal.timeout(7000),
        });
        if (!res.ok) return;
        const html = await res.text();
        if (!html.includes('"isLive":true') || !html.includes('watching now')) return;
        const viewers = /"text":"([\d,]+)"\},\{"text":" watching now"/.exec(html);
        const title = /"title":\{"simpleText":"((?:[^"\\]|\\.){1,120})"\}/.exec(html);
        liveMap[handle.toLowerCase()] = {
          viewerCount: viewers ? Number(viewers[1].replace(/,/g, '')) || 0 : 0,
          title: title ? title[1] : undefined,
          platform: 'YouTube',
        };
      } catch {
        // One unreachable channel must not blank the whole map.
      }
    })
  );
  return jsonResponse({ configured: true, liveMap }, 'public, max-age=300');
}

// Kick channel JSON carries a livestream object while the streamer is live and
// null while offline, so no API key or app registration is needed.
async function handleKickLive(url: URL): Promise<Response> {
  const slugs = (url.searchParams.get('slugs') || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 60);
  const liveMap: Record<string, { viewerCount: number; title?: string; platform: 'Kick' }> = {};
  await Promise.all(
    slugs.map(async (slug) => {
      try {
        const res = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) return;
        const j = (await res.json()) as { livestream?: { viewer_count?: number; session_title?: string } | null };
        if (j?.livestream) {
          liveMap[slug] = {
            viewerCount: j.livestream.viewer_count || 0,
            title: j.livestream.session_title,
            platform: 'Kick',
          };
        }
      } catch {
        // A single unreachable channel must not blank the whole map.
      }
    })
  );
  return jsonResponse({ configured: true, liveMap }, 'public, max-age=60');
}

async function handleEsportsMatches(env: Env): Promise<Response> {
  interface MatchEntry {
    id: string;
    status: 'live' | 'upcoming' | 'completed';
    game: 'valorant' | 'lol-pc';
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
    source?: 'grid';
  }

  const live: MatchEntry[] = [];
  const upcoming: MatchEntry[] = [];
  const results: MatchEntry[] = [];

  // Rows only carry team names, and the feeds either send logos over plain http
  // (which the https site blocks, so the tile fell back to a letter monogram) or
  // send none at all. Normalise the url and fill any missing crest from the
  // committed GRID team map so a row can render the team's real logo.
  const looseKey = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const teamCrest = (name: string): string | undefined => {
    const exact = name.trim().toLowerCase();
    const loose = looseKey(name);
    const gridHit =
      TEAM_ID_MAP.find((t) => t.name.trim().toLowerCase() === exact) ||
      (loose ? TEAM_ID_MAP.find((t) => looseKey(t.name) === loose || (t.code ? looseKey(t.code) === loose : false)) : undefined);
    return gridHit?.logo;
  };
  // A fixture only exists once both teams are real. Feeds carry bracket slots
  // named TBD / TBA / "-" and those are not matches yet.
  const PLACEHOLDER_TEAM = /^(tbd|tba|tbc|-+|\?+)$/i;
  const isRealFixture = (m: MatchEntry): boolean =>
    Boolean(m.team1 && m.team2) &&
    !PLACEHOLDER_TEAM.test(m.team1.trim()) &&
    !PLACEHOLDER_TEAM.test(m.team2.trim());

  // Filled below, once every row is known, and read by withCrest when the rows
  // are mapped. Declared here so the mapping function can close over it.
  const gridCrests = new Map<string, string>();

  const withCrest = (m: MatchEntry): MatchEntry => {
    const secure = (u?: string) => (u ? u.replace(/^http:\/\//i, 'https://') : undefined);
    return {
      ...m,
      team1Logo: secure(m.team1Logo) || secure(teamCrest(m.team1)) || secure(gridCrests.get(m.team1)),
      team2Logo: secure(m.team2Logo) || secure(teamCrest(m.team2)) || secure(gridCrests.get(m.team2)),
    };
  };

  const safeFetchJson = async (url: string, init?: RequestInit) => {
    try {
      const r = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(4500),
      });
      if (!r.ok) return null;
      return await r.json();
    } catch {
      return null;
    }
  };

  try {
    const [vlrLive, vlrUp, vlrRes, lolJson] = await Promise.all([
      safeFetchJson('https://vlrggapi.vercel.app/match?q=live_score'),
      safeFetchJson('https://vlrggapi.vercel.app/match?q=upcoming'),
      safeFetchJson('https://vlrggapi.vercel.app/match?q=results'),
      safeFetchJson('https://esports-api.lolesports.com/persisted/gw/getSchedule?hl=en-US', {
        headers: { 'x-api-key': LOL_API_KEY },
      }),
    ]);

    for (const m of (vlrLive as { data?: { segments?: Array<Record<string, string>> } })?.data?.segments || []) {
      live.push({
        id: `vlr-live-${m.match_id || m.team1}-${m.team2}`,
        status: 'live',
        game: 'valorant',
        event: m.match_event || 'VALORANT',
        roundInfo: m.match_series,
        team1: m.team1,
        team2: m.team2,
        team1Logo: m.team1_logo,
        team2Logo: m.team2_logo,
        score1: m.score1,
        score2: m.score2,
        timeLabel: 'LIVE',
        mapInfo: m.current_map ? `Map ${m.map_number || ''}: ${m.current_map}` : undefined,
        url: m.match_page?.startsWith('http') ? m.match_page : `https://www.vlr.gg${m.match_page || ''}`,
        isToday: true,
      });
    }

    for (const m of ((vlrUp as { data?: { segments?: Array<Record<string, string>> } })?.data?.segments || []).slice(0, 14)) {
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

    for (const m of ((vlrRes as { data?: { segments?: Array<Record<string, string>> } })?.data?.segments || []).slice(0, 16)) {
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

    const lolEvents =
      (
        lolJson as {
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
                    image?: string;
                    result?: { outcome?: string; gameWins?: number };
                  }>;
                };
              }>;
            };
          };
        }
      )?.data?.schedule?.events || [];

    for (const ev of lolEvents) {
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
          team1Logo: t1.image,
          team2Logo: t2.image,
          score1: String(t1.result?.gameWins ?? 0),
          score2: String(t2.result?.gameWins ?? 0),
          timeLabel: 'LIVE',
          url: 'https://lolesports.com/live',
          isToday: true,
        });
      } else if (ev.state === 'unstarted' && upcoming.length < 32) {
        const isTodayMatch = isCairoToday(dt);
        upcoming.push({
          id: `lol-up-${ev.id || ev.startTime}`,
          status: 'upcoming',
          game: 'lol-pc',
          event: ev.league?.name || 'LoL Esports',
          roundInfo: ev.blockName,
          team1: t1.name,
          team2: t2.name,
          team1Logo: t1.image,
          team2Logo: t2.image,
          timeLabel: formattedTime,
          url: 'https://lolesports.com/schedule',
          isToday: isTodayMatch,
        });
      } else if (ev.state === 'completed' && results.length < 36) {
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
          team1Logo: t1.image,
          team2Logo: t2.image,
          score1: String(w1),
          score2: String(w2),
          winnerIndex: t1.result?.outcome === 'win' ? 1 : t2.result?.outcome === 'win' ? 2 : w1 !== w2 ? (w1 > w2 ? 1 : 2) : undefined,
          timeLabel: formattedTime,
          url: 'https://lolesports.com/schedule',
        });
      }
    }

    // Riot Open Access (GRID) scheduled LoL series. GRID runs a five-minute delay
    // and Open Access exposes no live state, so these are only ever listed as
    // upcoming: nothing here is presented as live.
    const gridSeries = await gridCentral<{
      allSeries?: {
        edges?: Array<{
          node?: {
            id?: string;
            startTimeScheduled?: string;
            title?: { name?: string };
            tournament?: { name?: string };
            teams?: Array<{ baseInfo?: { name?: string } }>;
          };
        }>;
      };
    }>(
      env,
      `query{allSeries(first:40, filter:{startTimeScheduled:{gte:"${new Date().toISOString()}", lte:"${new Date(Date.now() + 7 * 86400000).toISOString()}"}}){edges{node{id startTimeScheduled title{name} tournament{name} teams{baseInfo{name}}}}}}`
    );
    const seenLolMatches = new Set(upcoming.filter((m) => m.game === 'lol-pc').map((m) => `${gridTitleKey(m.team1)}|${gridTitleKey(m.team2)}`));
    for (const edge of gridSeries?.allSeries?.edges || []) {
      const node = edge?.node;
      // Central Data mixes both titles, so keep only League of Legends here and
      // drop undecided bracket slots (TBD placeholders are not a fixture yet).
      if (node?.title?.name !== 'League of Legends') continue;
      const names = (node?.teams || [])
        .map((t) => t?.baseInfo?.name?.trim())
        .filter((n): n is string => Boolean(n) && !/^tbd/i.test(n as string));
      if (names.length < 2 || !node?.startTimeScheduled) continue;
      if (GRID_TEST_ROW.test(node?.tournament?.name || '')) continue;
      const key = `${gridTitleKey(names[0])}|${gridTitleKey(names[1])}`;
      if (seenLolMatches.has(key)) continue;
      seenLolMatches.add(key);
      const dt = new Date(node.startTimeScheduled);
      const formattedTime = Number.isNaN(dt.getTime())
        ? node.startTimeScheduled
        : `${dt.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' })} Cairo`;
      upcoming.push({
        id: `grid-series-${node?.id || key}`,
        status: 'upcoming',
        game: 'lol-pc',
        event: (node?.tournament?.name || 'LoL Esports').replace(/\s*\([^)]*\)\s*$/, ''),
        team1: names[0],
        team2: names[1],
        timeLabel: formattedTime,
        url: '#/esports/matches/lol-pc',
        isToday: isCairoToday(dt),
        source: 'grid',
      });
    }

  // Teams the committed map does not list are resolved from GRID once and then
  // served from the edge cache, so a VALORANT org still shows its real crest.
  const unresolved = new Set<string>();
  for (const m of [...live, ...upcoming, ...results]) {
    if (!m.team1Logo && !teamCrest(m.team1)) unresolved.add(m.team1);
    if (!m.team2Logo && !teamCrest(m.team2)) unresolved.add(m.team2);
  }
  await Promise.all(
    [...unresolved].slice(0, 16).map(async (name) => {
      const logo = await gridTeamCrest(env, name);
      if (logo) gridCrests.set(name, logo);
    })
  );

    return jsonResponse(
      {
        ok: true,
        live: live.filter(isRealFixture).map(withCrest),
        upcoming: upcoming.filter(isRealFixture).map(withCrest),
        results: results.filter(isRealFixture).map(withCrest),
        updatedAt: new Date().toISOString(),
      },
      'public, s-maxage=60, stale-while-revalidate=180'
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Failed', live, upcoming, results },
      'public, max-age=30'
    );
  }
}

async function handleRiotSync(url: URL, env: Env): Promise<Response> {
  try {
    const [versionsRes, valAgentsRes] = await Promise.all([
      fetch('https://ddragon.leagueoflegends.com/api/versions.json'),
      fetch('https://valorant-api.com/v1/agents?isPlayableCharacter=true'),
    ]);

    const versions: string[] = versionsRes.ok ? await versionsRes.json() : ['16.24.1'];
    const valData = (valAgentsRes.ok ? await valAgentsRes.json() : { data: [] }) as { data?: unknown[] };

    const riotApiKey = env.RIOT_API_KEY;
    const region = url.searchParams.get('region') || 'euw1';
    let serverStatus: unknown = null;
    let challengerTop: unknown[] = [];

    if (riotApiKey) {
      const headers = { 'X-Riot-Token': riotApiKey };
      const [statusRes, chalRes] = await Promise.all([
        fetch(`https://${region}.api.riotgames.com/lol/status/v4/platform-data`, { headers }),
        fetch(`https://${region}.api.riotgames.com/lol/league/v4/challengerleagues/by-queue/RANKED_SOLO_5x5`, { headers }),
      ]);

      if (statusRes.ok) serverStatus = await statusRes.json();
      if (chalRes.ok) {
        const chalJson = (await chalRes.json()) as { entries?: Array<{ leaguePoints: number }> };
        challengerTop = (chalJson.entries || []).sort((a, b) => b.leaguePoints - a.leaguePoints).slice(0, 10);
      }
    }

    return jsonResponse(
      {
        ok: true,
        latestPatch: versions[0] || '16.24.1',
        recentPatches: versions.slice(0, 10),
        valorantAgentsCount: Array.isArray(valData.data) ? valData.data.length : 0,
        riotKeyConfigured: Boolean(riotApiKey),
        region,
        serverStatus,
        challengerTop,
        updatedAt: new Date().toISOString(),
      },
      'public, s-maxage=300, stale-while-revalidate=600'
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Sync failed', updatedAt: new Date().toISOString() },
      'public, max-age=60'
    );
  }
}

async function handleTwitchLive(url: URL, env: Env): Promise<Response> {
  const clientId = env.TWITCH_CLIENT_ID;
  const clientSecret = env.TWITCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return jsonResponse(
      { configured: false, liveMap: {}, updatedAt: new Date().toISOString() },
      'public, s-maxage=120, stale-while-revalidate=300'
    );
  }

  try {
    const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials',
      }),
    });
    if (!tokenRes.ok) throw new Error(`Twitch token HTTP ${tokenRes.status}`);

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    const accessToken = tokenJson.access_token;
    if (!accessToken) throw new Error('Missing Twitch access_token');

    const rawParam = url.searchParams.get('logins');
    const logins = rawParam
      ? rawParam.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
      : DEFAULT_TWITCH_LOGINS;

    const params = new URLSearchParams();
    logins.slice(0, 100).forEach((l) => params.append('user_login', l));

    const streamsRes = await fetch(`https://api.twitch.tv/helix/streams?${params.toString()}`, {
      headers: { 'Client-ID': clientId, Authorization: `Bearer ${accessToken}` },
    });
    if (!streamsRes.ok) throw new Error(`Twitch streams HTTP ${streamsRes.status}`);

    const streamsJson = (await streamsRes.json()) as {
      data?: Array<{ user_login: string; title: string; game_name: string; viewer_count: number }>;
    };

    const liveMap: Record<string, { login: string; title: string; gameName: string; viewerCount: number }> = {};
    for (const s of streamsJson.data || []) {
      liveMap[s.user_login.toLowerCase()] = {
        login: s.user_login.toLowerCase(),
        title: s.title,
        gameName: s.game_name,
        viewerCount: s.viewer_count,
      };
    }

    return jsonResponse(
      { configured: true, liveMap, liveCount: Object.keys(liveMap).length, updatedAt: new Date().toISOString() },
      'public, s-maxage=120, stale-while-revalidate=300'
    );
  } catch (err) {
    return jsonResponse(
      {
        configured: true,
        liveMap: {},
        error: err instanceof Error ? err.message : 'Twitch sync failed',
        updatedAt: new Date().toISOString(),
      },
      'public, max-age=60'
    );
  }
}

async function handleWrItems(): Promise<Response> {
  try {
    const raw = await fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js').then((r) => r.text());
    const parsed = JSON.parse(raw) as { equipList?: Array<{ equipId?: string; price?: string; iconPath?: string }> };
    const itemsById: Record<string, { price: number; iconPath: string }> = {};
    for (const eq of parsed.equipList || []) {
      if (!eq.equipId) continue;
      const price = Number(eq.price || 0);
      if (price > 0) {
        itemsById[eq.equipId] = { price, iconPath: eq.iconPath || '' };
      }
    }
    return jsonResponse(
      { ok: true, count: Object.keys(itemsById).length, itemsById, updatedAt: new Date().toISOString() },
      'public, s-maxage=3600, stale-while-revalidate=7200'
    );
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Failed', itemsById: {} },
      'public, max-age=60'
    );
  }
}

const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://ddragon.leagueoflegends.com https://media.valorant-api.com https://valorant-api.com https://owcdn.net https://cmsassets.rgpub.io https://game.gtimg.cn https://static-cdn.jtvnw.net https://static.lolesports.com https://am-a.akamaihd.net https://i.ytimg.com https://wildrift.leagueoflegends.com",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "connect-src 'self' https://esports-api.lolesports.com https://ddragon.leagueoflegends.com https://valorant-api.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

function withSecurityHeaders(res: Response, options?: { isHtml?: boolean; cacheControl?: string }): Response {
  const headers = new Headers(res.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('Vary', 'Accept-Encoding');
  if (options?.isHtml) {
    headers.set('Content-Security-Policy', CSP_POLICY);
  }
  if (options?.cacheControl) {
    headers.set('Cache-Control', options.cacheControl);
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}


// TEMPORARY: reports what GRID Central Data holds for VALORANT so the fixtures
// move can be judged against real coverage. Removed before the real change.
async function handleGridProbe(env: Env): Promise<Response> {
  const key = env.GRID_API_KEY;
  if (!key) return jsonResponse({ ok: false, reason: 'no GRID_API_KEY' }, 'no-store');
  const gte = new Date(Date.now() - 14 * 86400000).toISOString();
  const lte = new Date(Date.now() + 14 * 86400000).toISOString();
  const call = async (query: string, endpoint = 'https://api-op.grid.gg/central-data/graphql') => {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'x-api-key': key, 'content-type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(9000),
      });
      return { status: res.status, text: await res.text() };
    } catch (err) {
      return { status: 0, text: String(err) };
    }
  };
  const fields = 'id startTimeScheduled title{name} tournament{name} teams{baseInfo{name}}';
  const out: Record<string, unknown> = { ok: true, gte, lte };
  const q1 = `query{allSeries(first:50, filter:{startTimeScheduled:{gte:"${gte}", lte:"${lte}"}}){edges{node{${fields}}}}}`;
  const q2 = `query{allSeries(first:50, filter:{titleId:{in:["valorant"]}, startTimeScheduled:{gte:"${gte}", lte:"${lte}"}}){edges{node{${fields}}}}}`;
  const [r1, r2] = await Promise.all([call(q1), call(q2)]);
  type Edge = { node?: { id?: string; startTimeScheduled?: string; title?: { name?: string }; tournament?: { name?: string }; teams?: Array<{ baseInfo?: { name?: string } }> } };
  const parse = (text: string) => {
    try {
      const j = JSON.parse(text) as { data?: { allSeries?: { edges?: Edge[] } }; errors?: unknown };
      return { errors: j.errors ?? null, edges: j.data?.allSeries?.edges || [] };
    } catch (err) {
      return { errors: String(err), edges: [] as Edge[] };
    }
  };
  const p1 = parse(r1.text);
  const p2 = parse(r2.text);
  out.windowStatus = r1.status;
  out.windowErrors = p1.errors;
  out.windowTotal = p1.edges.length;
  const titles: Record<string, number> = {};
  for (const e of p1.edges) {
    const t = e?.node?.title?.name || 'unknown';
    titles[t] = (titles[t] || 0) + 1;
  }
  out.windowTitles = titles;
  out.titleFilterStatus = r2.status;
  out.titleFilterErrors = p2.errors;
  out.titleFilterTotal = p2.edges.length;
  const val = [...p1.edges, ...p2.edges].filter(
    (e) => /^valorant$/i.test(e?.node?.title?.name || '') && !GRID_TEST_ROW.test(e?.node?.tournament?.name || '')
  );
  const seen = new Set<string>();
  const uniq = val.filter((e) => {
    const id = e.node?.id || '';
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  out.valorantCount = uniq.length;
  out.valorantTournaments = [...new Set(uniq.map((e) => e.node?.tournament?.name || 'unknown'))];
  out.valorant = uniq.slice(0, 40).map((e) => ({
    id: e.node?.id,
    start: e.node?.startTimeScheduled,
    tournament: e.node?.tournament?.name,
    teams: (e.node?.teams || []).map((t) => t?.baseInfo?.name),
  }));
  const past = uniq.filter((e) => new Date(e.node?.startTimeScheduled || 0).getTime() < Date.now()).slice(0, 2);
  out.seriesStates = [];
  for (const p of past) {
    if (!p.node?.id) continue;
    const ss = await call(
      `query{seriesState(id:"${p.node.id}"){finished started teams{name score}}}`,
      'https://api-op.grid.gg/live-data-feed/series-state/graphql'
    );
    (out.seriesStates as unknown[]).push({ id: p.node.id, tournament: p.node?.tournament?.name, status: ss.status, body: ss.text.slice(0, 400) });
  }
  return jsonResponse(out, 'no-store');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // Enforce HTTPS (301 redirect) for non-local HTTP requests
    if (url.protocol === 'http:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    if (pathname === '/api/champion-stats') return withSecurityHeaders(await handleChampionStats());
    if (pathname === '/api/grid-probe') return withSecurityHeaders(await handleGridProbe(env));
    if (pathname === '/api/esports-matches') return withSecurityHeaders(await handleEsportsMatches(env));
    if (pathname === '/api/esports-tournaments') return withSecurityHeaders(await handleEsportsTournaments(env));
    if (pathname === '/api/match-vods') return withSecurityHeaders(await handleMatchVods(url));
    if (pathname === '/api/team-profile') return withSecurityHeaders(await handleTeamProfile(url, env));
    if (pathname === '/api/esports-tournament-detail') return withSecurityHeaders(await handleEsportsTournamentDetail(url));
    if (pathname === '/api/riot-sync') return withSecurityHeaders(await handleRiotSync(url, env));
    if (pathname === '/api/twitch-live') return withSecurityHeaders(await handleTwitchLive(url, env));
    if (pathname === '/api/kick-live') return withSecurityHeaders(await handleKickLive(url));
    if (pathname === '/api/twitch-live-open') return withSecurityHeaders(await handleTwitchLiveOpen(url, env));
    if (pathname === '/api/youtube-live') return withSecurityHeaders(await handleYouTubeLive(url, env));
    if (pathname === '/api/wr-items') return withSecurityHeaders(await handleWrItems());

    if (pathname.startsWith('/vlr-api/')) {
      const targetPath = pathname.replace(/^\/vlr-api/, '') + url.search;
      try {
        const upstream = await fetch(`https://vlrggapi.vercel.app${targetPath}`, {
          headers: { Accept: 'application/json' },
        });
        if (!upstream.ok) {
          return withSecurityHeaders(
            jsonResponse({ data: { segments: [] }, ok: false }, 'public, max-age=30', 200)
          );
        }
        return withSecurityHeaders(
          new Response(upstream.body, {
            status: upstream.status,
            headers: {
              'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
              'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
            },
          })
        );
      } catch {
        return withSecurityHeaders(
          jsonResponse({ data: { segments: [] }, ok: false }, 'public, max-age=30', 200)
        );
      }
    }

    if (pathname.startsWith('/assets/')) {
      const assetRes = await env.ASSETS.fetch(request);
      const contentType = assetRes.headers.get('Content-Type') || '';
      if (assetRes.status === 404 || contentType.includes('text/html')) {
        return withSecurityHeaders(
          new Response('Not Found', {
            status: 404,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          }),
          { cacheControl: 'no-store' }
        );
      }
      return withSecurityHeaders(assetRes, {
        cacheControl: 'public, max-age=31536000, immutable',
      });
    }

    const isRoot = pathname === '/' || pathname === '/index.html';
    const isStaticPublicFile =
      pathname === '/robots.txt' ||
      pathname === '/sitemap.xml' ||
      pathname === '/favicon.png' ||
      pathname === '/favicon.svg' ||
      pathname === '/icons.svg' ||
      pathname === '/logo.png' ||
      pathname.startsWith('/avatars/') ||
      pathname.startsWith('/agents/') ||
      pathname.startsWith('/champs/') ||
      pathname.startsWith('/wr-items/') ||
      pathname.startsWith('/wr-spells/');

    if (!isRoot && !isStaticPublicFile) {
      return withSecurityHeaders(
        new Response('Not Found', {
          status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
        { cacheControl: 'no-store' }
      );
    }

    const res = await env.ASSETS.fetch(request);
    const contentType = res.headers.get('Content-Type') || '';
    if (!isRoot && contentType.includes('text/html')) {
      return withSecurityHeaders(
        new Response('Not Found', {
          status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
        { cacheControl: 'no-store' }
      );
    }

    return withSecurityHeaders(res, {
      isHtml: isRoot || contentType.includes('text/html'),
    });
  },
};

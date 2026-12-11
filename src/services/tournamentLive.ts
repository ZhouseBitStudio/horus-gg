// Live tournament detail, sourced from free public esports APIs through the worker:
//   LoL PC   -> Riot Esports API (esports-api.lolesports.com), public web key
//   VALORANT -> VLR.gg via the vlrggapi community API (no key)
// Wild Rift has no free structured source, so those entries stay on curated data.

export type TournamentLiveGame = 'lol-pc' | 'valorant' | 'wild-rift';

export interface TournamentApiDescriptor {
  game: TournamentLiveGame;
  source: 'lolesports' | 'vlrgg';
  // LoL PC: Riot Esports league id + tournament slug (resolved live by the worker).
  leagueId?: string;
  slug?: string;
  // VALORANT: VLR.gg event id.
  eventId?: string;
  // Label used while the live title has not loaded yet.
  label?: string;
}

export interface LiveTeamRef {
  name: string;
  code?: string;
  logo?: string;
}

export interface LiveStandingRow {
  rank: number;
  name: string;
  code?: string;
  logo?: string;
  wins: number | null;
  losses: number | null;
}

export interface LiveMatchRow {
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

export interface LiveSection {
  name: string;
  standings: LiveStandingRow[];
  matches: LiveMatchRow[];
}

export interface LiveStage {
  name: string;
  sections: LiveSection[];
}

export interface LiveTournamentDetail {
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
  teams: LiveTeamRef[];
  stages: LiveStage[];
  fetchedAt: string;
}

interface TournamentDetailResponse {
  ok?: boolean;
  detail?: LiveTournamentDetail | null;
  error?: string;
}

const detailCache = new Map<string, LiveTournamentDetail>();

// The worker endpoint only exists once this patch is deployed. Until then the SPA
// fallback answers with HTML, which is not "no data" and must not be reported as such.
let endpointState: 'unknown' | 'ok' | 'missing' = 'unknown';

export function liveDetailEndpointMissing(): boolean {
  return endpointState === 'missing';
}

export function tournamentDetailKey(descriptor?: TournamentApiDescriptor): string {
  if (!descriptor) return '';
  return [
    descriptor.game,
    descriptor.source,
    descriptor.leagueId || '',
    descriptor.slug || '',
    descriptor.eventId || '',
  ].join('|');
}

function detailUrl(descriptor: TournamentApiDescriptor): string | null {
  const params = new URLSearchParams({ game: descriptor.game });
  if (descriptor.game === 'lol-pc') {
    if (!descriptor.leagueId || !descriptor.slug) return null;
    params.set('leagueId', descriptor.leagueId);
    params.set('slug', descriptor.slug);
  } else if (descriptor.game === 'valorant') {
    if (!descriptor.eventId) return null;
    params.set('eventId', descriptor.eventId);
  } else {
    return null;
  }
  return `/api/esports-tournament-detail?${params.toString()}`;
}

export async function fetchTournamentLiveDetail(
  descriptor?: TournamentApiDescriptor,
): Promise<LiveTournamentDetail | null> {
  if (!descriptor) return null;
  const key = tournamentDetailKey(descriptor);
  const cached = detailCache.get(key);
  if (cached) return cached;

  const url = detailUrl(descriptor);
  if (!url) return null;

  try {
    const res = await fetch(url, {
      signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(8000) : undefined,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      endpointState = 'missing';
      return null;
    }
    if (!res.ok) return null;
    const json = (await res.json()) as TournamentDetailResponse;
    endpointState = 'ok';
    const detail = json.ok && json.detail ? json.detail : null;
    if (detail) detailCache.set(key, detail);
    return detail;
  } catch {
    return null;
  }
}

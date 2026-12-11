import type { TournamentApiDescriptor } from '../services/tournamentLive';

// Curated tournament id -> the live source that publishes that edition.
//
// LoL PC: Riot Esports league id plus the tournament slug. The worker resolves the
// slug against getTournamentsForLeague and reads getStandings for teams, standings
// and bracket, so nothing here is pinned to an internal tournament id.
//
// VALORANT: VLR.gg event ids, stable per event. Prize pool, region and dates come
// from the live events feed when the event is recent enough to be on it.
//
// Entries whose curated title covers a whole season (LCK/LPL/LEC/VCT leagues) point
// at the most recent completed split or stage of that season; the panel always shows
// the live event name next to the data so the scope is visible.
//
// Wild Rift is absent on purpose: no free, keyless structured source publishes
// Wild Rift esports data (see the report), so those rows keep curated data only.
export const TOURNAMENT_API_MAP: Record<string, TournamentApiDescriptor> = {
  // ---- LoL PC ----
  'lol-worlds-2026': { game: 'lol-pc', source: 'lolesports', leagueId: '98767975604431411', slug: 'worlds_2026' },
  'lol-worlds-2025': { game: 'lol-pc', source: 'lolesports', leagueId: '98767975604431411', slug: 'worlds_2025' },
  'lol-worlds-2024': { game: 'lol-pc', source: 'lolesports', leagueId: '98767975604431411', slug: 'worlds_2024' },
  'lol-al-2026': {
    game: 'lol-pc',
    source: 'lolesports',
    leagueId: '109545772895506419',
    slug: 'arabian_league_summer_2026',
  },
  'lol-al-2025': {
    game: 'lol-pc',
    source: 'lolesports',
    leagueId: '109545772895506419',
    slug: 'arabian_league_summer_2025',
  },
  'lol-al-2024-spring': {
    game: 'lol-pc',
    source: 'lolesports',
    leagueId: '109545772895506419',
    slug: 'arabian_league_spring_2024',
  },
  'lol-lck-2025': { game: 'lol-pc', source: 'lolesports', leagueId: '98767991310872058', slug: 'lck_split_3_2026' },
  'lol-lpl-2025': { game: 'lol-pc', source: 'lolesports', leagueId: '98767991314006698', slug: 'lpl_split_3_2026' },
  'lol-lec-2026': { game: 'lol-pc', source: 'lolesports', leagueId: '98767991302996019', slug: 'lec_split_3_2026' },
  'lol-emea-masters-2025': {
    game: 'lol-pc',
    source: 'lolesports',
    leagueId: '100695891328981122',
    slug: 'emea_masters_summer_2025',
  },

  // ---- VALORANT ----
  'val-champions-2026': { game: 'valorant', source: 'vlrgg', eventId: '2766', label: 'Valorant Champions 2026' },
  'val-champions-2025': { game: 'valorant', source: 'vlrgg', eventId: '2283', label: 'Valorant Champions 2025' },
  'val-champions-2024': { game: 'valorant', source: 'vlrgg', eventId: '2097', label: 'Valorant Champions 2024' },
  'val-mena-2025': {
    game: 'valorant',
    source: 'vlrgg',
    eventId: '2577',
    label: 'Challengers 2025: MENA Resilience LAN Finals',
  },
  'val-mena-2024': {
    game: 'valorant',
    source: 'vlrgg',
    eventId: '2144',
    label: 'Challengers League 2024 MENA: Regional Playoffs',
  },
  'val-emea-2025': { game: 'valorant', source: 'vlrgg', eventId: '2976', label: 'VCT 2026: EMEA Stage 2' },
  'val-americas-2025': { game: 'valorant', source: 'vlrgg', eventId: '2977', label: 'VCT 2026: Americas Stage 2' },
  'val-pacific-2025': { game: 'valorant', source: 'vlrgg', eventId: '2776', label: 'VCT 2026: Pacific Stage 2' },
};

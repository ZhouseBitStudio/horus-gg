// Vercel Serverless Function: Live, Upcoming & Past Global Tournaments (LoL Esports + Valorant VLR) — 100% Free
interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

const LOL_API_KEY = process.env.LOL_ESPORTS_API_KEY;
const LOL_LEAGUES = [
  { id: '98767975604431411', name: 'Worlds' },
  { id: '98767991325878492', name: 'MSI' },
  { id: '113464388705111224', name: 'First Stand' },
  { id: '98767991310872058', name: 'LCK' },
  { id: '98767991314006698', name: 'LPL' },
  { id: '98767991302996019', name: 'LEC' },
  { id: '109545772895506419', name: 'Arabian League' },
];

export interface LiveTournamentFeedItem {
  id: string;
  game: 'lol-pc' | 'valorant';
  status: 'ongoing' | 'upcoming' | 'completed';
  title: string;
  dates: string;
  prize?: string;
  thumb?: string;
  url: string;
}

export default async function handler(_req: unknown, res: VercelResponseLike) {
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
  if (!LOL_API_KEY) {
    return res.status(503).json({ ok: false, error: 'LOL_ESPORTS_API_KEY is not configured', events: [] });
  }
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const events: LiveTournamentFeedItem[] = [];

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
        eventId: seg.event_id,
        region: seg.region,
      });
    }

    for (const seg of (vlrDone?.data?.segments || []).slice(0, 12)) {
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
      const list = lr.data?.data?.leagues?.[0]?.tournaments || [];
      for (const t of list.slice(0, 5)) {
        const start = t.startDate || '';
        const end = t.endDate || '';
        const status: 'ongoing' | 'upcoming' | 'completed' =
          start && end && today >= start && today <= end
            ? 'ongoing'
            : start > today
            ? 'upcoming'
            : 'completed';
        const prettyTitle = `${lr.league} — ${String(t.slug || '').replace(/_/g, ' ').toUpperCase()}`;
        events.push({
          id: `lol-ev-${t.id}`,
          game: 'lol-pc',
          status,
          title: prettyTitle,
          dates: start && end ? `${start} → ${end}` : start,
          url: 'https://lolesports.com/schedule',
        });
      }
    }

    res.status(200).json({ ok: true, count: events.length, events, updatedAt: new Date().toISOString() });
  } catch (err) {
    res.status(200).json({ ok: false, error: err instanceof Error ? err.message : 'Failed', events: [] });
  }
}

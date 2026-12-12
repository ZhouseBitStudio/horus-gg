// Vercel Serverless Function: Auto-syncs Riot Data Dragon, Valorant-API, and optional RIOT_API_KEY live data
// Free 100%: RIOT_API_KEY is optional (only needed for Challenger Leaderboards & Server Status)

interface VercelRequestLike {
  method?: string;
  query?: Record<string, string | string[]>;
}

interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

const RIOT_PLATFORM_REGIONS = new Set([
  'br1', 'eun1', 'euw1', 'jp1', 'kr', 'la1', 'la2', 'na1', 'oc1', 'ru', 'tr1',
  'ph2', 'sg2', 'th2', 'tw2', 'vn2',
]);

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  try {
    const [versionsRes, valAgentsRes] = await Promise.all([
      fetch('https://ddragon.leagueoflegends.com/api/versions.json'),
      fetch('https://valorant-api.com/v1/agents?isPlayableCharacter=true'),
    ]);

    const versions: string[] = versionsRes.ok ? await versionsRes.json() : ['16.24.1'];
    const valData = valAgentsRes.ok ? await valAgentsRes.json() : { data: [] };

    const riotApiKey = process.env.RIOT_API_KEY;
    const requestedRegion = typeof req.query?.region === 'string' ? req.query.region.trim().toLowerCase() : '';
    // Restrict the hostname suffix to known Riot platform routes (SSRF guard).
    const region = RIOT_PLATFORM_REGIONS.has(requestedRegion) ? requestedRegion : 'euw1';
    let serverStatus: unknown = null;
    let challengerTop: unknown[] = [];

    if (riotApiKey) {
      const headers = { 'X-Riot-Token': riotApiKey };
      const [statusRes, chalRes] = await Promise.all([
        fetch(`https://${region}.api.riotgames.com/lol/status/v4/platform-data`, { headers }),
        fetch(`https://${region}.api.riotgames.com/lol/league/v4/challengerleagues/by-queue/RANKED_SOLO_5x5`, { headers }),
      ]);

      if (statusRes.ok) {
        serverStatus = await statusRes.json();
      }
      if (chalRes.ok) {
        const chalJson = (await chalRes.json()) as { entries?: Array<{ summonerName?: string; riotIdGameName?: string; leaguePoints: number; wins: number; losses: number }> };
        challengerTop = (chalJson.entries || [])
          .sort((a, b) => b.leaguePoints - a.leaguePoints)
          .slice(0, 10);
      }
    }

    res.status(200).json({
      ok: true,
      latestPatch: versions[0] || '16.24.1',
      recentPatches: versions.slice(0, 10),
      valorantAgentsCount: Array.isArray(valData.data) ? valData.data.length : 0,
      riotKeyConfigured: Boolean(riotApiKey),
      region,
      serverStatus,
      challengerTop,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(200).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Sync failed',
      updatedAt: new Date().toISOString(),
    });
  }
}

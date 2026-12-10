// Vercel Serverless Function: Checks live Twitch streams via Twitch Helix API
// Free 100%: Set TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET in Vercel Environment Variables

interface VercelRequestLike {
  method?: string;
  query?: Record<string, string | string[]>;
}

interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

export interface LiveTwitchInfo {
  login: string;
  title: string;
  gameName: string;
  viewerCount: number;
}

const DEFAULT_LOGINS = [
  'thebausffs',
  'caedrel',
  'tarik',
  'tenz',
  'gofns',
  'officialboaster',
  'gustavosacy',
  'kyedae',
  'loltyler1',
  'lol_nemesis',
  'rekkles',
  'drututt',
  'alois_nl',
  'azzapp',
  'keshaeuw',
  'snowar12',
  'maged_lol',
  'helldemon_lol',
  'faresgaming500',
  'mrzar3a',
  'daddyadly',
  'jskillz_lol',
  'datturaz',
  'rin_ad',
  'omaraminz',
  'tunavalo',
  'spyzera',
  'abdelhadi2k',
  'meroxii',
  'xweebmaster',
  'shadowza',
  'itzstu4rt',
];

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=300');

  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    res.status(200).json({
      configured: false,
      liveMap: {},
      updatedAt: new Date().toISOString(),
    });
    return;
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

    if (!tokenRes.ok) {
      throw new Error(`Twitch token HTTP ${tokenRes.status}`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    const accessToken = tokenJson.access_token;
    if (!accessToken) throw new Error('Missing Twitch access_token');

    const rawLogins = typeof req.query?.logins === 'string'
      ? req.query.logins.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
      : DEFAULT_LOGINS;

    const params = new URLSearchParams();
    rawLogins.slice(0, 100).forEach((login) => params.append('user_login', login));

    const streamsRes = await fetch(`https://api.twitch.tv/helix/streams?${params.toString()}`, {
      headers: {
        'Client-ID': clientId,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!streamsRes.ok) {
      throw new Error(`Twitch streams HTTP ${streamsRes.status}`);
    }

    const streamsJson = (await streamsRes.json()) as {
      data?: Array<{
        user_login: string;
        title: string;
        game_name: string;
        viewer_count: number;
      }>;
    };

    const liveMap: Record<string, LiveTwitchInfo> = {};
    for (const s of streamsJson.data || []) {
      liveMap[s.user_login.toLowerCase()] = {
        login: s.user_login.toLowerCase(),
        title: s.title,
        gameName: s.game_name,
        viewerCount: s.viewer_count,
      };
    }

    res.status(200).json({
      configured: true,
      liveMap,
      liveCount: Object.keys(liveMap).length,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(200).json({
      configured: true,
      liveMap: {},
      error: err instanceof Error ? err.message : 'Twitch sync failed',
      updatedAt: new Date().toISOString(),
    });
  }
}

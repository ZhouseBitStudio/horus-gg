export interface V1Env {
  horus_gg_db?: D1Database;
  HORUS_CACHE?: KVNamespace;
}

export interface ApiError {
  code: string;
  message: string;
}

export function v1Json(
  data: unknown,
  options: { status?: number; cacheControl?: string; meta?: Record<string, unknown> } = {},
): Response {
  const status = options.status ?? 200;
  const cacheControl = options.cacheControl ?? 'public, max-age=60, stale-while-revalidate=300';
  return new Response(
    JSON.stringify({
      ok: status >= 200 && status < 300,
      data,
      meta: {
        version: 'v1',
        timestamp: new Date().toISOString(),
        ...(options.meta ?? {}),
      },
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': cacheControl,
      },
    },
  );
}

export function v1Error(code: string, message: string, status = 400): Response {
  return new Response(
    JSON.stringify({
      ok: false,
      error: { code, message },
      meta: { version: 'v1', timestamp: new Date().toISOString() },
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    },
  );
}

function parsePagination(url: URL): { limit: number; offset: number } {
  const rawLimit = Number(url.searchParams.get('limit') || '50');
  const rawOffset = Number(url.searchParams.get('offset') || '0');
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.floor(rawLimit)), 100) : 50;
  const offset = Number.isFinite(rawOffset) ? Math.max(0, Math.floor(rawOffset)) : 0;
  return { limit, offset };
}

const VALID_GAMES = new Set(['lol-pc', 'wild-rift', 'valorant']);

async function withLayeredCache(
  cacheKeyPath: string,
  ttlSeconds: number,
  env: V1Env,
  producer: () => Promise<Response>,
): Promise<Response> {
  const edgeCache = (caches as unknown as { default?: Cache }).default;
  const edgeReq = new Request(`https://cache.horus-gg.internal${cacheKeyPath}`);
  try {
    const hit = await edgeCache?.match(edgeReq);
    if (hit) return hit;
  } catch {
    // Edge cache is best effort
  }

  if (env.HORUS_CACHE) {
    try {
      const kvHit = await env.HORUS_CACHE.get(`v1:${cacheKeyPath}`);
      if (kvHit) {
        const res = new Response(kvHit, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': `public, max-age=${ttlSeconds}, stale-while-revalidate=${ttlSeconds * 3}`,
            'X-Cache-Layer': 'kv',
          },
        });
        edgeCache?.put(edgeReq, res.clone()).catch(() => {});
        return res;
      }
    } catch {
      // KV is best effort
    }
  }

  const fresh = await producer();
  if (fresh.ok) {
    const bodyText = await fresh.clone().text();
    edgeCache?.put(edgeReq, fresh.clone()).catch(() => {});
    if (env.HORUS_CACHE) {
      env.HORUS_CACHE.put(`v1:${cacheKeyPath}`, bodyText, { expirationTtl: Math.max(60, ttlSeconds * 4) }).catch(() => {});
    }
  }
  return fresh;
}

export async function handleV1Request(request: Request, url: URL, env: V1Env): Promise<Response | null> {
  const { pathname } = url;
  if (!pathname.startsWith('/api/v1/')) return null;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return v1Error('METHOD_NOT_ALLOWED', 'Only GET and HEAD are supported on /api/v1/*', 405);
  }

  if (pathname === '/api/v1/health') {
    let dbOk = false;
    if (env.horus_gg_db) {
      try {
        await env.horus_gg_db.prepare('SELECT 1').first();
        dbOk = true;
      } catch {
        dbOk = false;
      }
    }
    return v1Json(
      { status: dbOk ? 'healthy' : 'degraded', d1: dbOk, kv: Boolean(env.HORUS_CACHE) },
      { cacheControl: 'no-store' },
    );
  }

  if (pathname === '/api/v1/status') {
    let sources: unknown[] = [];
    if (env.horus_gg_db) {
      try {
        const res = await env.horus_gg_db.prepare('SELECT * FROM source_health ORDER BY source_name ASC').all();
        sources = res.results ?? [];
      } catch {
        sources = [];
      }
    }
    return v1Json({ sources }, { cacheControl: 'public, max-age=30' });
  }

  if (pathname === '/api/v1/games') {
    return v1Json([
      { id: 'lol-pc', name: 'League of Legends', nameAr: 'ليج أوف ليجيندز', accent: '#C89B3C' },
      { id: 'valorant', name: 'VALORANT', nameAr: 'فالورانت', accent: '#D92638' },
      { id: 'wild-rift', name: 'Wild Rift', nameAr: 'وايلد ريفت', accent: '#00B8D9' },
    ]);
  }

  if (pathname === '/api/v1/teams') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    const game = url.searchParams.get('game');
    if (game && !VALID_GAMES.has(game)) return v1Error('INVALID_PARAM', 'Invalid game filter', 400);

    return withLayeredCache(url.pathname + url.search, 300, env, async () => {
      const query = game
        ? env.horus_gg_db!
            .prepare('SELECT * FROM teams WHERE games_json LIKE ? ORDER BY name ASC LIMIT ? OFFSET ?')
            .bind(`%${game}%`, limit, offset)
        : env.horus_gg_db!.prepare('SELECT * FROM teams ORDER BY name ASC LIMIT ? OFFSET ?').bind(limit, offset);
      const res = await query.all();
      return v1Json(res.results ?? [], {
        cacheControl: 'public, max-age=300, stale-while-revalidate=900',
        meta: { limit, offset, count: (res.results ?? []).length },
      });
    });
  }

  if (pathname === '/api/v1/tournaments') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    const game = url.searchParams.get('game');
    if (game && !VALID_GAMES.has(game)) return v1Error('INVALID_PARAM', 'Invalid game filter', 400);

    const sql = game
      ? `SELECT e.edition_id, e.series_id, e.year, e.split, e.name, e.name_ar, e.location, e.start_date, e.end_date,
                e.champion_team_id, e.runner_up_team_id, e.final_score, e.prize_pool, e.status, s.game, s.region, s.logo_url
         FROM tournament_editions e
         JOIN tournament_series s ON s.series_id = e.series_id
         WHERE s.game = ?
         ORDER BY e.year DESC, e.name ASC LIMIT ? OFFSET ?`
      : `SELECT e.edition_id, e.series_id, e.year, e.split, e.name, e.name_ar, e.location, e.start_date, e.end_date,
                e.champion_team_id, e.runner_up_team_id, e.final_score, e.prize_pool, e.status, s.game, s.region, s.logo_url
         FROM tournament_editions e
         JOIN tournament_series s ON s.series_id = e.series_id
         ORDER BY e.year DESC, e.name ASC LIMIT ? OFFSET ?`;

    return withLayeredCache(url.pathname + url.search, 300, env, async () => {
      const res = game
        ? await env.horus_gg_db!.prepare(sql).bind(game, limit, offset).all()
        : await env.horus_gg_db!.prepare(sql).bind(limit, offset).all();
      return v1Json(res.results ?? [], {
        cacheControl: 'public, max-age=300, stale-while-revalidate=900',
        meta: { limit, offset, count: (res.results ?? []).length },
      });
    });
  }

  if (pathname === '/api/v1/champions') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    const game = url.searchParams.get('game');
    if (game && !VALID_GAMES.has(game)) return v1Error('INVALID_PARAM', 'Invalid game filter', 400);
    return withLayeredCache(url.pathname + url.search, 600, env, async () => {
      const res = game
        ? await env.horus_gg_db!.prepare('SELECT * FROM champions WHERE game = ? ORDER BY name ASC LIMIT ? OFFSET ?').bind(game, limit, offset).all()
        : await env.horus_gg_db!.prepare('SELECT * FROM champions ORDER BY name ASC LIMIT ? OFFSET ?').bind(limit, offset).all();
      return v1Json(res.results ?? [], {
        cacheControl: 'public, max-age=600, stale-while-revalidate=1800',
        meta: { limit, offset, count: (res.results ?? []).length },
      });
    });
  }

  if (pathname === '/api/v1/items') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    const game = url.searchParams.get('game');
    if (game && !VALID_GAMES.has(game)) return v1Error('INVALID_PARAM', 'Invalid game filter', 400);
    return withLayeredCache(url.pathname + url.search, 600, env, async () => {
      const res = game
        ? await env.horus_gg_db!.prepare('SELECT * FROM items WHERE game = ? ORDER BY id ASC LIMIT ? OFFSET ?').bind(game, limit, offset).all()
        : await env.horus_gg_db!.prepare('SELECT * FROM items ORDER BY id ASC LIMIT ? OFFSET ?').bind(limit, offset).all();
      return v1Json(res.results ?? [], {
        cacheControl: 'public, max-age=600, stale-while-revalidate=1800',
        meta: { limit, offset, count: (res.results ?? []).length },
      });
    });
  }

  if (pathname === '/api/v1/glossary') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    return withLayeredCache(url.pathname + url.search, 600, env, async () => {
      const res = await env.horus_gg_db!.prepare('SELECT * FROM glossary_terms ORDER BY term ASC LIMIT ? OFFSET ?').bind(limit, offset).all();
      return v1Json(res.results ?? [], {
        cacheControl: 'public, max-age=600, stale-while-revalidate=1800',
        meta: { limit, offset, count: (res.results ?? []).length },
      });
    });
  }

  if (pathname === '/api/v1/creators') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    const res = await env.horus_gg_db.prepare('SELECT * FROM creators ORDER BY name ASC LIMIT ? OFFSET ?').bind(limit, offset).all();
    return v1Json(res.results ?? [], { meta: { limit, offset, count: (res.results ?? []).length } });
  }

  if (pathname === '/api/v1/leaks') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const res = await env.horus_gg_db.prepare('SELECT * FROM leaks ORDER BY date DESC').all();
    return v1Json(res.results ?? [], { meta: { count: (res.results ?? []).length } });
  }

  if (pathname === '/api/v1/matches') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const { limit, offset } = parsePagination(url);
    const status = url.searchParams.get('status');
    const game = url.searchParams.get('game');
    if (game && !VALID_GAMES.has(game)) return v1Error('INVALID_PARAM', 'Invalid game filter', 400);
    if (status && !['live', 'upcoming', 'finished'].includes(status)) {
      return v1Error('INVALID_PARAM', 'Invalid status filter', 400);
    }

    const clauses: string[] = [];
    const binds: unknown[] = [];
    if (game) {
      clauses.push('game = ?');
      binds.push(game);
    }
    if (status) {
      clauses.push('status = ?');
      binds.push(status);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const sql = `SELECT * FROM matches ${where} ORDER BY start_time_utc DESC LIMIT ? OFFSET ?`;
    const res = await env.horus_gg_db.prepare(sql).bind(...binds, limit, offset).all();
    return v1Json(res.results ?? [], {
      cacheControl: status === 'live' ? 'public, max-age=15, stale-while-revalidate=30' : 'public, max-age=60, stale-while-revalidate=300',
      meta: { limit, offset, count: (res.results ?? []).length },
    });
  }

  if (pathname === '/api/v1/search') {
    if (!env.horus_gg_db) return v1Error('SERVICE_UNAVAILABLE', 'Database binding not configured', 503);
    const q = (url.searchParams.get('q') || '').trim();
    if (!q || q.length > 80) return v1Error('INVALID_PARAM', 'Query q must be 1-80 characters', 400);
    const like = `%${q}%`;
    const [teams, tournaments, players] = await Promise.all([
      env.horus_gg_db.prepare('SELECT canonical_id, name, tag, logo_url FROM teams WHERE name LIKE ? OR tag LIKE ? LIMIT 10').bind(like, like).all(),
      env.horus_gg_db.prepare('SELECT series_id, name, name_ar, game, logo_url FROM tournament_series WHERE name LIKE ? OR name_ar LIKE ? LIMIT 10').bind(like, like).all(),
      env.horus_gg_db.prepare('SELECT player_id, handle, role, photo_url FROM players WHERE handle LIKE ? OR real_name LIKE ? LIMIT 10').bind(like, like).all(),
    ]);
    return v1Json({
      teams: teams.results ?? [],
      tournaments: tournaments.results ?? [],
      players: players.results ?? [],
    });
  }

  if (pathname === '/api/v1/openapi.json') {
    return v1Json({
      openapi: '3.0.3',
      info: { title: 'HORUS GG API', version: '1.0.0' },
      paths: {
        '/api/v1/health': { get: { summary: 'Health check' } },
        '/api/v1/status': { get: { summary: 'Data source freshness status' } },
        '/api/v1/games': { get: { summary: 'Supported games' } },
        '/api/v1/teams': { get: { summary: 'List teams' } },
        '/api/v1/tournaments': { get: { summary: 'List tournament series' } },
        '/api/v1/matches': { get: { summary: 'List matches' } },
        '/api/v1/search': { get: { summary: 'Search teams, tournaments, players' } },
      },
    });
  }

  return v1Error('NOT_FOUND', `Unknown v1 endpoint: ${pathname}`, 404);
}

import { ADMIN_EMAIL, getSessionUser } from './auth';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function handleAdminRequest(
  request: Request,
  pathname: string,
  db?: D1Database
): Promise<Response> {
  if (!db) {
    return json({ ok: false, error: 'Database not configured' }, 503);
  }

  if (pathname === '/api/site-overrides' && request.method === 'GET') {
    const [creatorsRes, championsRes] = await Promise.all([
      db.prepare('SELECT id, data_json FROM admin_creators ORDER BY created_at DESC LIMIT 200').all<{
        id: string;
        data_json: string;
      }>(),
      db.prepare('SELECT id, game, data_json FROM admin_champions ORDER BY created_at DESC LIMIT 200').all<{
        id: string;
        game: string;
        data_json: string;
      }>(),
    ]);
    const creators = (creatorsRes.results || [])
      .map((r) => {
        try {
          return JSON.parse(r.data_json);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    const champions = (championsRes.results || [])
      .map((r) => {
        try {
          return { ...(JSON.parse(r.data_json) as Record<string, unknown>), game: r.game };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    return json({ ok: true, creators, champions });
  }

  const user = await getSessionUser(request, db);
  if (!user || user.email.toLowerCase() !== ADMIN_EMAIL) {
    return json({ ok: false, error: 'Forbidden' }, 403);
  }

  if (pathname === '/api/admin/overview' && request.method === 'GET') {
    const [usersRes, bannedRes, creatorsRes, championsRes] = await Promise.all([
      db
        .prepare('SELECT id, email, username, created_at FROM users ORDER BY created_at DESC LIMIT 200')
        .all<{ id: string; email: string; username: string; created_at: number }>(),
      db
        .prepare('SELECT email, reason, banned_at FROM banned_emails ORDER BY banned_at DESC LIMIT 200')
        .all<{ email: string; reason: string; banned_at: number }>(),
      db
        .prepare('SELECT id, data_json, created_at FROM admin_creators ORDER BY created_at DESC LIMIT 200')
        .all<{ id: string; data_json: string; created_at: number }>(),
      db
        .prepare('SELECT id, game, data_json, created_at FROM admin_champions ORDER BY created_at DESC LIMIT 200')
        .all<{ id: string; game: string; data_json: string; created_at: number }>(),
    ]);

    return json({
      ok: true,
      users: usersRes.results || [],
      banned: bannedRes.results || [],
      creators: (creatorsRes.results || []).map((r) => {
        try {
          return JSON.parse(r.data_json);
        } catch {
          return { id: r.id };
        }
      }),
      champions: (championsRes.results || []).map((r) => {
        try {
          return { ...(JSON.parse(r.data_json) as Record<string, unknown>), id: r.id, game: r.game };
        } catch {
          return { id: r.id, game: r.game };
        }
      }),
    });
  }

  if (pathname === '/api/admin/ban' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { email?: string; reason?: string } | null;
    const email = (body?.email || '').trim().toLowerCase();
    const reason = (body?.reason || '').trim().slice(0, 200);
    if (!email || !email.includes('@')) {
      return json({ ok: false, error: 'بريد إلكتروني غير صحيح' }, 400);
    }
    if (email === ADMIN_EMAIL) {
      return json({ ok: false, error: 'لا يمكن حظر حساب الأدمن' }, 400);
    }
    await db.batch([
      db
        .prepare(
          `INSERT INTO banned_emails (email, reason, banned_at) VALUES (?1, ?2, ?3)
           ON CONFLICT(email) DO UPDATE SET reason = excluded.reason, banned_at = excluded.banned_at`
        )
        .bind(email, reason, Date.now()),
      db.prepare('DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE email = ?1)').bind(email),
    ]);
    return json({ ok: true });
  }

  if (pathname === '/api/admin/unban' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { email?: string } | null;
    const email = (body?.email || '').trim().toLowerCase();
    if (!email) return json({ ok: false, error: 'البريد مطلوب' }, 400);
    await db.prepare('DELETE FROM banned_emails WHERE email = ?1').bind(email).run();
    return json({ ok: true });
  }

  if (pathname === '/api/admin/creators' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { creator?: Record<string, unknown> } | null;
    const creator = body?.creator;
    const id = typeof creator?.id === 'string' && creator.id.trim() ? creator.id.trim() : `admin-creator-${Date.now()}`;
    if (!creator || typeof creator.name !== 'string' || !creator.name.trim()) {
      return json({ ok: false, error: 'اسم الستريمر مطلوب' }, 400);
    }
    const normalized = { ...creator, id };
    await db
      .prepare(
        `INSERT INTO admin_creators (id, data_json, created_at) VALUES (?1, ?2, ?3)
         ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json`
      )
      .bind(id, JSON.stringify(normalized), Date.now())
      .run();
    return json({ ok: true, creator: normalized });
  }

  if (pathname === '/api/admin/creators' && request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!id) return json({ ok: false, error: 'id required' }, 400);
    await db.prepare('DELETE FROM admin_creators WHERE id = ?1').bind(id).run();
    return json({ ok: true });
  }

  if (pathname === '/api/admin/champions' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as {
      game?: string;
      champion?: Record<string, unknown>;
    } | null;
    const game = body?.game === 'lol-pc' ? 'lol-pc' : 'wild-rift';
    const champ = body?.champion;
    const name = typeof champ?.name === 'string' ? champ.name.trim() : '';
    if (!champ || !name) {
      return json({ ok: false, error: 'اسم الشامبيون مطلوب' }, 400);
    }
    const id = typeof champ.id === 'string' && champ.id.trim() ? champ.id.trim() : name.replace(/\s+/g, '');
    const normalized = { ...champ, id, name, game };
    await db
      .prepare(
        `INSERT INTO admin_champions (id, game, data_json, created_at) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(id) DO UPDATE SET game = excluded.game, data_json = excluded.data_json`
      )
      .bind(id, game, JSON.stringify(normalized), Date.now())
      .run();
    return json({ ok: true, champion: normalized });
  }

  if (pathname === '/api/admin/champions' && request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!id) return json({ ok: false, error: 'id required' }, 400);
    await db.prepare('DELETE FROM admin_champions WHERE id = ?1').bind(id).run();
    return json({ ok: true });
  }

  return json({ ok: false, error: 'Not Found' }, 404);
}

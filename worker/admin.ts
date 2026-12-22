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

  // --- External AI Providers (OpenAI-compatible APIs with token usage tracking) ---
  if (pathname === '/api/admin/ai-providers' && request.method === 'GET') {
    await ensureAiProvidersTable(db);
    const rows = await db
      .prepare('SELECT * FROM ai_providers ORDER BY priority ASC, created_at ASC')
      .all<AiProviderRow>();
    const providers = (rows.results || []).map(toPublicAiProvider);
    return json({ ok: true, providers });
  }

  if (pathname === '/api/admin/ai-providers' && request.method === 'POST') {
    await ensureAiProvidersTable(db);
    const body = (await request.json().catch(() => null)) as {
      label?: string;
      baseUrl?: string;
      apiKey?: string;
      model?: string;
      supportsVision?: boolean;
      priority?: number;
      tokenLimit?: number;
    } | null;
    const label = (body?.label || '').trim().slice(0, 80);
    const baseUrl = normalizeBaseUrl(body?.baseUrl || '');
    const apiKey = (body?.apiKey || '').trim();
    const model = (body?.model || '').trim().slice(0, 140);
    const supportsVision = body?.supportsVision ? 1 : 0;
    const priority = Number.isFinite(body?.priority) ? Math.max(1, Math.min(999, Math.round(Number(body?.priority)))) : 10;
    const tokenLimit = Number.isFinite(body?.tokenLimit) ? Math.max(0, Math.round(Number(body?.tokenLimit))) : 0;
    if (!label || !baseUrl || !apiKey || !model) {
      return json({ ok: false, error: 'الاسم ورابط Base URL والمفتاح واسم الموديل مطلوبين' }, 400);
    }
    const id = `aip_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db
      .prepare(
        `INSERT INTO ai_providers (id, label, base_url, api_key, model, supports_vision, enabled, priority, token_limit, tokens_used, requests_count, last_status, last_error, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7, ?8, 0, 0, 'idle', '', ?9)`
      )
      .bind(id, label, baseUrl, apiKey, model, supportsVision, priority, tokenLimit, Date.now())
      .run();
    const created = await db.prepare('SELECT * FROM ai_providers WHERE id = ?1').bind(id).first<AiProviderRow>();
    return json({ ok: true, provider: created ? toPublicAiProvider(created) : null });
  }

  if (pathname === '/api/admin/ai-providers' && request.method === 'PATCH') {
    await ensureAiProvidersTable(db);
    const body = (await request.json().catch(() => null)) as {
      id?: string;
      enabled?: boolean;
      priority?: number;
      tokenLimit?: number;
      supportsVision?: boolean;
      label?: string;
      model?: string;
      baseUrl?: string;
      apiKey?: string;
      resetUsage?: boolean;
    } | null;
    const id = (body?.id || '').trim();
    if (!id) return json({ ok: false, error: 'id required' }, 400);
    const existing = await db.prepare('SELECT * FROM ai_providers WHERE id = ?1').bind(id).first<AiProviderRow>();
    if (!existing) return json({ ok: false, error: 'Not found' }, 404);
    const nextLabel = typeof body?.label === 'string' && body.label.trim() ? body.label.trim().slice(0, 80) : existing.label;
    const nextBaseUrl = typeof body?.baseUrl === 'string' && body.baseUrl.trim() ? normalizeBaseUrl(body.baseUrl) || existing.base_url : existing.base_url;
    const nextApiKey = typeof body?.apiKey === 'string' && body.apiKey.trim() ? body.apiKey.trim() : existing.api_key;
    const nextModel = typeof body?.model === 'string' && body.model.trim() ? body.model.trim().slice(0, 140) : existing.model;
    const nextVision = typeof body?.supportsVision === 'boolean' ? (body.supportsVision ? 1 : 0) : existing.supports_vision;
    const nextEnabled = typeof body?.enabled === 'boolean' ? (body.enabled ? 1 : 0) : existing.enabled;
    const nextPriority = Number.isFinite(body?.priority) ? Math.max(1, Math.min(999, Math.round(Number(body?.priority)))) : existing.priority;
    const nextTokenLimit = Number.isFinite(body?.tokenLimit) ? Math.max(0, Math.round(Number(body?.tokenLimit))) : existing.token_limit;
    const nextTokensUsed = body?.resetUsage ? 0 : existing.tokens_used;
    const nextRequests = body?.resetUsage ? 0 : existing.requests_count;
    const nextStatus = body?.resetUsage ? 'idle' : existing.last_status;
    const nextError = body?.resetUsage ? '' : existing.last_error;
    await db
      .prepare(
        `UPDATE ai_providers
         SET label=?1, base_url=?2, api_key=?3, model=?4, supports_vision=?5, enabled=?6, priority=?7, token_limit=?8, tokens_used=?9, requests_count=?10, last_status=?11, last_error=?12
         WHERE id=?13`
      )
      .bind(nextLabel, nextBaseUrl, nextApiKey, nextModel, nextVision, nextEnabled, nextPriority, nextTokenLimit, nextTokensUsed, nextRequests, nextStatus, nextError, id)
      .run();
    const updated = await db.prepare('SELECT * FROM ai_providers WHERE id = ?1').bind(id).first<AiProviderRow>();
    return json({ ok: true, provider: updated ? toPublicAiProvider(updated) : null });
  }

  if (pathname === '/api/admin/ai-providers' && request.method === 'DELETE') {
    await ensureAiProvidersTable(db);
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!id) return json({ ok: false, error: 'id required' }, 400);
    await db.prepare('DELETE FROM ai_providers WHERE id = ?1').bind(id).run();
    return json({ ok: true });
  }

  if (pathname === '/api/admin/ai-providers/test' && request.method === 'POST') {
    await ensureAiProvidersTable(db);
    const body = (await request.json().catch(() => null)) as { id?: string } | null;
    const id = (body?.id || '').trim();
    if (!id) return json({ ok: false, error: 'id required' }, 400);
    const row = await db.prepare('SELECT * FROM ai_providers WHERE id = ?1').bind(id).first<AiProviderRow>();
    if (!row) return json({ ok: false, error: 'Not found' }, 404);
    try {
      const isAnthropic = /api\.anthropic\.com/i.test(row.base_url);
      const endpoint = isAnthropic ? `${row.base_url}/messages` : `${row.base_url}/chat/completions`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: isAnthropic
          ? {
              'x-api-key': row.api_key,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
            }
          : {
              Authorization: `Bearer ${row.api_key}`,
              'content-type': 'application/json',
            },
        body: JSON.stringify({
          model: row.model,
          messages: [{ role: 'user', content: 'Reply with OK only.' }],
          max_tokens: 16,
          temperature: 0,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        const errText = (await res.text().catch(() => '')).slice(0, 180);
        const statusLabel = res.status === 429 || /quota|insufficient|credit|limit/i.test(errText) ? 'quota' : 'error';
        await recordAiProviderUsage(db, row.id, { tokensUsed: 0, status: statusLabel, error: `HTTP ${res.status}: ${errText}` });
        return json({ ok: false, status: statusLabel, error: `HTTP ${res.status}: ${errText}` }, 200);
      }
      const data = (await res.json().catch(() => ({}))) as {
        choices?: Array<{ message?: { content?: string } }>;
        content?: Array<{ text?: string }>;
        usage?: { total_tokens?: number; prompt_tokens?: number; completion_tokens?: number; input_tokens?: number; output_tokens?: number };
      };
      const tokens = Number(
        data.usage?.total_tokens ||
          (data.usage?.prompt_tokens || 0) + (data.usage?.completion_tokens || 0) ||
          (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0) ||
          0
      );
      const reply = (data.choices?.[0]?.message?.content || data.content?.[0]?.text || 'OK').trim().slice(0, 60);
      await recordAiProviderUsage(db, row.id, { tokensUsed: tokens, status: 'ok', error: '' });
      return json({ ok: true, status: 'ok', reply, tokens });
    } catch (err) {
      const msg = err instanceof Error ? err.message.slice(0, 160) : 'Connection error';
      await recordAiProviderUsage(db, row.id, { tokensUsed: 0, status: 'error', error: msg });
      return json({ ok: false, status: 'error', error: msg }, 200);
    }
  }

  return json({ ok: false, error: 'Not Found' }, 404);
}

export interface AiProviderRow {
  id: string;
  label: string;
  base_url: string;
  api_key: string;
  model: string;
  supports_vision: number;
  enabled: number;
  priority: number;
  token_limit: number;
  tokens_used: number;
  requests_count: number;
  last_status: string;
  last_error: string;
  last_used_at: number | null;
  created_at: number;
}

function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '').replace(/\/chat\/completions$/i, '');
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return '';
  }
  if (parsed.protocol !== 'https:') return '';
  const host = parsed.hostname.toLowerCase();
  // Reject loopback, link-local, and RFC1918 private addresses to prevent SSRF.
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    return '';
  }
  return trimmed;
}

function maskKey(key: string): string {
  if (!key) return '';
  if (key.length <= 8) return '****';
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}

function toPublicAiProvider(row: AiProviderRow) {
  const limit = Number(row.token_limit || 0);
  const used = Number(row.tokens_used || 0);
  const remaining = limit > 0 ? Math.max(0, limit - used) : null;
  const percentUsed = limit > 0 ? Math.min(100, Math.round((used / limit) * 1000) / 10) : null;
  return {
    id: row.id,
    label: row.label,
    baseUrl: row.base_url,
    apiKeyMasked: maskKey(row.api_key),
    model: row.model,
    supportsVision: Boolean(row.supports_vision),
    enabled: Boolean(row.enabled),
    priority: row.priority,
    tokenLimit: limit,
    tokensUsed: used,
    remainingTokens: remaining,
    percentUsed,
    requestsCount: row.requests_count || 0,
    lastStatus: row.last_status || 'idle',
    lastError: row.last_error || '',
    lastUsedAt: row.last_used_at || null,
    createdAt: row.created_at,
  };
}

let aiProvidersTableReady = false;

export async function ensureAiProvidersTable(db: D1Database): Promise<void> {
  if (aiProvidersTableReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS ai_providers (
        id TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        base_url TEXT NOT NULL,
        api_key TEXT NOT NULL,
        model TEXT NOT NULL,
        supports_vision INTEGER NOT NULL DEFAULT 0,
        enabled INTEGER NOT NULL DEFAULT 1,
        priority INTEGER NOT NULL DEFAULT 10,
        token_limit INTEGER NOT NULL DEFAULT 0,
        tokens_used INTEGER NOT NULL DEFAULT 0,
        requests_count INTEGER NOT NULL DEFAULT 0,
        last_status TEXT NOT NULL DEFAULT 'idle',
        last_error TEXT NOT NULL DEFAULT '',
        last_used_at INTEGER,
        created_at INTEGER NOT NULL
      )`
    )
    .run();
  aiProvidersTableReady = true;
}

export async function listActiveAiProviders(
  db?: D1Database,
  opts?: { visionOnly?: boolean }
): Promise<AiProviderRow[]> {
  if (!db) return [];
  try {
    await ensureAiProvidersTable(db);
    const sql = opts?.visionOnly
      ? 'SELECT * FROM ai_providers WHERE enabled = 1 AND supports_vision = 1 AND (token_limit = 0 OR tokens_used < token_limit) ORDER BY priority ASC, created_at ASC'
      : 'SELECT * FROM ai_providers WHERE enabled = 1 AND (token_limit = 0 OR tokens_used < token_limit) ORDER BY priority ASC, created_at ASC';
    const res = await db.prepare(sql).all<AiProviderRow>();
    return res.results || [];
  } catch {
    return [];
  }
}

export async function recordAiProviderUsage(
  db: D1Database | undefined,
  id: string,
  info: { tokensUsed?: number; status: 'ok' | 'quota' | 'error'; error?: string }
): Promise<void> {
  if (!db || !id) return;
  try {
    await ensureAiProvidersTable(db);
    const addTokens = Math.max(0, Math.round(Number(info.tokensUsed || 0)));
    await db
      .prepare(
        `UPDATE ai_providers
         SET tokens_used = tokens_used + ?1,
             requests_count = requests_count + 1,
             last_status = ?2,
             last_error = ?3,
             last_used_at = ?4
         WHERE id = ?5`
      )
      .bind(addTokens, info.status, (info.error || '').slice(0, 220), Date.now(), id)
      .run();
  } catch {
    // Non-fatal telemetry update
  }
}

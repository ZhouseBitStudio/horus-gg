/**
 * Cloudflare D1 User Authentication & Cloud Sync (PBKDF2 + HttpOnly Cookie).
 */

export interface AuthUser {
  id: string;
  email: string;
  username: string;
}

export interface UserCloudData {
  favorites: string[];
  notifyIds: string[];
  coachThreads: unknown[];
  prefs: Record<string, unknown>;
}

const SESSION_COOKIE = 'horus_session';
const OAUTH_STATE_COOKIE = 'horus_oauth_state';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return toHex(digest);
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2:${toHex(salt)}:${toHex(derived)}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'pbkdf2') return false;
  const salt = fromHex(parts[1]);
  const expected = parts[2];
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    key,
    256
  );
  const actual = toHex(derived);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

function readCookie(request: Request, name: string): string | null {
  const cookie = request.headers.get('cookie') || '';
  for (const part of cookie.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

function makeSessionCookie(token: string, maxAgeSeconds: number, secure: boolean): string {
  const attrs = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

function authJson(body: unknown, status = 200, cookieHeader?: string): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
  if (cookieHeader) headers['Set-Cookie'] = cookieHeader;
  return new Response(JSON.stringify(body), { status, headers });
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const ADMIN_EMAIL = 'deeshamostafa2002@gmail.com';

async function isEmailBanned(db: D1Database, email: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT email FROM banned_emails WHERE email = ?1')
    .bind(email.trim().toLowerCase())
    .first();
  return Boolean(row);
}

export async function getSessionUser(request: Request, db: D1Database): Promise<AuthUser | null> {
  const rawToken = readCookie(request, SESSION_COOKIE);
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = await sha256Hex(rawToken);
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.username, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?1`
    )
    .bind(tokenHash)
    .first<{ id: string; email: string; username: string; expires_at: number }>();
  if (!row || row.expires_at < Date.now()) {
    if (row) await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(tokenHash).run();
    return null;
  }
  return { id: row.id, email: row.email, username: row.username };
}

async function loadUserData(db: D1Database, userId: string): Promise<UserCloudData> {
  const row = await db
    .prepare('SELECT favorites_json, notify_ids_json, coach_threads_json, prefs_json FROM user_data WHERE user_id = ?1')
    .bind(userId)
    .first<{
      favorites_json: string;
      notify_ids_json: string;
      coach_threads_json: string;
      prefs_json: string;
    }>();
  return {
    favorites: safeParseJson<string[]>(row?.favorites_json, []),
    notifyIds: safeParseJson<string[]>(row?.notify_ids_json, []),
    coachThreads: safeParseJson<unknown[]>(row?.coach_threads_json, []),
    prefs: safeParseJson<Record<string, unknown>>(row?.prefs_json, {}),
  };
}

const AUTH_RATE_WINDOW_MS = 60_000;
const AUTH_RATE_MAX = 12;
const authRateMap = new Map<string, number[]>();

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (authRateMap.get(ip) || []).filter((t) => now - t < AUTH_RATE_WINDOW_MS);
  if (prev.length >= AUTH_RATE_MAX) {
    authRateMap.set(ip, prev);
    return false;
  }
  prev.push(now);
  authRateMap.set(ip, prev);
  if (authRateMap.size > 500) {
    for (const [k, v] of authRateMap) {
      if (v.every((t) => now - t >= AUTH_RATE_WINDOW_MS)) authRateMap.delete(k);
    }
  }
  return true;
}

export async function handleAuthRequest(
  request: Request,
  pathname: string,
  db?: D1Database,
  oauth?: { googleClientId?: string; googleClientSecret?: string }
): Promise<Response> {
  if (!db) {
    return authJson({ ok: false, error: 'Database not configured' }, 503);
  }
  const url = new URL(request.url);
  const isHttps = url.protocol === 'https:';
  const googleClientId = oauth?.googleClientId?.trim();
  const googleClientSecret = oauth?.googleClientSecret?.trim();

  if (pathname === '/api/auth/google' && request.method === 'GET') {
    if (!googleClientId || !googleClientSecret) {
      return Response.redirect(`${url.origin}/?auth_error=google_not_configured`, 302);
    }
    const state = toHex(crypto.getRandomValues(new Uint8Array(16)));
    const redirectUri = `${url.origin}/api/auth/google/callback`;
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', googleClientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('prompt', 'select_account');

    const headers = new Headers();
    headers.set('Location', authUrl.toString());
    headers.set(
      'Set-Cookie',
      `${OAUTH_STATE_COOKIE}=${state}; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=600${isHttps ? '; Secure' : ''}`
    );
    return new Response(null, { status: 302, headers });
  }

  if (pathname === '/api/auth/google/callback' && request.method === 'GET') {
    const clearStateCookie = `${OAUTH_STATE_COOKIE}=; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=0${isHttps ? '; Secure' : ''}`;
    const redirectWithError = (codeStr: string) => {
      const h = new Headers();
      h.set('Location', `${url.origin}/?auth_error=${encodeURIComponent(codeStr)}`);
      h.append('Set-Cookie', clearStateCookie);
      return new Response(null, { status: 302, headers: h });
    };

    if (!googleClientId || !googleClientSecret) {
      return redirectWithError('google_not_configured');
    }
    const errParam = url.searchParams.get('error');
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const expectedState = readCookie(request, OAUTH_STATE_COOKIE);
    if (errParam || !code || !state || !expectedState || state !== expectedState) {
      return redirectWithError('google_cancelled');
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: `${url.origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }).toString(),
    });
    const tokenData = (await tokenRes.json().catch(() => null)) as { access_token?: string } | null;
    if (!tokenRes.ok || !tokenData?.access_token) {
      return redirectWithError('google_token_failed');
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await profileRes.json().catch(() => null)) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
    } | null;
    const email = (profile?.email || '').trim().toLowerCase();
    if (!profileRes.ok || !email || profile?.email_verified !== true) {
      return redirectWithError('google_profile_failed');
    }
    if (await isEmailBanned(db, email)) {
      return redirectWithError('account_banned');
    }

    const existing = await db
      .prepare('SELECT id, email, username FROM users WHERE email = ?1')
      .bind(email)
      .first<{ id: string; email: string; username: string }>();

    const now = Date.now();
    let userId: string;
    if (existing) {
      userId = existing.id;
    } else {
      userId = `u_${crypto.randomUUID()}`;
      const username = ((profile?.name || email.split('@')[0] || 'Player').trim() || 'Player').slice(0, 32);
      const oauthPlaceholder = `google_oauth:${toHex(crypto.getRandomValues(new Uint8Array(16)))}`;
      await db.batch([
        db
          .prepare('INSERT INTO users (id, email, username, password_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
          .bind(userId, email, username, oauthPlaceholder, now),
        db
          .prepare(
            'INSERT INTO user_data (user_id, favorites_json, notify_ids_json, coach_threads_json, prefs_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
          )
          .bind(userId, '[]', '[]', '[]', '{}', now),
      ]);
    }

    const rawToken = toHex(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256Hex(rawToken);
    await db
      .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)')
      .bind(tokenHash, userId, now + SESSION_TTL_MS, now)
      .run();

    const headers = new Headers();
    headers.set('Location', `${url.origin}/?auth=ok`);
    headers.append('Set-Cookie', makeSessionCookie(rawToken, Math.floor(SESSION_TTL_MS / 1000), isHttps));
    headers.append(
      'Set-Cookie',
      `auth_hint=1; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${isHttps ? '; Secure' : ''}`
    );
    headers.append('Set-Cookie', clearStateCookie);
    return new Response(null, { status: 302, headers });
  }

  if (pathname === '/api/auth/me' && request.method === 'GET') {
    const user = await getSessionUser(request, db);
    if (!user) return authJson({ ok: true, user: null, isAdmin: false });
    const data = await loadUserData(db, user.id);
    const isAdmin = user.email.toLowerCase() === ADMIN_EMAIL;
    return authJson({ ok: true, user, isAdmin, data });
  }

  if (pathname === '/api/auth/logout' && request.method === 'POST') {
    const rawToken = readCookie(request, SESSION_COOKIE);
    if (rawToken) {
      const tokenHash = await sha256Hex(rawToken);
      await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(tokenHash).run();
    }
    return authJson({ ok: true }, 200, makeSessionCookie('', 0, isHttps));
  }

  if (pathname === '/api/auth/register' && request.method === 'POST') {
    const ip = request.headers.get('cf-connecting-ip') || 'anon';
    if (!checkAuthRateLimit(ip)) {
      return authJson({ ok: false, error: 'Too many requests. Please wait a minute.' }, 429);
    }
    const body = (await request.json().catch(() => null)) as {
      email?: string;
      username?: string;
      password?: string;
      seedData?: Partial<UserCloudData>;
    } | null;
    const email = (body?.email || '').trim().toLowerCase();
    const username = (body?.username || '').trim().slice(0, 32);
    const password = body?.password || '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return authJson({ ok: false, error: 'البريد الإلكتروني غير صحيح' }, 400);
    }
    if (await isEmailBanned(db, email)) {
      return authJson({ ok: false, error: 'هذا البريد الإلكتروني محظور من الموقع' }, 403);
    }
    if (username.length < 2) {
      return authJson({ ok: false, error: 'الاسم لازم يكون حرفين على الأقل' }, 400);
    }
    if (password.length < 6 || password.length > 128) {
      return authJson({ ok: false, error: 'كلمة المرور لازم تكون 6 أحرف على الأقل' }, 400);
    }

    const existing = await db.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first();
    if (existing) {
      return authJson({ ok: false, error: 'البريد الإلكتروني مسجل بالفعل' }, 409);
    }

    const userId = `u_${crypto.randomUUID()}`;
    const pwHash = await hashPassword(password);
    const now = Date.now();
    const favs = Array.isArray(body?.seedData?.favorites) ? body!.seedData!.favorites.slice(0, 200) : [];
    const notifyIds = Array.isArray(body?.seedData?.notifyIds) ? body!.seedData!.notifyIds.slice(0, 200) : [];
    const threads = Array.isArray(body?.seedData?.coachThreads) ? body!.seedData!.coachThreads.slice(0, 25) : [];
    const prefs = body?.seedData?.prefs && typeof body.seedData.prefs === 'object' ? body.seedData.prefs : {};

    await db.batch([
      db
        .prepare('INSERT INTO users (id, email, username, password_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
        .bind(userId, email, username, pwHash, now),
      db
        .prepare(
          'INSERT INTO user_data (user_id, favorites_json, notify_ids_json, coach_threads_json, prefs_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
        )
        .bind(userId, JSON.stringify(favs), JSON.stringify(notifyIds), JSON.stringify(threads), JSON.stringify(prefs), now),
    ]);

    const rawToken = toHex(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256Hex(rawToken);
    await db
      .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)')
      .bind(tokenHash, userId, now + SESSION_TTL_MS, now)
      .run();

    const user: AuthUser = { id: userId, email, username };
    return authJson(
      { ok: true, user, data: { favorites: favs, notifyIds, coachThreads: threads, prefs } },
      200,
      makeSessionCookie(rawToken, Math.floor(SESSION_TTL_MS / 1000), isHttps)
    );
  }

  if (pathname === '/api/auth/login' && request.method === 'POST') {
    const ip = request.headers.get('cf-connecting-ip') || 'anon';
    if (!checkAuthRateLimit(ip)) {
      return authJson({ ok: false, error: 'Too many login attempts. Please wait a minute.' }, 429);
    }
    const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
    const email = (body?.email || '').trim().toLowerCase();
    const password = body?.password || '';
    if (!email || !password) {
      return authJson({ ok: false, error: 'اكتب البريد الإلكتروني وكلمة المرور' }, 400);
    }
    if (await isEmailBanned(db, email)) {
      return authJson({ ok: false, error: 'هذا البريد الإلكتروني محظور من الموقع' }, 403);
    }

    const row = await db
      .prepare('SELECT id, email, username, password_hash FROM users WHERE email = ?1')
      .bind(email)
      .first<{ id: string; email: string; username: string; password_hash: string }>();
    if (!row || !(await verifyPassword(password, row.password_hash))) {
      return authJson({ ok: false, error: 'البريد الإلكتروني أو كلمة المرور غلط' }, 401);
    }

    const now = Date.now();
    const rawToken = toHex(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256Hex(rawToken);
    await db
      .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)')
      .bind(tokenHash, row.id, now + SESSION_TTL_MS, now)
      .run();

    const data = await loadUserData(db, row.id);
    const user: AuthUser = { id: row.id, email: row.email, username: row.username };
    return authJson(
      { ok: true, user, data },
      200,
      makeSessionCookie(rawToken, Math.floor(SESSION_TTL_MS / 1000), isHttps)
    );
  }

  if (pathname === '/api/user/sync' && request.method === 'POST') {
    const user = await getSessionUser(request, db);
    if (!user) return authJson({ ok: false, error: 'غير مسجل' }, 401);

    const body = (await request.json().catch(() => null)) as Partial<UserCloudData> | null;
    const existing = await loadUserData(db, user.id);
    const nextFavs = Array.isArray(body?.favorites) ? body!.favorites.slice(0, 200) : existing.favorites;
    const nextNotify = Array.isArray(body?.notifyIds) ? body!.notifyIds.slice(0, 200) : existing.notifyIds;
    const nextThreads = Array.isArray(body?.coachThreads) ? body!.coachThreads.slice(0, 25) : existing.coachThreads;
    const nextPrefs = body?.prefs && typeof body.prefs === 'object' ? body.prefs : existing.prefs;

    await db
      .prepare(
        `INSERT INTO user_data (user_id, favorites_json, notify_ids_json, coach_threads_json, prefs_json, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(user_id) DO UPDATE SET
           favorites_json = excluded.favorites_json,
           notify_ids_json = excluded.notify_ids_json,
           coach_threads_json = excluded.coach_threads_json,
           prefs_json = excluded.prefs_json,
           updated_at = excluded.updated_at`
      )
      .bind(
        user.id,
        JSON.stringify(nextFavs),
        JSON.stringify(nextNotify),
        JSON.stringify(nextThreads),
        JSON.stringify(nextPrefs),
        Date.now()
      )
      .run();

    return authJson({ ok: true });
  }

  return authJson({ ok: false, error: 'Not Found' }, 404);
}

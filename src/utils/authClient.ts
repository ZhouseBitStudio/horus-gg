import { cachedJsonFetch } from './cachedFetch';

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

export interface AuthResponse {
  ok: boolean;
  user?: AuthUser | null;
  isAdmin?: boolean;
  data?: UserCloudData;
  error?: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const data = (await res.json().catch(() => null)) as T | null;
  if (!data) {
    throw new Error('تعذر الاتصال بالسيرفر');
  }
  return data;
}

const AUTH_HINT_KEY = 'sobek_auth_hint';

function setAuthHint(signedIn: boolean): void {
  try {
    if (signedIn) {
      localStorage.setItem(AUTH_HINT_KEY, '1');
    } else {
      localStorage.removeItem(AUTH_HINT_KEY);
    }
    sessionStorage.removeItem('sobek_cf_v1:/api/auth/me');
  } catch {
    // ignore
  }
}

export async function fetchAuthMe(): Promise<AuthResponse> {
  // Skip calling /api/auth/me completely for anonymous visitors (99% of traffic)
  // unless they have signed in before or are returning from Google OAuth.
  let shouldCheck = false;
  let isOAuthReturn = false;
  try {
    const hasHint = localStorage.getItem(AUTH_HINT_KEY) === '1';
    const hasCookieHint =
      typeof document !== 'undefined' &&
      /(?:^|;\s*)(horus_session|sobek_session|session|auth_hint)=/i.test(document.cookie || '');
    isOAuthReturn =
      typeof window !== 'undefined' &&
      /(?:[?&])(auth|code|login|google|oauth|state|error)=/i.test(window.location.search || '');
    shouldCheck = hasHint || hasCookieHint || isOAuthReturn;
  } catch {
    shouldCheck = true;
  }
  if (!shouldCheck) {
    return { ok: true, user: null };
  }

  if (isOAuthReturn) {
    try {
      sessionStorage.removeItem('sobek_cf_v1:/api/auth/me');
    } catch {
      // ignore
    }
    try {
      const freshRes = await fetch('/api/auth/me', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const fresh = (await freshRes.json().catch(() => null)) as AuthResponse | null;
      if (fresh?.user) {
        setAuthHint(true);
      }
      return fresh || { ok: false, user: null };
    } catch {
      return { ok: false, user: null };
    }
  }

  const cached = await cachedJsonFetch<AuthResponse>('/api/auth/me', 5 * 60 * 1000, { timeoutMs: 4000 });
  if (cached?.user) {
    setAuthHint(true);
  } else if (cached && cached.ok && !cached.user) {
    setAuthHint(false);
  }
  return cached || { ok: false, user: null };
}

export async function loginAccount(email: string, password: string): Promise<AuthResponse> {
  setAuthHint(false);
  const res = await requestJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (res.ok && res.user) setAuthHint(true);
  return res;
}

export async function registerAccount(
  email: string,
  username: string,
  password: string,
  seedData?: Partial<UserCloudData>
): Promise<AuthResponse> {
  setAuthHint(false);
  const res = await requestJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password, seedData }),
  });
  if (res.ok && res.user) setAuthHint(true);
  return res;
}

export async function logoutAccount(): Promise<{ ok: boolean }> {
  setAuthHint(false);
  try {
    return await requestJson<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
      body: '{}',
    });
  } catch {
    return { ok: false };
  }
}

export async function syncUserCloudData(data: Partial<UserCloudData>): Promise<{ ok: boolean; error?: string }> {
  try {
    return await requestJson<{ ok: boolean; error?: string }>('/api/user/sync', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch {
    return { ok: false, error: 'تعذر مزامنة البيانات' };
  }
}

export async function fetchSiteOverrides(): Promise<{ ok: boolean; creators: unknown[]; champions: unknown[] }> {
  // Cache overrides for 10 minutes per tab to avoid repeated Worker + D1 reads.
  const data = await cachedJsonFetch<{ ok: boolean; creators: unknown[]; champions: unknown[] }>(
    '/api/site-overrides',
    10 * 60 * 1000,
    { timeoutMs: 4000 }
  );
  return data || { ok: false, creators: [], champions: [] };
}

export interface AdminOverviewData {
  ok: boolean;
  users: Array<{ id: string; email: string; username: string; created_at: number }>;
  banned: Array<{ email: string; reason: string; banned_at: number }>;
  creators: Array<Record<string, unknown>>;
  champions: Array<Record<string, unknown>>;
  error?: string;
}

export async function fetchAdminOverview(): Promise<AdminOverviewData> {
  return requestJson<AdminOverviewData>('/api/admin/overview', { method: 'GET' });
}

export async function adminBanEmail(email: string, reason = ''): Promise<{ ok: boolean; error?: string }> {
  return requestJson<{ ok: boolean; error?: string }>('/api/admin/ban', {
    method: 'POST',
    body: JSON.stringify({ email, reason }),
  });
}

export async function adminUnbanEmail(email: string): Promise<{ ok: boolean; error?: string }> {
  return requestJson<{ ok: boolean; error?: string }>('/api/admin/unban', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function adminSaveCreator(creator: Record<string, unknown>): Promise<{ ok: boolean; creator?: unknown; error?: string }> {
  return requestJson<{ ok: boolean; creator?: unknown; error?: string }>('/api/admin/creators', {
    method: 'POST',
    body: JSON.stringify({ creator }),
  });
}

export async function adminDeleteCreator(id: string): Promise<{ ok: boolean; error?: string }> {
  return requestJson<{ ok: boolean; error?: string }>(`/api/admin/creators?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function adminSaveChampion(game: 'wild-rift' | 'lol-pc', champion: Record<string, unknown>): Promise<{ ok: boolean; champion?: unknown; error?: string }> {
  return requestJson<{ ok: boolean; champion?: unknown; error?: string }>('/api/admin/champions', {
    method: 'POST',
    body: JSON.stringify({ game, champion }),
  });
}

export async function adminDeleteChampion(id: string): Promise<{ ok: boolean; error?: string }> {
  return requestJson<{ ok: boolean; error?: string }>(`/api/admin/champions?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

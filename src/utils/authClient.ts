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

export async function fetchAuthMe(): Promise<AuthResponse> {
  // Cache /api/auth/me for 5 minutes per tab so anonymous visitors reloading
  // pages don't hit the Worker on every navigation. Cleared on login/logout.
  const cached = await cachedJsonFetch<AuthResponse>('/api/auth/me', 5 * 60 * 1000, { timeoutMs: 4000 });
  return cached || { ok: false, user: null };
}

function clearAuthCache(): void {
  try {
    sessionStorage.removeItem('sobek_cf_v1:/api/auth/me');
  } catch {
    // ignore
  }
}

export async function loginAccount(email: string, password: string): Promise<AuthResponse> {
  clearAuthCache();
  return requestJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerAccount(
  email: string,
  username: string,
  password: string,
  seedData?: Partial<UserCloudData>
): Promise<AuthResponse> {
  clearAuthCache();
  return requestJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password, seedData }),
  });
}

export async function logoutAccount(): Promise<{ ok: boolean }> {
  clearAuthCache();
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

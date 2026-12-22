/**
 * Shared in-memory + sessionStorage JSON fetch cache with in-flight deduplication.
 * Also exposes loadSiteBootstrap(), which fetches /api/bootstrap ONCE (matches,
 * tournaments, championStats, twitchLive) with a crisp 90s TTL so live matches
 * and live streamers stay fresh while cutting 4 Worker API requests down to 1.
 */

interface CacheEntry<T> {
  ts: number;
  data: T;
}

export interface SiteBootstrapPayload {
  ok?: boolean;
  ts?: number;
  matches?: {
    ok?: boolean;
    live?: unknown[];
    upcoming?: unknown[];
    results?: unknown[];
  } | null;
  tournaments?: {
    events?: unknown[];
  } | null;
  championStats?: {
    ok?: boolean;
    stats?: Record<string, unknown>;
  } | null;
  twitchLive?: {
    configured?: boolean;
    liveMap?: Record<string, unknown>;
  } | null;
}

const memCache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

export async function cachedJsonFetch<T>(
  url: string,
  ttlMs: number,
  options?: { timeoutMs?: number }
): Promise<T | null> {
  const now = Date.now();

  // 1. Check fast in-memory cache
  const mem = memCache.get(url);
  if (mem && now - mem.ts < ttlMs) {
    return mem.data as T;
  }

  // 2. Check sessionStorage (survives full reloads within the same tab)
  try {
    const raw = sessionStorage.getItem(`sobek_cf_v1:${url}`);
    if (raw) {
      const parsed = JSON.parse(raw) as CacheEntry<T>;
      if (parsed && typeof parsed.ts === 'number' && now - parsed.ts < ttlMs) {
        memCache.set(url, parsed);
        return parsed.data;
      }
    }
  } catch {
    // ignore storage errors
  }

  // 3. Coalesce concurrent requests for the same URL
  const existing = inFlight.get(url);
  if (existing) {
    return existing as Promise<T | null>;
  }

  const task = (async (): Promise<T | null> => {
    try {
      const res = await fetch(url, {
        signal:
          options?.timeoutMs && typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
            ? AbortSignal.timeout(options.timeoutMs)
            : undefined,
      });
      if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
        return null;
      }
      const data = (await res.json()) as T;
      const entry: CacheEntry<T> = { ts: Date.now(), data };
      memCache.set(url, entry);
      try {
        sessionStorage.setItem(`sobek_cf_v1:${url}`, JSON.stringify(entry));
      } catch {
        // quota or private mode
      }
      return data;
    } catch {
      return null;
    } finally {
      inFlight.delete(url);
    }
  })();

  inFlight.set(url, task);
  return task;
}

/** Single organized Worker call returning matches + tournaments + stats + live streamers (90s TTL). */
export async function loadSiteBootstrap(): Promise<SiteBootstrapPayload | null> {
  return cachedJsonFetch<SiteBootstrapPayload>('/api/bootstrap', 90 * 1000, { timeoutMs: 6000 });
}

export async function fetchBootstrapSlice<T>(
  slice: 'matches' | 'tournaments' | 'championStats' | 'twitchLive',
  fallbackUrl: string,
  fallbackTtlMs: number,
  timeoutMs = 5000
): Promise<T | null> {
  const boot = await loadSiteBootstrap();
  if (boot && boot[slice] != null) {
    return boot[slice] as T;
  }
  return cachedJsonFetch<T>(fallbackUrl, fallbackTtlMs, { timeoutMs });
}

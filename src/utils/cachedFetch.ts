/**
 * Shared in-memory + sessionStorage JSON fetch cache with in-flight deduplication
 * and visibility-aware fetching (skips background network refreshes when the tab
 * is hidden and we already have a cached snapshot).
 *
 * loadSiteBootstrap() reads the static CDN snapshot on R2 first
 * (https://audio.sobekgg.com/live/bootstrap.json -> ZERO Worker invocations!)
 * and silently falls back to /api/bootstrap if unavailable.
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

const R2_BOOTSTRAP_URL = 'https://audio.sobekgg.com/live/bootstrap.json';
const memCache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

function readStored<T>(key: string): CacheEntry<T> | null {
  const mem = memCache.get(key);
  if (mem) return mem as CacheEntry<T>;
  try {
    const raw = sessionStorage.getItem(`sobek_cf_v1:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw) as CacheEntry<T>;
      if (parsed && typeof parsed.ts === 'number') {
        memCache.set(key, parsed);
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeStored<T>(key: string, data: T): void {
  const entry: CacheEntry<T> = { ts: Date.now(), data };
  memCache.set(key, entry);
  try {
    sessionStorage.setItem(`sobek_cf_v1:${key}`, JSON.stringify(entry));
  } catch {
    // quota or private mode
  }
}

export async function cachedJsonFetch<T>(
  url: string,
  ttlMs: number,
  options?: { timeoutMs?: number }
): Promise<T | null> {
  const now = Date.now();
  const cached = readStored<T>(url);

  // Return fresh cache immediately
  if (cached && now - cached.ts < ttlMs) {
    return cached.data;
  }

  // Visibility-aware: never burn requests refreshing in a hidden background tab
  if (cached && typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    return cached.data;
  }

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
      writeStored(url, data);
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

/**
 * Single organized bootstrap snapshot:
 * 1) Tries R2 CDN static JSON (0 Worker requests!)
 * 2) Falls back to /api/bootstrap (90s edge cache) if R2 snapshot is missing/unreachable
 */
export async function loadSiteBootstrap(): Promise<SiteBootstrapPayload | null> {
  const cacheKey = 'site_bootstrap_v1';
  const now = Date.now();
  const cached = readStored<SiteBootstrapPayload>(cacheKey);
  if (cached && now - cached.ts < 30 * 1000) {
    return cached.data;
  }
  if (cached && typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    return cached.data;
  }
  const existing = inFlight.get(cacheKey);
  if (existing) {
    return existing as Promise<SiteBootstrapPayload | null>;
  }

  const task = (async (): Promise<SiteBootstrapPayload | null> => {
    // Try R2 CDN first (0 Worker invocations!)
    // Minute bucket prevents Cloudflare's zone Browser Cache TTL (max-age=14400)
    // from serving stale bootstrap data for hours in the same browser.
    const r2Url = `${R2_BOOTSTRAP_URL}?m=${Math.floor(Date.now() / 60000)}`;
    const fromR2 = await cachedJsonFetch<SiteBootstrapPayload>(r2Url, 30 * 1000, {
      timeoutMs: 3500,
    });
    if (fromR2 && fromR2.ok) {
      writeStored(cacheKey, fromR2);
      return fromR2;
    }
    // Silent fallback to Worker endpoint
    const fromApi = await cachedJsonFetch<SiteBootstrapPayload>('/api/bootstrap', 30 * 1000, {
      timeoutMs: 6000,
    });
    if (fromApi && fromApi.ok) {
      writeStored(cacheKey, fromApi);
      return fromApi;
    }
    return cached?.data ?? null;
  })().finally(() => {
    inFlight.delete(cacheKey);
  });

  inFlight.set(cacheKey, task);
  return task;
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

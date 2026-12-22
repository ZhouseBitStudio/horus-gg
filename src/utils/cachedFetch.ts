/**
 * Shared in-memory + sessionStorage JSON fetch cache with in-flight deduplication.
 * Prevents multiple components (e.g. HomeOverview, CoachModal, PlayerView) and
 * repeat navigations in the same session from hitting Cloudflare Worker APIs
 * over and over again.
 */

interface CacheEntry<T> {
  ts: number;
  data: T;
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

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  tags: string[];
}

const MAX_CACHE_ENTRIES = 500;
export const CACHE_TTL = {
  AUTH: 60_000,
  SHORT: 120_000,
  LONG: 300_000,
} as const;
const cacheStore = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();
const tagEpochs = new Map<string, number>();

function getTagEpoch(tag: string): number {
  return tagEpochs.get(tag) ?? 0;
}

function captureEpochs(tags: string[]): number[] {
  return tags.map((tag) => getTagEpoch(tag));
}

function hasEpochChanged(tags: string[], snapshot: number[]): boolean {
  for (let i = 0; i < tags.length; i++) {
    if (getTagEpoch(tags[i]) !== snapshot[i]) {
      return true;
    }
  }
  return false;
}

function pruneOverflow(): void {
  while (cacheStore.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cacheStore.keys().next().value;
    if (oldestKey === undefined) break;
    cacheStore.delete(oldestKey);
  }
}

/**
 * Retrieves cached query result or executes loader with in-flight deduplication
 * and epoch-safe tag invalidation.
 */
export async function cachedQuery<T>(
  key: string,
  tags: string[],
  ttlMs: number,
  loader: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const hit = cacheStore.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  if (hit) {
    cacheStore.delete(key);
  }

  const inflight = inflightRequests.get(key);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const startEpochs = captureEpochs(tags);

  const loadPromise = (async () => {
    try {
      const value = await loader();
      if (!hasEpochChanged(tags, startEpochs)) {
        pruneOverflow();
        cacheStore.set(key, {
          value,
          expiresAt: Date.now() + ttlMs,
          tags,
        });
      }
      return value;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, loadPromise);
  return loadPromise;
}

/**
 * Immediately invalidates all cached entries matching any of the supplied tags
 * and bumps tag epochs so concurrent in-flight reads never write stale values.
 */
export function invalidateCacheTags(...tags: string[]): void {
  if (tags.length === 0) return;

  const tagSet = new Set(tags);
  for (const tag of tagSet) {
    tagEpochs.set(tag, getTagEpoch(tag) + 1);
  }

  for (const [key, entry] of cacheStore.entries()) {
    if (entry.tags.some((t) => tagSet.has(t))) {
      cacheStore.delete(key);
    }
  }
}

export function clearAllCaches(): void {
  for (const tag of tagEpochs.keys()) {
    tagEpochs.set(tag, getTagEpoch(tag) + 1);
  }
  cacheStore.clear();
}

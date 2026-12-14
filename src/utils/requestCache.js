/**
 * Small in-memory cache for API requests, to avoid unnecessary calls:
 * - the same request made twice at once shares one network call,
 * - a repeated request within `maxAgeMs` reuses the earlier answer,
 * - failed requests are never kept, so "try again" really tries again.
 * The cache is emptied when the page is reloaded.
 *
 * @param {number} maxAgeMs how long an answer stays fresh
 * @param {() => number} now current time (replaced in unit tests)
 */
export function createRequestCache(maxAgeMs = Infinity, now = Date.now) {
  const entries = new Map(); // key -> { promise, savedAt }

  return function cachedRequest(key, load) {
    const entry = entries.get(key);
    if (entry && now() - entry.savedAt < maxAgeMs) return entry.promise;

    const promise = load();
    entries.set(key, { promise, savedAt: now() });
    promise.catch(() => {
      // Only remove our own entry (a newer request may have replaced it).
      if (entries.get(key)?.promise === promise) entries.delete(key);
    });
    return promise;
  };
}

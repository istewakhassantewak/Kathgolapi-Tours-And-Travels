const DEFAULT_TTL_MS = 45_000;
const MAX_CACHE_ENTRIES = 250;

const store = new Map();

function pruneExpired(now) {
  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }
}

export function clearPublicCache() {
  store.clear();
}

export function getPublicCacheStats() {
  pruneExpired(Date.now());
  return { size: store.size, maxEntries: MAX_CACHE_ENTRIES };
}

export function publicCacheMiddleware(ttlMs = DEFAULT_TTL_MS) {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();
    const key = req.originalUrl || req.url;
    const now = Date.now();
    const cached = store.get(key);

    if (cached && cached.expiresAt > now) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader(
        'Cache-Control',
        cached.cacheControl || 'public, max-age=30, stale-while-revalidate=60'
      );
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(200).send(cached.body);
      return;
    }

    if (cached) {
      store.delete(key);
    }

    const originalJson = res.json.bind(res);
    res.json = (payload) => {
      if (res.statusCode === 200) {
        try {
          const serialized = JSON.stringify(payload);
          const existingCacheControl = res.getHeader('Cache-Control');
          const cacheControl =
            typeof existingCacheControl === 'string' && existingCacheControl.trim()
              ? existingCacheControl
              : 'public, max-age=30, stale-while-revalidate=60';
          if (store.size >= MAX_CACHE_ENTRIES) {
            pruneExpired(Date.now());
            if (store.size >= MAX_CACHE_ENTRIES) {
              const oldestKey = store.keys().next().value;
              if (oldestKey !== undefined) store.delete(oldestKey);
            }
          }
          store.set(key, {
            body: serialized,
            cacheControl,
            expiresAt: Date.now() + ttlMs,
          });
          res.setHeader('X-Cache', 'MISS');
          res.setHeader('Cache-Control', cacheControl);
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          return res.send(serialized);
        } catch {
          // Fall back to Express default serializer if stringify fails
        }
      }
      return originalJson(payload);
    };

    next();
  };
}

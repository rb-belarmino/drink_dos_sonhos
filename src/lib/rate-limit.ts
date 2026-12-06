interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  now?: () => number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const hits = new Map<string, number[]>();
  const getNow = options.now ?? (() => Date.now());

  function pruneExpired(windowStart: number) {
    for (const [k, list] of hits.entries()) {
      const valid = list.filter((ts) => ts > windowStart);
      if (valid.length === 0) {
        hits.delete(k);
      } else if (valid.length !== list.length) {
        hits.set(k, valid);
      }
    }
  }

  return {
    check(key: string): { allowed: boolean; remaining: number } {
      const current = getNow();
      const windowStart = current - options.windowMs;
      if (hits.size > 500) {
        pruneExpired(windowStart);
      }

      const timestamps = (hits.get(key) ?? []).filter((ts) => ts > windowStart);

      if (timestamps.length >= options.maxRequests) {
        hits.set(key, timestamps);
        return { allowed: false, remaining: 0 };
      }

      timestamps.push(current);
      hits.set(key, timestamps);
      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - timestamps.length),
      };
    },
  };
}

export const leadRateLimiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 10 * 60 * 1000,
});

export const loginRateLimiter = createRateLimiter({
  maxRequests: 10,
  windowMs: 15 * 60 * 1000,
});

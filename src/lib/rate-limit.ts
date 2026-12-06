interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  now?: () => number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const hits = new Map<string, number[]>();
  const getNow = options.now ?? (() => Date.now());

  return {
    check(key: string): { allowed: boolean; remaining: number } {
      const current = getNow();
      const windowStart = current - options.windowMs;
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

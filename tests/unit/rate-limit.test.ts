import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows requests up to limit and blocks subsequent ones until window expires", () => {
    let now = 1000;
    const limiter = createRateLimiter({
      maxRequests: 3,
      windowMs: 10_000,
      now: () => now,
    });

    expect(limiter.check("192.168.0.1").allowed).toBe(true);
    expect(limiter.check("192.168.0.1").allowed).toBe(true);
    expect(limiter.check("192.168.0.1").allowed).toBe(true);
    expect(limiter.check("192.168.0.1").allowed).toBe(false);

    // Different IP is unaffected
    expect(limiter.check("192.168.0.2").allowed).toBe(true);

    // Advance past window
    now += 10_001;
    expect(limiter.check("192.168.0.1").allowed).toBe(true);
  });
});

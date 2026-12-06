import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/auth";

describe("admin session tokens", () => {
  it("creates and verifies a valid session token", () => {
    const token = createSessionToken();
    expect(verifySessionToken(token)).toBe(true);
  });

  it("rejects tampered or empty session tokens", () => {
    const token = createSessionToken();
    const tampered = `${token.slice(0, -2)}xx`;
    expect(verifySessionToken(tampered)).toBe(false);
    expect(verifySessionToken(undefined)).toBe(false);
    expect(verifySessionToken("invalid")).toBe(false);
  });
});

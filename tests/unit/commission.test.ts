import { describe, expect, it } from "vitest";
import {
  calculateCommissionForStatus,
  formatBrlFromCents,
  parseReaisToCents,
} from "@/lib/commission";

describe("commission calculation & BRL formatting", () => {
  it("calculates exact 5% for Apenas Drinks (R$ 849,00 -> R$ 42,45)", () => {
    expect(calculateCommissionForStatus("FECHADO", 84900)).toBe(4245);
  });

  it("calculates exact 5% for custom deal with team (R$ 1.200,00 -> R$ 60,00)", () => {
    expect(calculateCommissionForStatus("FECHADO", 120000)).toBe(6000);
  });

  it("returns 0 when status is reverted from FECHADO to CANCELADO or NOVO", () => {
    expect(calculateCommissionForStatus("CANCELADO", 84900)).toBe(0);
    expect(calculateCommissionForStatus("NOVO", 84900)).toBe(0);
    expect(calculateCommissionForStatus("EM_NEGOCIACAO", 84900)).toBe(0);
  });

  it("formats cents in Brazilian Real (BRL)", () => {
    expect(formatBrlFromCents(84900).replace(/\u00a0/g, " ")).toBe("R$ 849,00");
    expect(formatBrlFromCents(4245).replace(/\u00a0/g, " ")).toBe("R$ 42,45");
  });

  it("parses Brazilian and dot-decimal currency inputs accurately", () => {
    expect(parseReaisToCents("849,00")).toBe(84900);
    expect(parseReaisToCents("849.00")).toBe(84900);
    expect(parseReaisToCents("1.200,50")).toBe(120050);
    expect(parseReaisToCents("1200.5")).toBe(120050);
    expect(parseReaisToCents("1.200")).toBe(120000);
    expect(parseReaisToCents("R$ 849,00")).toBe(84900);
    expect(parseReaisToCents("")).toBeNull();
    expect(parseReaisToCents("abc")).toBeNull();
  });
});

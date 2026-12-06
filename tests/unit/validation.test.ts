import { describe, expect, it } from "vitest";
import { createLeadSchema, normalizePhoneDigits } from "@/lib/validation";

function getFutureDateIso(daysAhead = 10): string {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

function getPastDateIso(daysAgo = 2): string {
  const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

describe("createLeadSchema & phone normalization", () => {
  it("normalizes formatted phone numbers to digits only", () => {
    expect(normalizePhoneDigits("(21) 99470-1146")).toBe("21994701146");
    expect(normalizePhoneDigits("+55 21 98235-5349")).toBe("5521982355349");
  });

  it("accepts a valid lead payload with future event date", () => {
    const result = createLeadSchema.safeParse({
      name: "Mariana Silva",
      whatsapp: "(21) 99999-8888",
      eventType: "Aniversário",
      eventDate: getFutureDateIso(15),
      location: "Barra da Tijuca, RJ",
      guestCount: 50,
      packageType: "APENAS_DRINKS",
      notes: "Festa na piscina",
      companyWebsite: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.whatsapp).toBe("21999998888");
      expect(result.data.guestCount).toBe(50);
    }
  });

  it("rejects eventDate in the past", () => {
    const result = createLeadSchema.safeParse({
      name: "Carlos Souza",
      whatsapp: "(21) 98888-7777",
      eventType: "Casamento",
      eventDate: getPastDateIso(1),
      location: "Tijuca, RJ",
      guestCount: 80,
      packageType: "DRINKS_E_EQUIPE",
      companyWebsite: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects submissions when honeypot companyWebsite is filled", () => {
    const result = createLeadSchema.safeParse({
      name: "Bot User",
      whatsapp: "(21) 98888-7777",
      eventType: "Aniversário",
      eventDate: getFutureDateIso(5),
      location: "Centro, RJ",
      guestCount: 30,
      packageType: "APENAS_DRINKS",
      companyWebsite: "https://spam.example.com",
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid whatsapp length and guestCount < 1", () => {
    const result = createLeadSchema.safeParse({
      name: "Ana",
      whatsapp: "1234",
      eventType: "Pool Party",
      eventDate: getFutureDateIso(5),
      location: "Niterói",
      guestCount: 0,
      packageType: "APENAS_DRINKS",
      companyWebsite: "",
    });

    expect(result.success).toBe(false);
  });

  it("strips Brazilian country code 55 so duplicate detection matches", () => {
    const result = createLeadSchema.safeParse({
      name: "Mariana Silva",
      whatsapp: "+55 (21) 99999-8888",
      eventType: "Aniversário",
      eventDate: getFutureDateIso(15),
      location: "Barra da Tijuca, RJ",
      guestCount: 50,
      packageType: "APENAS_DRINKS",
      companyWebsite: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.whatsapp).toBe("21999998888");
    }
  });
});

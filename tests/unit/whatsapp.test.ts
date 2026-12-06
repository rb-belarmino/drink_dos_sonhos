import { describe, expect, it } from "vitest";
import { buildWhatsAppUrls } from "@/lib/whatsapp";

describe("buildWhatsAppUrls", () => {
  it("builds primary (21) 99470-1146 and secondary (21) 98235-5349 URLs cleanly", () => {
    const { primaryWhatsappUrl, secondaryWhatsappUrl } = buildWhatsAppUrls({
      name: "Mariana Silva",
      eventType: "Aniversário",
      eventDate: "2026-12-20",
      location: "Barra da Tijuca, RJ",
      guestCount: 50,
      packageType: "APENAS_DRINKS",
      notes: "Festa na piscina",
    });

    expect(primaryWhatsappUrl.startsWith("https://wa.me/5521994701146?text=")).toBe(true);
    expect(secondaryWhatsappUrl.startsWith("https://wa.me/5521982355349?text=")).toBe(true);

    const decoded = decodeURIComponent(primaryWhatsappUrl.split("?text=")[1]);
    expect(decoded).toContain("Mariana Silva");
    expect(decoded).toContain("Aniversário");
    expect(decoded).toContain("20/12/2026");
    expect(decoded).toContain("Barra da Tijuca, RJ");
    expect(decoded).toContain("50");
    expect(decoded).toContain("Apenas Drinks (R$ 849,00)");

    // Must NOT contain protocol codes or commission mentions
    expect(decoded.toLowerCase()).not.toContain("comissão");
    expect(decoded.toLowerCase()).not.toContain("comissao");
    expect(decoded).not.toContain("5%");
    expect(decoded.toLowerCase()).not.toContain("protocolo");
    expect(decoded).not.toContain("DDS-");
  });
});

import type { Lead } from "@prisma/client";

export async function notifyPartner(lead: Lead): Promise<void> {
  const webhookUrl = process.env.PARTNER_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        event: "new_lead",
        lead: {
          id: lead.id,
          name: lead.name,
          whatsapp: lead.whatsapp,
          eventType: lead.eventType,
          eventDate: lead.eventDate,
          location: lead.location,
          guestCount: lead.guestCount,
          packageType: lead.packageType,
          estimatedValueCents: lead.estimatedValueCents,
          createdAt: lead.createdAt,
        },
      }),
    });
  } catch (error) {
    console.error("[notifyPartner] Falha não-bloqueante ao enviar webhook:", error);
  } finally {
    clearTimeout(timeout);
  }
}

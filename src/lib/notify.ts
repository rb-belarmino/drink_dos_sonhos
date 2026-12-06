export interface NotifyLeadPayload {
  id: string;
  name: string;
  whatsapp: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  packageType: string;
  estimatedValueCents: number | null;
  createdAt: Date | string;
}

export async function notifyPartner(lead: NotifyLeadPayload): Promise<void> {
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
        lead,
      }),
    });
  } catch (error) {
    console.error("[notifyPartner] Falha não-bloqueante ao enviar webhook:", error);
  } finally {
    clearTimeout(timeout);
  }
}

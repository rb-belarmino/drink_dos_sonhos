import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { createLeadSchema } from "@/lib/validation";
import { buildWhatsAppUrls, PRIMARY_WHATSAPP } from "@/lib/whatsapp";
import { leadRateLimiter } from "@/lib/rate-limit";
import { notifyPartner } from "@/lib/notify";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = leadRateLimiter.check(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createLeadSchema.safeParse(body);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return NextResponse.json(
        {
          ok: false,
          error: "Verifique os campos destacados antes de continuar.",
          fieldErrors: flattened.fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const estimatedValueCents =
      data.packageType === "APENAS_DRINKS" ? 84900 : null;

    const lead = await db.orm.Lead.create({
      id: crypto.randomUUID(),
      name: data.name,
      whatsapp: data.whatsapp,
      eventType: data.eventType,
      eventDate: data.eventDate,
      location: data.location,
      guestCount: data.guestCount,
      packageType: data.packageType,
      notes: data.notes ?? null,
      targetPhone: PRIMARY_WHATSAPP,
      source: "site",
      status: "NOVO",
      estimatedValueCents,
      closedValueCents: null,
      commissionRate: 0.05,
      commissionCents: 0,
      commissionStatus: "PENDENTE",
      internalNotes: null,
    });

    // Notificação opcional assíncrona — nunca bloqueia o cliente em caso de falha
    void notifyPartner({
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
    });

    const { primaryWhatsappUrl, secondaryWhatsappUrl } = buildWhatsAppUrls({
      name: lead.name,
      eventType: lead.eventType,
      eventDate: lead.eventDate,
      location: lead.location,
      guestCount: lead.guestCount,
      packageType: data.packageType,
      notes: lead.notes ?? undefined,
    });

    return NextResponse.json(
      {
        ok: true,
        primaryWhatsappUrl,
        secondaryWhatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/leads] Erro ao registrar lead:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Não foi possível registrar seu pedido. Tente novamente.",
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/prisma/db";
import { markPossibleDuplicates } from "@/lib/duplicates";

const VALID_STATUSES = new Set<string>([
  "NOVO",
  "EM_NEGOCIACAO",
  "FECHADO",
  "CANCELADO",
]);

export async function GET(request: NextRequest) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const search = searchParams.get("search")?.trim().toLowerCase();
  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  const allLeads = await db.orm.Lead.orderBy((l) => l.createdAt.desc()).all();

  // Calcula possíveis duplicados considerando toda a base (whatsapp + eventDate)
  const pairCounts = new Map<string, number>();
  let inNegotiationCount = 0;
  let closedCount = 0;
  let totalClosedCents = 0;
  let totalCommissionPendingCents = 0;
  let totalCommissionPaidCents = 0;

  for (const item of allLeads) {
    const key = `${item.whatsapp}::${item.eventDate}`;
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);

    if (item.status === "EM_NEGOCIACAO") inNegotiationCount += 1;
    if (item.status === "FECHADO") {
      closedCount += 1;
      totalClosedCents += item.closedValueCents ?? 0;
      if (item.commissionStatus === "PAGO") {
        totalCommissionPaidCents += item.commissionCents;
      } else {
        totalCommissionPendingCents += item.commissionCents;
      }
    }
  }

  const filtered = allLeads.filter((lead) => {
    if (statusParam && statusParam !== "ALL" && VALID_STATUSES.has(statusParam)) {
      if (lead.status !== statusParam) return false;
    }
    if (search) {
      const hay = `${lead.name} ${lead.whatsapp} ${lead.location}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (from) {
      if (lead.createdAt < new Date(`${from}T00:00:00.000Z`)) return false;
    }
    if (to) {
      if (lead.createdAt > new Date(`${to}T23:59:59.999Z`)) return false;
    }
    return true;
  });

  const leads = markPossibleDuplicates(filtered).map((lead) => ({
    ...lead,
    isPossibleDuplicate:
      (pairCounts.get(`${lead.whatsapp}::${lead.eventDate}`) ?? 0) > 1,
  }));

  return NextResponse.json({
    summary: {
      totalLeads: allLeads.length,
      inNegotiationCount,
      closedCount,
      totalClosedCents,
      totalCommissionPendingCents,
      totalCommissionPaidCents,
    },
    leads,
  });
}

import { NextRequest, NextResponse } from "next/server";
import type { LeadStatus, Prisma } from "@prisma/client";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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
  const search = searchParams.get("search")?.trim();
  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  const where: Prisma.LeadWhereInput = {};

  if (statusParam && statusParam !== "ALL" && VALID_STATUSES.has(statusParam)) {
    where.status = statusParam as LeadStatus;
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { whatsapp: { contains: search } },
      { location: { contains: search } },
    ];
  }

  if (from || to) {
    where.createdAt = {};
    if (from) {
      where.createdAt.gte = new Date(`${from}T00:00:00.000Z`);
    }
    if (to) {
      where.createdAt.lte = new Date(`${to}T23:59:59.999Z`);
    }
  }

  const [filteredLeads, allLeadsForSummary] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }),
    prisma.lead.findMany({
      select: {
        whatsapp: true,
        eventDate: true,
        status: true,
        closedValueCents: true,
        commissionCents: true,
        commissionStatus: true,
      },
    }),
  ]);

  // Calcula possíveis duplicados considerando toda a base (whatsapp + eventDate)
  const pairCounts = new Map<string, number>();
  for (const item of allLeadsForSummary) {
    const key = `${item.whatsapp}::${item.eventDate}`;
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
  }

  const leads = markPossibleDuplicates(filteredLeads).map((lead) => ({
    ...lead,
    isPossibleDuplicate:
      (pairCounts.get(`${lead.whatsapp}::${lead.eventDate}`) ?? 0) > 1,
  }));

  let inNegotiationCount = 0;
  let closedCount = 0;
  let totalClosedCents = 0;
  let totalCommissionPendingCents = 0;
  let totalCommissionPaidCents = 0;

  for (const item of allLeadsForSummary) {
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

  return NextResponse.json({
    summary: {
      totalLeads: allLeadsForSummary.length,
      inNegotiationCount,
      closedCount,
      totalClosedCents,
      totalCommissionPendingCents,
      totalCommissionPaidCents,
    },
    leads,
  });
}

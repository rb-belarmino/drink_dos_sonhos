import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/prisma/db";
import {
  computeLeadsSummary,
  extractLeadFilters,
  filterLeads,
} from "@/lib/lead-filters";

export async function GET(request: NextRequest) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filters = extractLeadFilters(searchParams);

  const allLeads = await db.orm.Lead.orderBy((l) => l.createdAt.desc()).all();

  // Calcula possíveis duplicados considerando toda a base (whatsapp + eventDate)
  const pairCounts = new Map<string, number>();
  for (const item of allLeads) {
    const key = `${item.whatsapp}::${item.eventDate}`;
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
  }

  const filtered = filterLeads(allLeads, filters);
  const leads = filtered.map((lead) => ({
    ...lead,
    isPossibleDuplicate:
      (pairCounts.get(`${lead.whatsapp}::${lead.eventDate}`) ?? 0) > 1,
  }));

  return NextResponse.json({
    summary: computeLeadsSummary(allLeads),
    filteredSummary: computeLeadsSummary(filtered),
    leads,
  });
}

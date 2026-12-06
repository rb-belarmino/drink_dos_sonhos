import { parseBrazilDayEnd, parseBrazilDayStart } from "./dates";

export const VALID_LEAD_STATUSES = new Set<string>([
  "NOVO",
  "EM_NEGOCIACAO",
  "FECHADO",
  "CANCELADO",
]);

export interface LeadFilterable {
  name: string;
  whatsapp: string;
  location: string;
  status: string;
  closedValueCents: number | null;
  commissionCents: number;
  commissionStatus: string;
  createdAt: Date;
}

export interface LeadFilterParams {
  status?: string | null;
  search?: string | null;
  from?: string | null;
  to?: string | null;
}

export interface LeadsSummary {
  totalLeads: number;
  inNegotiationCount: number;
  closedCount: number;
  totalClosedCents: number;
  totalCommissionPendingCents: number;
  totalCommissionPaidCents: number;
}

export function extractLeadFilters(searchParams: URLSearchParams): LeadFilterParams {
  return {
    status: searchParams.get("status"),
    search: searchParams.get("search")?.trim().toLowerCase() || null,
    from: searchParams.get("from")?.trim() || null,
    to: searchParams.get("to")?.trim() || null,
  };
}

export function filterLeads<T extends LeadFilterable>(
  leads: T[],
  filters: LeadFilterParams
): T[] {
  const fromDate = filters.from ? parseBrazilDayStart(filters.from) : null;
  const toDate = filters.to ? parseBrazilDayEnd(filters.to) : null;

  return leads.filter((lead) => {
    if (
      filters.status &&
      filters.status !== "ALL" &&
      VALID_LEAD_STATUSES.has(filters.status)
    ) {
      if (lead.status !== filters.status) return false;
    }

    if (filters.search) {
      const hay = `${lead.name} ${lead.whatsapp} ${lead.location}`.toLowerCase();
      if (!hay.includes(filters.search)) return false;
    }

    if (fromDate && lead.createdAt < fromDate) return false;
    if (toDate && lead.createdAt > toDate) return false;

    return true;
  });
}

export function computeLeadsSummary<T extends LeadFilterable>(
  leads: T[]
): LeadsSummary {
  let inNegotiationCount = 0;
  let closedCount = 0;
  let totalClosedCents = 0;
  let totalCommissionPendingCents = 0;
  let totalCommissionPaidCents = 0;

  for (const item of leads) {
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

  return {
    totalLeads: leads.length,
    inNegotiationCount,
    closedCount,
    totalClosedCents,
    totalCommissionPendingCents,
    totalCommissionPaidCents,
  };
}

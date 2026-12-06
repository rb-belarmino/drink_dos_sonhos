import { parseBrazilDayEnd, parseBrazilDayStart } from "./dates";

export const VALID_LEAD_STATUSES = new Set<string>([
  "NOVO",
  "EM_NEGOCIACAO",
  "FECHADO",
  "CANCELADO",
]);

export const VALID_COMMISSION_STATUSES = new Set<string>(["PENDENTE", "PAGO"]);

export type LeadSortOption = "created_desc" | "event_asc";

export interface LeadFilterable {
  name: string;
  whatsapp: string;
  location: string;
  eventDate: string;
  status: string;
  closedValueCents: number | null;
  commissionCents: number;
  commissionStatus: string;
  createdAt: Date;
}

export interface LeadFilterParams {
  status?: string | null;
  commissionStatus?: string | null;
  search?: string | null;
  from?: string | null;
  to?: string | null;
  sort?: LeadSortOption;
  page?: number;
  pageSize?: number;
}

export interface LeadsSummary {
  totalLeads: number;
  inNegotiationCount: number;
  closedCount: number;
  totalClosedCents: number;
  totalCommissionPendingCents: number;
  totalCommissionPaidCents: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export function extractLeadFilters(searchParams: URLSearchParams): LeadFilterParams {
  const rawSort = searchParams.get("sort");
  const sort: LeadSortOption =
    rawSort === "event_asc" ? "event_asc" : "created_desc";

  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const rawPageSize = Number(searchParams.get("pageSize") ?? "20");
  const pageSize =
    Number.isInteger(rawPageSize) && rawPageSize >= 1 && rawPageSize <= 100
      ? rawPageSize
      : 20;

  return {
    status: searchParams.get("status"),
    commissionStatus: searchParams.get("commissionStatus"),
    search: searchParams.get("search")?.trim().toLowerCase() || null,
    from: searchParams.get("from")?.trim() || null,
    to: searchParams.get("to")?.trim() || null,
    sort,
    page,
    pageSize,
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

    if (
      filters.commissionStatus &&
      filters.commissionStatus !== "ALL" &&
      VALID_COMMISSION_STATUSES.has(filters.commissionStatus)
    ) {
      if (lead.commissionStatus !== filters.commissionStatus) return false;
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

export function sortLeads<T extends LeadFilterable>(
  leads: T[],
  sort: LeadSortOption = "created_desc"
): T[] {
  const copy = [...leads];
  if (sort === "event_asc") {
    copy.sort((a, b) => {
      const dateCmp = a.eventDate.localeCompare(b.eventDate);
      if (dateCmp !== 0) return dateCmp;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
    return copy;
  }

  copy.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return copy;
}

export function paginateLeads<T>(
  leads: T[],
  page = 1,
  pageSize = 20
): { items: T[]; pagination: PaginationMeta } {
  const safePageSize = Math.max(1, Math.min(100, Math.floor(pageSize)));
  const totalItems = leads.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page)));
  const start = (safePage - 1) * safePageSize;

  return {
    items: leads.slice(start, start + safePageSize),
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      totalItems,
      totalPages,
    },
  };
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

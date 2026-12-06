import { describe, expect, it } from "vitest";
import {
  computeLeadsSummary,
  filterLeads,
  paginateLeads,
  sortLeads,
} from "@/lib/lead-filters";
import { formatDateBr, formatDateBrazilIso } from "@/lib/dates";

describe("lead-filters & Brazil timezone handling", () => {
  it("filters leads created at 22:30 BRT under the BRT calendar date", () => {
    // 2026-12-06 22:30 BRT === 2026-12-07 01:30:00Z
    const lateNightBrt = new Date("2026-12-07T01:30:00.000Z");
    expect(formatDateBrazilIso(lateNightBrt)).toBe("2026-12-06");
    expect(formatDateBr(lateNightBrt)).toBe("06/12/2026");

    const leads = [
      {
        name: "Mariana",
        whatsapp: "21999998888",
        location: "Barra",
        eventDate: "2026-12-20",
        status: "FECHADO",
        closedValueCents: 84900,
        commissionCents: 4245,
        commissionStatus: "PENDENTE",
        createdAt: lateNightBrt,
      },
    ];

    expect(
      filterLeads(leads, { from: "2026-12-06", to: "2026-12-06" })
    ).toHaveLength(1);
    expect(
      filterLeads(leads, { from: "2026-12-07", to: "2026-12-07" })
    ).toHaveLength(0);
  });

  it("computes summary totals accurately", () => {
    const summary = computeLeadsSummary([
      {
        name: "A",
        whatsapp: "21999990001",
        location: "RJ",
        eventDate: "2026-12-20",
        status: "FECHADO",
        closedValueCents: 100000,
        commissionCents: 5000,
        commissionStatus: "PAGO",
        createdAt: new Date(),
      },
      {
        name: "B",
        whatsapp: "21999990002",
        location: "RJ",
        eventDate: "2026-12-21",
        status: "FECHADO",
        closedValueCents: 84900,
        commissionCents: 4245,
        commissionStatus: "PENDENTE",
        createdAt: new Date(),
      },
      {
        name: "C",
        whatsapp: "21999990003",
        location: "RJ",
        eventDate: "2026-12-22",
        status: "EM_NEGOCIACAO",
        closedValueCents: null,
        commissionCents: 0,
        commissionStatus: "PENDENTE",
        createdAt: new Date(),
      },
    ]);

    expect(summary).toEqual({
      totalLeads: 3,
      inNegotiationCount: 1,
      closedCount: 2,
      totalClosedCents: 184900,
      totalCommissionPendingCents: 4245,
      totalCommissionPaidCents: 5000,
    });
  });

  it("filters by commissionStatus, sorts by eventDate, and paginates by 20", () => {
    const items = Array.from({ length: 25 }, (_, i) => ({
      name: `Lead ${i + 1}`,
      whatsapp: "21999990000",
      location: "RJ",
      eventDate: `2026-12-${String(28 - i).padStart(2, "0")}`,
      status: "FECHADO",
      closedValueCents: 84900,
      commissionCents: 4245,
      commissionStatus: i % 2 === 0 ? "PAGO" : "PENDENTE",
      createdAt: new Date(2026, 11, 1, 10, i),
    }));

    const paidOnly = filterLeads(items, { commissionStatus: "PAGO" });
    expect(paidOnly).toHaveLength(13);

    const sortedByEvent = sortLeads(items, "event_asc");
    expect(sortedByEvent[0]?.eventDate).toBe("2026-12-04");

    const page1 = paginateLeads(items, 1, 20);
    const page2 = paginateLeads(items, 2, 20);
    expect(page1.items).toHaveLength(20);
    expect(page2.items).toHaveLength(5);
    expect(page1.pagination).toEqual({
      page: 1,
      pageSize: 20,
      totalItems: 25,
      totalPages: 2,
    });
  });
});

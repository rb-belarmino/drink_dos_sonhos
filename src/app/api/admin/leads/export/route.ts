import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/prisma/db";
import { extractLeadFilters, filterLeads, sortLeads } from "@/lib/lead-filters";
import { formatDateBrazilIso } from "@/lib/dates";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatCentsDecimal(cents: number | null | undefined): string {
  if (typeof cents !== "number") return "0,00";
  return (cents / 100).toFixed(2).replace(".", ",");
}

export async function GET(request: NextRequest) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filters = extractLeadFilters(searchParams);

  const allLeads = await db.orm.public.Lead.orderBy((l) => l.createdAt.desc()).all();
  const leads = sortLeads(filterLeads(allLeads, filters), filters.sort);

  const header = [
    "Data Registro",
    "Nome",
    "WhatsApp",
    "Tipo Evento",
    "Data Evento",
    "Local",
    "Convidados",
    "Pacote",
    "Observações Cliente",
    "Status",
    "Valor Fechado (R$)",
    "Comissão 5% (R$)",
    "Status Comissão",
    "Notas Internas",
  ].join(";");

  const rows = leads.map((lead) =>
    [
      escapeCsvCell(formatDateBrazilIso(lead.createdAt)),
      escapeCsvCell(lead.name),
      escapeCsvCell(lead.whatsapp),
      escapeCsvCell(lead.eventType),
      escapeCsvCell(lead.eventDate),
      escapeCsvCell(lead.location),
      escapeCsvCell(lead.guestCount),
      escapeCsvCell(
        lead.packageType === "APENAS_DRINKS"
          ? "Apenas Drinks (R$ 849,00)"
          : "Drinks + Equipe"
      ),
      escapeCsvCell(lead.notes),
      escapeCsvCell(lead.status),
      escapeCsvCell(formatCentsDecimal(lead.closedValueCents)),
      escapeCsvCell(formatCentsDecimal(lead.commissionCents)),
      escapeCsvCell(lead.commissionStatus),
      escapeCsvCell(lead.internalNotes),
    ].join(";")
  );

  const csvContent = "\uFEFF" + [header, ...rows].join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-drink-dos-sonhos-${formatDateBrazilIso(new Date())}.csv"`,
    },
  });
}

import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/prisma/db";

const VALID_STATUSES = new Set<string>([
  "NOVO",
  "EM_NEGOCIACAO",
  "FECHADO",
  "CANCELADO",
]);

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
  const statusParam = searchParams.get("status");
  const search = searchParams.get("search")?.trim().toLowerCase();
  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  const allLeads = await db.orm.Lead.orderBy((l) => l.createdAt.desc()).all();

  const leads = allLeads.filter((lead) => {
    if (statusParam && statusParam !== "ALL" && VALID_STATUSES.has(statusParam)) {
      if (lead.status !== statusParam) return false;
    }
    if (search) {
      const hay = `${lead.name} ${lead.whatsapp} ${lead.location}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (from && lead.createdAt < new Date(`${from}T00:00:00.000Z`)) return false;
    if (to && lead.createdAt > new Date(`${to}T23:59:59.999Z`)) return false;
    return true;
  });

  const header = [
    "Data Registro",
    "Nome",
    "WhatsApp",
    "Tipo Evento",
    "Data Evento",
    "Local",
    "Convidados",
    "Pacote",
    "Status",
    "Valor Fechado (R$)",
    "Comissão 5% (R$)",
    "Status Comissão",
    "Notas Internas",
  ].join(";");

  const rows = leads.map((lead) =>
    [
      escapeCsvCell(lead.createdAt.toISOString().slice(0, 10)),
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
      "Content-Disposition": `attachment; filename="leads-drink-dos-sonhos-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

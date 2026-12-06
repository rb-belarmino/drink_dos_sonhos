import { NextRequest, NextResponse } from "next/server";
import type { LeadStatus, Prisma } from "@prisma/client";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
    if (from) where.createdAt.gte = new Date(`${from}T00:00:00.000Z`);
    if (to) where.createdAt.lte = new Date(`${to}T23:59:59.999Z`);
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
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

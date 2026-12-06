import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/prisma/db";
import { updateLeadSchema } from "@/lib/validation";
import { calculateCommissionForStatus } from "@/lib/commission";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await db.orm.public.Lead.where({ id }).first();
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Lead não encontrado." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = updateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ?? "Dados inválidos para atualização.",
        },
        { status: 400 }
      );
    }

    const nextStatus = parsed.data.status ?? existing.status;
    const nextClosedValueCents =
      parsed.data.closedValueCents !== undefined
        ? parsed.data.closedValueCents
        : existing.closedValueCents;

    if (
      nextStatus === "FECHADO" &&
      (typeof nextClosedValueCents !== "number" || nextClosedValueCents <= 0)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Informe o valor final fechado (maior que zero) para calcular os 5%.",
        },
        { status: 400 }
      );
    }

    const nextCommissionCents = calculateCommissionForStatus(
      nextStatus,
      nextClosedValueCents
    );
    const nextCommissionStatus =
      nextStatus === "FECHADO"
        ? (parsed.data.commissionStatus ?? existing.commissionStatus)
        : "PENDENTE";

    const updated = await db.orm.public.Lead.where({ id }).update({
      status: nextStatus,
      closedValueCents: nextClosedValueCents,
      commissionCents: nextCommissionCents,
      commissionStatus: nextCommissionStatus,
      internalNotes:
        parsed.data.internalNotes !== undefined
          ? parsed.data.internalNotes
          : existing.internalNotes,
    });

    return NextResponse.json({ ok: true, lead: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/leads/[id]] Erro:", error);
    return NextResponse.json(
      { ok: false, error: "Erro ao atualizar lead." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await db.orm.public.Lead.where({ id }).first();
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Lead não encontrado." },
        { status: 404 }
      );
    }

    await db.orm.public.Lead.where({ id }).delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[DELETE /api/admin/leads/[id]] Erro:", error);
    return NextResponse.json(
      { ok: false, error: "Erro ao excluir lead." },
      { status: 500 }
    );
  }
}

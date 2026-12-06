export const COMMISSION_RATE = 0.05;

export function calculateCommissionCents(closedValueCents: number): number {
  if (!Number.isFinite(closedValueCents) || closedValueCents <= 0) {
    return 0;
  }
  return Math.round(closedValueCents * COMMISSION_RATE);
}

export function calculateCommissionForStatus(
  status: string,
  closedValueCents: number | null | undefined
): number {
  if (status !== "FECHADO" || typeof closedValueCents !== "number") {
    return 0;
  }
  return calculateCommissionCents(closedValueCents);
}

export function formatBrlFromCents(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

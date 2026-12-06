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

export function parseReaisToCents(raw: string): number | null {
  const trimmed = raw.trim().replace(/^R\$\s*/i, "").replace(/\s+/g, "");
  if (!trimmed) return null;

  let normalized: string;
  if (trimmed.includes(",")) {
    // Formato brasileiro: 1.200,50 ou 849,00
    normalized = trimmed.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+\.\d{1,2}$/.test(trimmed)) {
    // Formato decimal com ponto: 849.00 ou 1200.5
    normalized = trimmed;
  } else if (/^\d{1,3}(\.\d{3})+$/.test(trimmed)) {
    // Milhar sem centavos: 1.200
    normalized = trimmed.replace(/\./g, "");
  } else if (/^\d+$/.test(trimmed)) {
    normalized = trimmed;
  } else {
    return null;
  }

  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

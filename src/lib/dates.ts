const BRAZIL_TIMEZONE = "America/Sao_Paulo";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string | undefined | null): value is string {
  if (!value || !ISO_DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export function getTodayBrazilIso(): string {
  return formatDateBrazilIso(new Date());
}

export function formatDateBrazilIso(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BRAZIL_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatDateBr(isoOrDate: string | Date): string {
  if (isoOrDate instanceof Date) {
    const iso = formatDateBrazilIso(isoOrDate);
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  if (ISO_DATE_RE.test(isoOrDate)) {
    const [y, m, d] = isoOrDate.split("-");
    return `${d}/${m}/${y}`;
  }

  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  const iso = formatDateBrazilIso(parsed);
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function parseBrazilDayStart(isoDate: string): Date | null {
  if (!isValidIsoDate(isoDate)) return null;
  return new Date(`${isoDate}T00:00:00.000-03:00`);
}

export function parseBrazilDayEnd(isoDate: string): Date | null {
  if (!isValidIsoDate(isoDate)) return null;
  return new Date(`${isoDate}T23:59:59.999-03:00`);
}

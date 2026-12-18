const monthYear = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "numeric" });
const fullDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" });

/** Formats an ISO date (yyyy-mm-dd) without shifting it through the local time zone. */
export function formatMonthYear(isoDate: string): string {
  const [year, month] = isoDate.split("-").map(Number);
  return monthYear.format(new Date(year ?? 1970, (month ?? 1) - 1, 1));
}

export function formatPeriod(start: string, end: string | null): string {
  return `${formatMonthYear(start)} — ${end ? formatMonthYear(end) : "atual"}`;
}

export function formatDate(isoInstant: string): string {
  return fullDate.format(new Date(isoInstant));
}

/** Splits a textarea into list items, one per line or comma. */
export function toList(text: string): string[] {
  return text
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

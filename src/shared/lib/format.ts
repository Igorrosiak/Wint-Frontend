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

const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });
const shortDateWithYear = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" });

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Social-style relative time: "agora", "há 5 min", "há 3 h", "há 2 d", then the date. */
export function formatRelative(isoInstant: string, now: Date = new Date()): string {
  const then = new Date(isoInstant);
  const elapsed = now.getTime() - then.getTime();
  if (elapsed < MINUTE) {
    return "agora";
  }
  if (elapsed < HOUR) {
    return `há ${Math.floor(elapsed / MINUTE)} min`;
  }
  if (elapsed < DAY) {
    return `há ${Math.floor(elapsed / HOUR)} h`;
  }
  if (elapsed < 7 * DAY) {
    return `há ${Math.floor(elapsed / DAY)} d`;
  }
  const format = then.getFullYear() === now.getFullYear() ? shortDate : shortDateWithYear;
  return format.format(then);
}

export function formatDate(isoInstant: string): string {
  return fullDate.format(new Date(isoInstant));
}

const fullDateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" });

export function formatDateTime(isoInstant: string): string {
  return fullDateTime.format(new Date(isoInstant));
}

const splitBy = (separator: RegExp) => (text: string) =>
  text.split(separator).map((item) => item.trim()).filter(Boolean);

/** List items from a text field, one per line or comma. */
export const toList = splitBy(/[\n,]/);

/** One item per line: commas belong to the sentence. */
export const toLines = splitBy(/\n/);

const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

/** 1234 → "1,2 mil". */
export function formatCount(value: number): string {
  return compact.format(value);
}

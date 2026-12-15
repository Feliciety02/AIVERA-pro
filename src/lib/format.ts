import { format, formatDistanceToNowStrict, isValid, parseISO, differenceInCalendarDays } from "date-fns";

/**
 * Display preferences (Settings → General). Kept as module state so pure
 * formatting helpers don't need to import the store; App syncs it on change.
 */
let prefs: { dateFormat: string; timezone: string } = { dateFormat: "MMM d, yyyy", timezone: "local" };

export function setDisplayPreferences(p: { dateFormat: string; timezone: string }) {
  prefs = { dateFormat: p.dateFormat, timezone: p.timezone };
}

function toDate(value: string | Date | undefined | null): Date | null {
  if (!value) return null;
  const d = typeof value === "string" ? parseISO(value) : value;
  return isValid(d) ? d : null;
}

/** Date-only values are stored as midnight UTC; they must not shift across timezones. */
function isDateOnly(value: string | Date): boolean {
  return typeof value === "string" && /T00:00:00(\.000)?Z$/.test(value);
}

/** Returns a Date whose local wall-clock fields equal the instant's time in the configured zone. */
function inZone(d: Date): Date {
  if (prefs.timezone === "local") return d;
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: prefs.timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    return new Date(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  } catch {
    return d;
  }
}

function zoned(value: string | Date): Date | null {
  const d = toDate(value);
  if (!d) return null;
  if (isDateOnly(value)) return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return inZone(d);
}

export function formatDate(value: string | Date | undefined | null, pattern?: string): string {
  if (!value) return "N/A";
  const d = zoned(value);
  return d ? format(d, pattern ?? prefs.dateFormat) : "N/A";
}

export function formatDateTime(value: string | Date | undefined | null): string {
  if (!value) return "N/A";
  const d = zoned(value);
  if (!d) return "N/A";
  const tz = prefs.timezone === "local" ? "" : ` ${prefs.timezone === "UTC" ? "UTC" : prefs.timezone.split("/").pop()!.replace("_", " ")}`;
  return `${format(d, prefs.dateFormat)} · ${format(d, "HH:mm")}${tz}`;
}

export function formatRelative(value: string | Date | undefined | null): string {
  const d = toDate(value);
  if (!d) return "N/A";
  // "0 seconds ago" reads like a glitch; anything under a minute is "just now".
  return Math.abs(Date.now() - d.getTime()) < 60_000 ? "just now" : `${formatDistanceToNowStrict(d)} ago`;
}

export function daysUntil(value: string | undefined | null): number | null {
  const d = toDate(value);
  return d ? differenceInCalendarDays(d, new Date()) : null;
}

export function nowISO(): string {
  return new Date().toISOString();
}

export function toInputDate(value: string | undefined | null): string {
  const d = toDate(value);
  if (!d) return "";
  return isDateOnly(value!) ? value!.slice(0, 10) : format(d, "yyyy-MM-dd");
}

/**
 * UTC calendar date (YYYY-MM-DD) of an instant, independent of the viewer's
 * timezone. Date-only values (already a calendar date) are returned as-is so
 * they never shift a day.
 */
export function utcDate(value: string | Date | undefined | null): string {
  if (typeof value === "string" && (/^\d{4}-\d{2}-\d{2}$/.test(value) || isDateOnly(value))) return value.slice(0, 10);
  const d = value instanceof Date ? value : toDate(value);
  return d && isValid(d) ? d.toISOString().slice(0, 10) : "";
}

/**
 * True when an instant's UTC calendar date is within [from, to] (both
 * YYYY-MM-DD, inclusive). Report periods are stored as UTC day boundaries, so
 * filtering must compare UTC dates too, or a finding near local midnight can
 * fall outside its own day.
 */
export function dateInRange(value: string | Date | undefined | null, from: string, to: string): boolean {
  const d = utcDate(value);
  return !!d && (!from || d >= from) && (!to || d <= to);
}

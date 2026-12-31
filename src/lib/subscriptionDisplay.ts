import type { CurrentPlan } from "@/types/subscription";

const PLATFORM_LABELS: Record<string, string> = {
  web: "Website",
  android: "Google Play",
  ios: "App Store",
};

export function getPlatformLabel(platform: string): string {
  return PLATFORM_LABELS[platform] ?? platform;
}

/** "expired" -> "Expired", "on_hold" -> "On hold". */
export function formatStatus(status: string): string {
  const text = status.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "14 Jul 2026 01:22 PM" -> date and time; anything else stays whole. */
export function splitDateTime(value: string): { date: string; time: string } {
  const match = /^(.*\d{4})\s+(.+)$/.exec(value);
  return match
    ? { date: match[1], time: match[2] }
    : { date: value, time: "" };
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** The text dates are always Indian time (confirmed by the backend). */
const IST_OFFSET_MS = 330 * MINUTE_MS;

/** "30 Jan 2027 10:15 AM" -> epoch ms; `null` for any other format. */
function parseBackendDate(value: string): number | null {
  const match =
    /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4}) (\d{1,2}):(\d{2}) (AM|PM)$/.exec(value);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2]);
  if (month < 0) return null;
  const hour = (Number(match[4]) % 12) + (match[6] === "PM" ? 12 : 0);
  return (
    Date.UTC(Number(match[3]), month, Number(match[1]), hour, Number(match[5])) -
    IST_OFFSET_MS
  );
}

/** The ISO date, or the text date while the backend does not send it yet. */
function getExpiryTime({
  expiry_date_iso: iso,
  expiry_date: text,
}: CurrentPlan): number | null {
  const time = iso ? Date.parse(iso) : NaN;
  if (!Number.isNaN(time)) return time;
  return text ? parseBackendDate(text) : null;
}

/**
 * How much of the current period is left. Counted back from the expiry date,
 * because `purchase_date` may be the first purchase, before any renewal.
 * `null` when the plan has no (future) end or no known length.
 */
export function getRemainingTime(
  current: CurrentPlan,
  now: number
): { days: number; percent: number } | null {
  const { plan } = current;
  const expiresAt = getExpiryTime(current);
  if (expiresAt === null || expiresAt <= now || !plan?.duration_days) {
    return null;
  }
  const remaining = (expiresAt - now) / DAY_MS;
  return {
    days: Math.ceil(remaining),
    percent: Math.min(100, (remaining / plan.duration_days) * 100),
  };
}

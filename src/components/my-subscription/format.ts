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

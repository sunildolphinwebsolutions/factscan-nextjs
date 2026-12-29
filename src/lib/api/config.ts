export const DEFAULT_API_TIMEOUT_MS = 15_000;
export const API_PROXY_PREFIX = "/api/proxy";

const NGROK_HOST_SUFFIXES = [
  ".ngrok-free.app",
  ".ngrok-free.dev",
  ".ngrok.io",
  ".ngrok.app",
  ".ngrok.dev",
];

/**
 * Trims whitespace/quotes and trailing slashes. Returns "" for anything that is
 * not an absolute http(s) URL, so a malformed value fails loudly as
 * "not configured" instead of producing relative (localhost) requests.
 */
function normalizeBaseUrl(rawUrl: string | undefined): string {
  const value = (rawUrl ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\/+$/, "");
  if (!value) return "";
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:" ? value : "";
  } catch {
    return "";
  }
}

/**
 * Upstream API base URL for server-side requests and the Next.js proxy route.
 * Prefers server-only `API_BASE_URL` so private/dev URLs stay out of the browser bundle.
 */
export function getUpstreamApiBaseUrl(): string {
  return normalizeBaseUrl(
    process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL
  );
}

/** Human-readable hint for a missing/invalid upstream URL (server-side). */
export const UPSTREAM_CONFIG_HINT =
  "Set API_BASE_URL in .env to an absolute http(s) URL (e.g. your ngrok URL) and restart the dev server.";

/**
 * Direct client-side API base URL, used only when `NEXT_PUBLIC_USE_DIRECT_API=true`.
 */
export function getPublicApiBaseUrl(): string {
  return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
}

export function shouldUseSameOriginProxy(): boolean {
  return (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_USE_DIRECT_API !== "true"
  );
}

export function isNgrokUrl(url: string): boolean {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    return NGROK_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
  } catch {
    return false;
  }
}

/**
 * Send ngrok-hosted image URLs through the same-origin proxy, which attaches
 * `ngrok-skip-browser-warning: true` and avoids the browser interstitial.
 * Other URLs are returned unchanged.
 */
export function toProxiedImageUrl(url: string): string {
  if (!isNgrokUrl(url)) return url;
  const { pathname, search } = new URL(url);
  return `${API_PROXY_PREFIX}${pathname}${search}`;
}

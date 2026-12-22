export const DEFAULT_API_TIMEOUT_MS = 15_000;
export const API_PROXY_PREFIX = "/api/proxy";

const NGROK_HOST_SUFFIXES = [
  ".ngrok-free.app",
  ".ngrok-free.dev",
  ".ngrok.io",
  ".ngrok.app",
];

function normalizeBaseUrl(rawUrl: string | undefined): string {
  return (rawUrl ?? "").trim().replace(/\/+$/, "");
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

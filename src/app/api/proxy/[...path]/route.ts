import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_API_TIMEOUT_MS,
  getUpstreamApiBaseUrl,
  isNgrokUrl,
  UPSTREAM_CONFIG_HINT,
} from "@/lib/api/config";
import {
  ONBOARDING_ALLOWED_PATHS,
  PROXY_BLOCKED_PATHS,
} from "@/lib/api/endpoints";
import { apiFailure } from "@/lib/api/response";
import { getRequestAuthState } from "@/lib/auth/cookies";
import { getRequestAuthToken } from "@/lib/auth/server";

// `authorization` and `cookie` are deliberately not forwarded: the proxy sets
// the Bearer token itself from the httpOnly auth cookie (see buildUpstreamHeaders),
// and the site's own cookies are never sent to the backend.
const FORWARDED_REQUEST_HEADERS = ["accept", "accept-language", "content-type"];

const EMPTY_BODY_STATUSES = new Set([204, 205, 304]);

const IS_DEV = process.env.NODE_ENV !== "production";
let hasLoggedUpstream = false;

/**
 * Dev only: the browser only ever sees /api/proxy/... on this app, so expose
 * the real upstream target in a response header and log it once per server
 * start. Never in production, to keep the backend URL private.
 */
function withUpstreamDebug(headers: Headers, upstreamUrl: string): Headers {
  if (IS_DEV) {
    headers.set("x-proxy-upstream", upstreamUrl);
  }
  return headers;
}

function logUpstreamOnce(baseUrl: string): void {
  if (IS_DEV && !hasLoggedUpstream) {
    hasLoggedUpstream = true;
    console.info(`[api/proxy] forwarding /api/proxy/* -> ${baseUrl}/*`);
  }
}

type RouteContext = { params: Promise<{ path: string[] }> };

function hasUnsafePathSegment(segments: string[]): boolean {
  if (segments.length === 0) return true;
  return segments.some((segment) => {
    const decoded = decodeURIComponent(segment);
    return (
      decoded.length === 0 ||
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("/") ||
      decoded.includes("\\") ||
      decoded.includes("\0")
    );
  });
}

function buildUpstreamHeaders(request: NextRequest, baseUrl: string): Headers {
  const headers = new Headers();

  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  if (!headers.has("accept")) {
    headers.set("accept", "application/json");
  }

  const authToken = getRequestAuthToken(request);
  if (authToken) {
    headers.set("authorization", `Bearer ${authToken}`);
  }

  // Only add ngrok header when the configured upstream is actually ngrok.
  if (isNgrokUrl(baseUrl)) {
    headers.set("ngrok-skip-browser-warning", "true");
  }

  return headers;
}

async function handleProxyRequest(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const { path } = await context.params;

  let isInvalidPath = false;
  try {
    isInvalidPath = hasUnsafePathSegment(path);
  } catch {
    isInvalidPath = true;
  }

  if (isInvalidPath) {
    return apiFailure("Invalid API path.", 400);
  }

  const targetPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  // Token-returning endpoints go through /api/auth/* so the token stays in an httpOnly cookie.
  const endpoint = targetPath.replace(/\/+$/, "");
  if (PROXY_BLOCKED_PATHS.includes(endpoint)) {
    return apiFailure("This endpoint is not available through the proxy.", 404);
  }
  // Onboarding is mandatory: until it is saved, only its own calls go through.
  if (
    getRequestAuthState(request).status === "onboarding" &&
    !ONBOARDING_ALLOWED_PATHS.includes(endpoint)
  ) {
    return apiFailure("Please complete your health profile to continue.", 403, {
      onboardingRequired: true,
    });
  }

  const baseUrl = getUpstreamApiBaseUrl();
  if (!baseUrl) {
    return apiFailure(
      `API base URL is not configured or invalid. ${UPSTREAM_CONFIG_HINT}`,
      500
    );
  }

  const upstreamUrl = `${baseUrl}/${targetPath}${request.nextUrl.search}`;
  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  logUpstreamOnce(baseUrl);

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method,
      headers: buildUpstreamHeaders(request, baseUrl),
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(DEFAULT_API_TIMEOUT_MS),
    });

    if (EMPTY_BODY_STATUSES.has(upstreamResponse.status)) {
      return new NextResponse(null, {
        status: upstreamResponse.status,
        headers: withUpstreamDebug(new Headers(), upstreamUrl),
      });
    }

    const contentType = upstreamResponse.headers.get("content-type") ?? "";
    const clientExpectsJson = (request.headers.get("accept") ?? "").includes(
      "application/json"
    );

    if (clientExpectsJson && contentType.includes("text/html")) {
      return apiFailure(
        "Received an unexpected HTML response from the upstream API. Make sure the backend server is reachable.",
        upstreamResponse.ok ? 502 : upstreamResponse.status,
        null,
        { headers: withUpstreamDebug(new Headers(), upstreamUrl) }
      );
    }

    const responseHeaders = new Headers();
    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }
    responseHeaders.set("cache-control", "no-store");
    withUpstreamDebug(responseHeaders, upstreamUrl);

    const setCookies =
      typeof upstreamResponse.headers.getSetCookie === "function"
        ? upstreamResponse.headers.getSetCookie()
        : [];
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", cookie);
    }

    return new NextResponse(upstreamResponse.body, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    return apiFailure(
      isTimeout
        ? "The upstream API request timed out. Please try again."
        : error instanceof Error
          ? `Failed to reach upstream API: ${error.message}`
          : "Failed to reach upstream API.",
      isTimeout ? 504 : 502,
      null,
      { headers: withUpstreamDebug(new Headers(), upstreamUrl) }
    );
  }
}

export const GET = handleProxyRequest;
export const POST = handleProxyRequest;
export const PUT = handleProxyRequest;
export const PATCH = handleProxyRequest;
export const DELETE = handleProxyRequest;

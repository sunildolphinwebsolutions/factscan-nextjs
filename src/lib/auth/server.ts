import "server-only";

import type { NextRequest } from "next/server";

/**
 * Name of the httpOnly cookie that will hold the user's API token once
 * website OTP login is live. Only the server reads it; the browser's
 * JavaScript never sees the token.
 */
export const AUTH_COOKIE_NAME = "factscan_token";

/**
 * TEMPORARY (see AGENTS.md): server-only token used while OTP login is not
 * ready. Remove together with `API_DEV_BEARER_TOKEN` in `.env`.
 */
function getDevBearerToken(): string | null {
  const token = process.env.API_DEV_BEARER_TOKEN?.trim();
  return token ? token : null;
}

/**
 * Resolves the Bearer token for a request: the auth cookie first, then the
 * temporary dev token. Returns `null` when the user is not authenticated.
 */
export function getRequestAuthToken(request: NextRequest): string | null {
  const cookieToken = request.cookies.get(AUTH_COOKIE_NAME)?.value?.trim();
  return cookieToken || getDevBearerToken();
}

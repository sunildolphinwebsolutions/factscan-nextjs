import type { NextRequest } from "next/server";

/**
 * Names and meaning of the auth cookies, shared by `src/proxy.ts` and the
 * Route Handlers. All are httpOnly.
 */

/**
 * The backend API token of a customer who has finished onboarding. Only this
 * server reads it (`/api/proxy` sends it as `Authorization: Bearer`); browser
 * JavaScript never sees it.
 */
export const AUTH_COOKIE_NAME = "factscan_token";

/**
 * The backend API token while onboarding is still pending. It becomes
 * `AUTH_COOKIE_NAME` only when the onboarding save succeeds, so deleting
 * cookies can only turn the visitor into a guest, never skip onboarding.
 */
export const PENDING_AUTH_COOKIE_NAME = "factscan_pending_token";

/** The small display-only `SessionCustomer`. */
export const CUSTOMER_COOKIE_NAME = "factscan_customer";

/**
 * Old flag (`"1"`) that marked a session in `AUTH_COOKIE_NAME` as pending.
 * No longer written, only read, for logins made before the pending token
 * existed. Safe to remove 30 days (the cookie lifetime) after release.
 */
export const LEGACY_ONBOARDING_COOKIE_NAME = "factscan_onboarding_pending";

export type AuthState =
  | { status: "guest"; token: null }
  | { status: "onboarding"; token: string }
  | { status: "authenticated"; token: string };

/** Who is making this request: a guest, someone mid-onboarding, or a full login. */
export function getRequestAuthState(request: NextRequest): AuthState {
  const read = (name: string) =>
    request.cookies.get(name)?.value?.trim() || null;

  const pendingToken = read(PENDING_AUTH_COOKIE_NAME);
  if (pendingToken) return { status: "onboarding", token: pendingToken };

  const token = read(AUTH_COOKIE_NAME);
  if (!token) return { status: "guest", token: null };

  return read(LEGACY_ONBOARDING_COOKIE_NAME) === "1"
    ? { status: "onboarding", token }
    : { status: "authenticated", token };
}

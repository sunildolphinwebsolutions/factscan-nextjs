import "server-only";

import type { NextRequest, NextResponse } from "next/server";
import type { Customer, SessionCustomer } from "@/types/auth";
import {
  AUTH_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  getRequestAuthState,
  LEGACY_ONBOARDING_COOKIE_NAME,
  PENDING_AUTH_COOKIE_NAME,
} from "./cookies";

/**
 * Cookie lifetime. The backend does not tell us the token's expiry; if it
 * expires sooner, the backend's 401 / `forceLogout` clears the session.
 */
const AUTH_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const authCookieOptions = {
  httpOnly: true,
  // Browsers drop `Secure` cookies on plain-http hosts other than localhost.
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: AUTH_SESSION_MAX_AGE_SECONDS,
} as const;

const expiredCookieOptions = { ...authCookieOptions, maxAge: 0 } as const;

/**
 * The request's Bearer token, or `null` for a guest. Also returned while
 * onboarding is pending: check `getRequestAuthState` before using it for
 * anything other than onboarding, the session or logout.
 */
export function getRequestAuthToken(request: NextRequest): string | null {
  return getRequestAuthState(request).token;
}

export function toSessionCustomer(customer: Customer): SessionCustomer {
  return {
    id: customer.id,
    name: customer.name?.trim() || null,
    mobile: customer.mobile,
    image: customer.image || null,
    isPremium: Boolean(customer.isPremium),
  };
}

function isSessionCustomer(value: unknown): value is SessionCustomer {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<SessionCustomer>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.mobile === "string" &&
    typeof candidate.isPremium === "boolean"
  );
}

/** Reads the display-only customer cookie; `null` if missing or malformed. */
export function getRequestSessionCustomer(
  request: NextRequest
): SessionCustomer | null {
  const raw = request.cookies.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8")
    );
    return isSessionCustomer(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Stores the token as a full login, or as a pending one that only gives
 * access to onboarding. Always removes the other kind.
 */
export function setAuthTokenCookie(
  response: NextResponse,
  token: string,
  onboardingCompleted: boolean
): void {
  const [active, stale] = onboardingCompleted
    ? [AUTH_COOKIE_NAME, PENDING_AUTH_COOKIE_NAME]
    : [PENDING_AUTH_COOKIE_NAME, AUTH_COOKIE_NAME];
  response.cookies.set(active, token, authCookieOptions);
  response.cookies.set(stale, "", expiredCookieOptions);
  response.cookies.set(LEGACY_ONBOARDING_COOKIE_NAME, "", expiredCookieOptions);
}

/** Writes the display-only customer cookie (e.g. after the name changed). */
export function setSessionCustomerCookie(
  response: NextResponse,
  customer: SessionCustomer
): void {
  response.cookies.set(
    CUSTOMER_COOKIE_NAME,
    // base64url keeps JSON punctuation out of the cookie value.
    Buffer.from(JSON.stringify(customer), "utf8").toString("base64url"),
    authCookieOptions
  );
}

export function setAuthCookies(
  response: NextResponse,
  token: string,
  customer: SessionCustomer,
  onboardingCompleted: boolean
): void {
  setAuthTokenCookie(response, token, onboardingCompleted);
  setSessionCustomerCookie(response, customer);
}

export function clearAuthCookies(response: NextResponse): void {
  for (const name of [
    AUTH_COOKIE_NAME,
    PENDING_AUTH_COOKIE_NAME,
    CUSTOMER_COOKIE_NAME,
    LEGACY_ONBOARDING_COOKIE_NAME,
  ]) {
    response.cookies.set(name, "", expiredCookieOptions);
  }
}

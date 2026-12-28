import "server-only";

import type { NextRequest, NextResponse } from "next/server";
import type { Customer, SessionCustomer } from "@/types/auth";

/**
 * httpOnly cookie holding the backend API token. Only this server reads it
 * (`/api/proxy` sends it as `Authorization: Bearer`); browser JavaScript never sees it.
 */
export const AUTH_COOKIE_NAME = "factscan_token";

/** httpOnly cookie holding the small display-only `SessionCustomer`. */
export const CUSTOMER_COOKIE_NAME = "factscan_customer";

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

/** Returns the request's Bearer token, or `null` when the user is not logged in. */
export function getRequestAuthToken(request: NextRequest): string | null {
  return request.cookies.get(AUTH_COOKIE_NAME)?.value?.trim() || null;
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

export function setAuthCookies(
  response: NextResponse,
  token: string,
  customer: SessionCustomer
): void {
  response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions);
  response.cookies.set(
    CUSTOMER_COOKIE_NAME,
    // base64url keeps JSON punctuation out of the cookie value.
    Buffer.from(JSON.stringify(customer), "utf8").toString("base64url"),
    authCookieOptions
  );
}

export function clearAuthCookies(response: NextResponse): void {
  for (const name of [AUTH_COOKIE_NAME, CUSTOMER_COOKIE_NAME]) {
    response.cookies.set(name, "", { ...authCookieOptions, maxAge: 0 });
  }
}

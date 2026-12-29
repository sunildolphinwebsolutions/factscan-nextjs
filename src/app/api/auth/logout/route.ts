import type { NextRequest } from "next/server";
import { API_ENDPOINTS, apiPost, normalizeApiError } from "@/lib/api";
import { apiSuccess } from "@/lib/api/response";
import { clearAuthCookies, getRequestAuthToken } from "@/lib/auth/server";

/** Logout should feel instant; don't wait the full default API timeout. */
const BACKEND_LOGOUT_TIMEOUT_MS = 5_000;

/**
 * Revokes the token on the backend, then clears the auth cookies.
 *
 * The cookies are cleared whatever the backend answers (decision: the user is
 * never left logged in on this site). A 401 means the token was already
 * invalid, which is the outcome we want; other failures are only logged.
 */
async function revokeBackendToken(token: string): Promise<void> {
  try {
    await apiPost<unknown>(API_ENDPOINTS.auth.logout, undefined, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: BACKEND_LOGOUT_TIMEOUT_MS,
      fallbackMessage: "Backend logout failed.",
    });
  } catch (error) {
    const apiError = normalizeApiError(error);
    if (apiError.statusCode === 401) return;
    console.warn(
      `[api/auth/logout] backend logout failed (status ${
        apiError.statusCode ?? "none"
      }): ${apiError.message}. Cookies are cleared anyway.`
    );
  }
}

export async function POST(request: NextRequest) {
  const token = getRequestAuthToken(request);
  if (token) {
    await revokeBackendToken(token);
  }

  const response = apiSuccess(null, "Logged out successfully.");
  clearAuthCookies(response);
  return response;
}

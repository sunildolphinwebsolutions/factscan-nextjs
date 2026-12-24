import { apiGet } from "@/lib/api";

export interface AuthSession {
  isAuthenticated: boolean;
}

/**
 * Asks the Next.js server whether the user is authenticated. The token itself
 * stays on the server (httpOnly cookie / temporary dev env) and is never returned.
 */
export async function getAuthSession(signal?: AbortSignal): Promise<AuthSession> {
  return apiGet<AuthSession>("/api/auth/session", {
    signal,
    // Next.js route handler on this site, not the backend proxy.
    baseURL: "",
    fallbackMessage: "Could not check your login status.",
  });
}

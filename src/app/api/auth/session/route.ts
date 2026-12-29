import type { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/api/response";
import {
  getRequestAuthToken,
  getRequestSessionCustomer,
  isRequestOnboardingPending,
} from "@/lib/auth/server";
import type { AuthSession } from "@/types/auth";

/**
 * Tells the browser whether the user is logged in and who they are, without
 * exposing the token (it stays in the httpOnly cookie).
 */
export function GET(request: NextRequest) {
  const isAuthenticated = getRequestAuthToken(request) !== null;
  const session: AuthSession = {
    isAuthenticated,
    customer: isAuthenticated ? getRequestSessionCustomer(request) : null,
    onboardingCompleted: isAuthenticated
      ? !isRequestOnboardingPending(request)
      : true,
  };
  return apiSuccess(session, "Session fetched successfully.");
}

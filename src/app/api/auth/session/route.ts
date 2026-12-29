import type { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/api/response";
import { getRequestAuthState } from "@/lib/auth/cookies";
import {
  getRequestSessionCustomer,
} from "@/lib/auth/server";
import type { AuthSession } from "@/types/auth";

/**
 * Tells the browser whether the user is logged in and who they are, without
 * exposing the token (it stays in the httpOnly cookie).
 */
export function GET(request: NextRequest) {
  const { status } = getRequestAuthState(request);
  const isAuthenticated = status !== "guest";
  const session: AuthSession = {
    isAuthenticated,
    customer: isAuthenticated ? getRequestSessionCustomer(request) : null,
    onboardingCompleted: status !== "onboarding",
  };
  return apiSuccess(session, "Session fetched successfully.");
}

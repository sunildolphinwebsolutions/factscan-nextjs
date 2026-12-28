import type { NextRequest } from "next/server";
import { API_ENDPOINTS, apiPost, normalizeApiError } from "@/lib/api";
import {
  apiFailure,
  apiFailureFromError,
  apiSuccess,
} from "@/lib/api/response";
import {
  getRequestAuthToken,
  setOnboardingPendingCookie,
} from "@/lib/auth/server";
import {
  checkSavePersonalisationPayload,
  isSavePersonalisationResponse,
} from "@/lib/onboarding/validation";
import type {
  SavePersonalisationRequest,
  SavePersonalisationResponse,
} from "@/types/onboarding";

/**
 * Saves the onboarding answers (POST customer/personalisation/save, JSON)
 * with the Bearer token from the httpOnly cookie. When the backend reports
 * `onboarding_completed: true`, it also removes the "onboarding pending"
 * cookie, so the site stops reopening onboarding. Goes through this route
 * (not `/api/proxy`) so the cookie always changes together with the save.
 */
export async function POST(request: NextRequest) {
  const token = getRequestAuthToken(request);
  if (!token) {
    return apiFailure("Please log in to continue.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiFailure("Invalid request body.", 400);
  }

  const check = checkSavePersonalisationPayload(body);
  if (!check.ok) {
    return apiFailure(check.message, 422);
  }

  try {
    const result = await apiPost<
      SavePersonalisationResponse,
      SavePersonalisationRequest
    >(API_ENDPOINTS.onboarding.save, check.payload, {
      headers: { Authorization: `Bearer ${token}` },
      fallbackMessage: "We couldn't save your health profile. Please try again.",
      validate: isSavePersonalisationResponse,
    });

    const response = apiSuccess(result, "Health profile saved successfully.");
    if (result.onboarding_completed) {
      setOnboardingPendingCookie(response, false);
    }
    return response;
  } catch (error) {
    return apiFailureFromError(normalizeApiError(error));
  }
}

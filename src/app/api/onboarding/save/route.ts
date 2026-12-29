import type { NextRequest } from "next/server";
import { API_ENDPOINTS, apiPost, normalizeApiError } from "@/lib/api";
import {
  apiFailure,
  apiFailureFromError,
  apiSuccess,
} from "@/lib/api/response";
import {
  getRequestAuthToken,
  setAuthTokenCookie,
} from "@/lib/auth/server";
import {
  checkSavePersonalisationPayload,
  checkUpdatePersonalisationPayload,
  isSavePersonalisationResponse,
} from "@/lib/onboarding/validation";
import type {
  SavePersonalisationRequest,
  SavePersonalisationResponse,
  UpdatePersonalisationRequest,
} from "@/types/onboarding";

/**
 * Saves the onboarding answers (POST customer/personalisation/save, JSON)
 * with the Bearer token from the httpOnly cookie. When the backend reports
 * `onboarding_completed: true`, the pending token becomes the full login
 * token, so the rest of the site opens up. Goes through this route (not
 * `/api/proxy`) so the cookies always change together with the save.
 *
 * With `action: "update"` (the edit page) it saves only the fields sent and
 * leaves the cookies alone.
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

  if ((body as { action?: unknown } | null)?.action === "update") {
    return updateProfile(token, body);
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
      setAuthTokenCookie(response, token, true);
    }
    return response;
  } catch (error) {
    return apiFailureFromError(normalizeApiError(error));
  }
}

async function updateProfile(token: string, body: unknown) {
  const check = checkUpdatePersonalisationPayload(body);
  if (!check.ok) {
    return apiFailure(check.message, 422);
  }

  try {
    await apiPost<unknown, UpdatePersonalisationRequest>(
      API_ENDPOINTS.onboarding.save,
      check.payload,
      {
        headers: { Authorization: `Bearer ${token}` },
        fallbackMessage: "We couldn't save your changes. Please try again.",
      }
    );
    return apiSuccess(null, "Your details were updated.");
  } catch (error) {
    return apiFailureFromError(normalizeApiError(error));
  }
}

import type { NextRequest } from "next/server";
import { API_ENDPOINTS, apiPost, normalizeApiError } from "@/lib/api";
import {
  apiFailure,
  apiFailureFromError,
  apiSuccess,
} from "@/lib/api/response";
import {
  getRequestAuthToken,
  getRequestSessionCustomer,
  setSessionCustomerCookie,
} from "@/lib/auth/server";
import { normalizeProfileName } from "@/lib/auth/validation";
import type { SessionCustomer, UpdateProfileResult } from "@/types/auth";
import type {
  EditProfileRequest,
  EditProfileResponse,
} from "@/types/onboarding";

function isEditProfileResponse(data: unknown): data is EditProfileResponse {
  return (
    Boolean(data) &&
    typeof data === "object" &&
    typeof (data as Partial<EditProfileResponse>).name === "string"
  );
}

/**
 * Saves the customer's name (POST customer/edit/profile, JSON) with the
 * Bearer token from the httpOnly cookie, then rewrites the display-only
 * customer cookie so the header shows the new name after a reload too.
 * Goes through this route (not `/api/proxy`) so the cookie always changes
 * together with the profile.
 */
export async function POST(request: NextRequest) {
  const token = getRequestAuthToken(request);
  if (!token) {
    return apiFailure("Please log in to continue.", 401);
  }

  let body: Partial<EditProfileRequest>;
  try {
    body = await request.json();
  } catch {
    return apiFailure("Invalid request body.", 400);
  }

  const name = normalizeProfileName(body.name);
  if (!name) {
    return apiFailure("Please enter a name of 2 to 60 characters.", 422);
  }

  try {
    const updated = await apiPost<EditProfileResponse, EditProfileRequest>(
      API_ENDPOINTS.onboarding.editProfile,
      { name },
      {
        headers: { Authorization: `Bearer ${token}` },
        fallbackMessage: "We couldn't save your name. Please try again.",
        validate: isEditProfileResponse,
      }
    );

    // Without a readable customer cookie there is nothing to update (it is
    // rebuilt at the next login); the name is saved on the backend anyway.
    const current = getRequestSessionCustomer(request);
    const customer: SessionCustomer | null = current
      ? { ...current, name: updated.name.trim() || name }
      : null;

    const result: UpdateProfileResult = { customer };
    const response = apiSuccess(result, "Profile updated successfully.");
    if (customer) setSessionCustomerCookie(response, customer);
    return response;
  } catch (error) {
    return apiFailureFromError(normalizeApiError(error));
  }
}

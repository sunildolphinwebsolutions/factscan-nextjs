import { API_ENDPOINTS, APP_API_ROUTES, apiGet, apiPost } from "@/lib/api";
import {
  isAllergiesResponse,
  isOnboardingInfoResponse,
  isPersonalisationSummary,
  isSavePersonalisationResponse,
} from "@/lib/onboarding/validation";
import type { UpdateProfileResult } from "@/types/auth";
import type {
  AllergiesResponse,
  EditProfileRequest,
  OnboardingInfoResponse,
  PersonalisationChanges,
  PersonalisationSummary,
  SaveAllergiesRequest,
  SavePersonalisationRequest,
  SavePersonalisationResponse,
  UpdatePersonalisationRequest,
} from "@/types/onboarding";

/**
 * Onboarding calls. All need the login token, so the backend ones go through
 * `/api/proxy` (it adds the Bearer token from the httpOnly cookie), or
 * through this site's own routes when a cookie must change too. Every body
 * is JSON.
 */

/** Titles, options and limits for every onboarding step. */
export async function getOnboardingInfo(
  signal?: AbortSignal
): Promise<OnboardingInfoResponse> {
  return apiGet<OnboardingInfoResponse>(API_ENDPOINTS.onboarding.info, {
    signal,
    fallbackMessage: "We couldn't load your onboarding steps. Please try again.",
    validate: isOnboardingInfoResponse,
  });
}

/** Allergen list; `selected` marks the ones already saved for this customer. */
export async function getAllergies(
  signal?: AbortSignal
): Promise<AllergiesResponse> {
  return apiGet<AllergiesResponse>(API_ENDPOINTS.onboarding.allergies, {
    signal,
    fallbackMessage: "We couldn't load the allergy list. Please try again.",
    validate: isAllergiesResponse,
  });
}

/**
 * Saves the name from the first onboarding step through this site's
 * `/api/auth/profile` route (POST customer/edit/profile + updates the
 * customer cookie, so the header shows the new name).
 */
export async function updateProfileName(
  name: string
): Promise<UpdateProfileResult> {
  return apiPost<UpdateProfileResult, EditProfileRequest>(
    APP_API_ROUTES.auth.profile,
    { name },
    {
      baseURL: "",
      fallbackMessage: "We couldn't save your name. Please try again.",
    }
  );
}

/**
 * Replaces the customer's allergies. Always send both lists, even empty, so
 * an allergen the user unticked is removed on the backend.
 */
export async function saveAllergies(
  payload: SaveAllergiesRequest
): Promise<unknown> {
  return apiPost<unknown, SaveAllergiesRequest>(
    API_ENDPOINTS.onboarding.allergies,
    payload,
    { fallbackMessage: "We couldn't save your allergies. Please try again." }
  );
}

/**
 * Saves the health profile through this site's `/api/onboarding/save` route,
 * which also marks onboarding as completed in the session cookie.
 */
export async function savePersonalisation(
  payload: SavePersonalisationRequest
): Promise<SavePersonalisationResponse> {
  return apiPost<SavePersonalisationResponse, SavePersonalisationRequest>(
    APP_API_ROUTES.onboarding.save,
    payload,
    {
      baseURL: "",
      fallbackMessage: "We couldn't save your health profile. Please try again.",
      validate: isSavePersonalisationResponse,
    }
  );
}

/** The saved health profile, for the edit page. */
export async function getPersonalisationSummary(
  signal?: AbortSignal
): Promise<PersonalisationSummary> {
  return apiGet<PersonalisationSummary>(API_ENDPOINTS.onboarding.summary, {
    signal,
    fallbackMessage: "We couldn't load your details. Please try again.",
    validate: isPersonalisationSummary,
  });
}

/** Changes only the given fields of the saved health profile. */
export async function updatePersonalisation(
  changes: PersonalisationChanges
): Promise<void> {
  await apiPost<unknown, UpdatePersonalisationRequest>(
    APP_API_ROUTES.onboarding.save,
    { action: "update", ...changes },
    {
      baseURL: "",
      fallbackMessage: "We couldn't save your changes. Please try again.",
    }
  );
}

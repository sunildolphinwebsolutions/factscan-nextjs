import { API_ENDPOINTS, APP_API_ROUTES, apiGet, apiPost } from "@/lib/api";
import {
  isConsentsResponse,
  normalizeConsentSettings,
} from "@/lib/auth/consent";
import {
  OTP_TYPE,
  type AuthSession,
  type ConsentsRequest,
  type ConsentsResponse,
  type RegisterRequest,
  type RegisterResponse,
  type VerifyOtpFormRequest,
  type VerifyOtpResult,
} from "@/types/auth";

/** This site's own Route Handlers, not the backend proxy. */
const APP_ROUTE = { baseURL: "" } as const;

/**
 * Asks the Next.js server whether the user is logged in. The token itself
 * stays on the server (httpOnly cookie) and is never returned.
 */
export async function getAuthSession(signal?: AbortSignal): Promise<AuthSession> {
  const session = await apiGet<AuthSession>(APP_API_ROUTES.auth.session, {
    ...APP_ROUTE,
    signal,
    fallbackMessage: "Could not check your login status.",
  });
  return {
    isAuthenticated: Boolean(session.isAuthenticated),
    customer: session.customer ?? null,
    // Missing flag (older server response) = nothing to force.
    onboardingCompleted: session.onboardingCompleted !== false,
  };
}

/** Step 1: does this mobile number need to accept the consents first? */
export async function getCustomerConsents(
  mobile: string
): Promise<ConsentsResponse> {
  const response = await apiPost<ConsentsResponse, ConsentsRequest>(
    API_ENDPOINTS.auth.consents,
    { mobile },
    {
      fallbackMessage: "We couldn't load the consent details. Please try again.",
      validate: isConsentsResponse,
    }
  );
  return {
    ...response,
    consent_settings: normalizeConsentSettings(response.consent_settings),
  };
}

/** Step 2: sends the OTP. Same endpoint for login and signup. */
export async function requestOtp(mobile: string): Promise<RegisterResponse> {
  return apiPost<RegisterResponse, RegisterRequest>(
    API_ENDPOINTS.auth.register,
    { mobile, privacy_policy: "yes", otp_type: OTP_TYPE },
    { fallbackMessage: "We couldn't send the OTP. Please try again." }
  );
}

/** Step 3: verifies the OTP. The server sets the httpOnly auth cookie. */
export async function verifyOtp(
  payload: VerifyOtpFormRequest
): Promise<VerifyOtpResult> {
  return apiPost<VerifyOtpResult, VerifyOtpFormRequest>(
    APP_API_ROUTES.auth.verifyOtp,
    payload,
    {
      ...APP_ROUTE,
      fallbackMessage: "We couldn't verify the OTP. Please try again.",
    }
  );
}

/** Revokes the token on the backend and clears the auth cookies (server route). */
export async function logout(): Promise<void> {
  await apiPost<null>(APP_API_ROUTES.auth.logout, undefined, {
    ...APP_ROUTE,
    fallbackMessage: "We couldn't log you out. Please try again.",
  });
}

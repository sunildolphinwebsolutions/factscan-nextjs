import type { NextRequest } from "next/server";
import { API_ENDPOINTS, apiPost, normalizeApiError } from "@/lib/api";
import {
  apiFailure,
  apiFailureFromError,
  apiSuccess,
} from "@/lib/api/response";
import { setAuthCookies, toSessionCustomer } from "@/lib/auth/server";
import { isValidMobile, isValidOtp } from "@/lib/auth/validation";
import {
  OTP_TYPE,
  type VerifyOtpFormRequest,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
  type VerifyOtpResult,
} from "@/types/auth";

function isVerifyOtpResponse(data: unknown): data is VerifyOtpResponse {
  if (!data || typeof data !== "object") return false;
  const response = data as Partial<VerifyOtpResponse>;
  return (
    typeof response.token === "string" &&
    response.token.length > 0 &&
    Boolean(response.customer) &&
    typeof response.customer?.id === "number"
  );
}

/**
 * Verifies the OTP with the backend, stores the token in an httpOnly cookie
 * (a pending one until onboarding is completed) and returns the customer
 * without the token.
 */
export async function POST(request: NextRequest) {
  let body: Partial<VerifyOtpFormRequest>;
  try {
    body = await request.json();
  } catch {
    return apiFailure("Invalid request body.", 400);
  }

  if (!isValidMobile(body.mobile)) {
    return apiFailure("Please enter a valid 10-digit mobile number.", 422);
  }
  if (!isValidOtp(body.otp)) {
    return apiFailure("Please enter the 4-digit OTP.", 422);
  }

  const payload: VerifyOtpRequest = {
    mobile: body.mobile,
    otp: body.otp,
    otp_type: OTP_TYPE,
    is_notification: "1",
  };

  try {
    const { token, customer, isNewUser, onboarding_completed } = await apiPost<
      VerifyOtpResponse,
      VerifyOtpRequest
    >(API_ENDPOINTS.auth.verifyOtp, payload, {
      fallbackMessage: "We couldn't verify the OTP. Please try again.",
      validate: isVerifyOtpResponse,
    });

    const sessionCustomer = toSessionCustomer(customer);
    const result: VerifyOtpResult = {
      isNewUser: Boolean(isNewUser),
      onboarding_completed: Boolean(onboarding_completed),
      customer: sessionCustomer,
    };

    const response = apiSuccess(result, "Logged in successfully.");
    setAuthCookies(response, token, sessionCustomer, result.onboarding_completed);
    return response;
  } catch (error) {
    return apiFailureFromError(normalizeApiError(error));
  }
}

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { normalizeApiError, queryKeys } from "@/lib/api";
import {
  areRequiredConsentsAccepted,
  type ConsentChecks,
} from "@/lib/auth/consent";
import {
  formatMobileForDisplay,
  isValidMobile,
  otpDigitsToNumber,
} from "@/lib/auth/validation";
import { notify } from "@/lib/notify";
import {
  getCustomerConsents,
  requestOtp,
  verifyOtp,
} from "@/services/auth.service";
import type {
  AuthSession,
  ConsentSettings,
  VerifyOtpResult,
} from "@/types/auth";

function showError(err: unknown, id: string): void {
  const error = normalizeApiError(err);
  if (error.isCanceled) return;
  notify.error(error.message, { id });
}

/**
 * OTP login / signup flow:
 *   1. `start(mobile)`       → POST customer/consents
 *        isvisibleconsentpopup = true  → "consent" (show the dialog)
 *        isvisibleconsentpopup = false → POST auth/register → "otp"
 *   2. `acceptConsents(mobile)` → (all required boxes ticked) POST auth/register → OTP sent
 *   3. `verify(mobile, digits)` → /api/auth/verify-otp (sets the httpOnly cookie)
 *
 * The consent dialog's ticked state lives in React state only (not in the
 * DOM), and the OTP request checks it again, so editing the page in DevTools
 * cannot skip the consent step.
 */
export function useOtpLogin() {
  const queryClient = useQueryClient();
  const [consentSettings, setConsentSettings] =
    useState<ConsentSettings | null>(null);
  const [consentChecks, setConsentChecks] = useState<ConsentChecks>({});
  /** The mobile number the shown consent dialog belongs to. */
  const consentMobileRef = useRef<string | null>(null);

  const { mutateAsync: fetchConsents, isPending: isCheckingConsents } =
    useMutation({ mutationFn: getCustomerConsents });
  const { mutateAsync: sendOtpRequest, isPending: isSendingOtp } = useMutation(
    { mutationFn: requestOtp }
  );
  const { mutateAsync: verifyOtpRequest, isPending: isVerifying } = useMutation(
    { mutationFn: verifyOtp }
  );

  const resetConsent = useCallback(() => {
    consentMobileRef.current = null;
    setConsentSettings(null);
    setConsentChecks({});
  }, []);

  const setConsentCheck = useCallback((key: string, checked: boolean) => {
    setConsentChecks((prev) => ({ ...prev, [key]: checked }));
  }, []);

  const sendOtp = useCallback(
    async (mobile: string): Promise<boolean> => {
      try {
        await sendOtpRequest(mobile);
        notify.success(`OTP sent to ${formatMobileForDisplay(mobile)}.`, {
          id: "otp-sent",
        });
        return true;
      } catch (err) {
        showError(err, "otp-send-error");
        return false;
      }
    },
    [sendOtpRequest]
  );

  /** Phone number submitted. Returns the next step, or `null` on error. */
  const start = useCallback(
    async (mobile: string): Promise<"consent" | "otp" | null> => {
      if (!isValidMobile(mobile)) {
        notify.warning("Please enter a valid 10-digit mobile number.", {
          id: "invalid-mobile",
        });
        return null;
      }
      resetConsent();

      try {
        const consents = await fetchConsents(mobile);
        if (consents.isvisibleconsentpopup) {
          consentMobileRef.current = mobile;
          setConsentSettings(consents.consent_settings);
          // Always start unticked: the user must tick each box themselves.
          setConsentChecks({});
          return "consent";
        }
      } catch (err) {
        showError(err, "consents-error");
        return null;
      }

      return (await sendOtp(mobile)) ? "otp" : null;
    },
    [fetchConsents, resetConsent, sendOtp]
  );

  /** Continue in the consent dialog. Sends the OTP only if every required box is ticked. */
  const acceptConsents = useCallback(
    async (mobile: string): Promise<boolean> => {
      if (
        !consentSettings ||
        consentMobileRef.current !== mobile ||
        !areRequiredConsentsAccepted(consentSettings, consentChecks)
      ) {
        notify.warning("Please accept all required consents to continue.", {
          id: "consents-required",
        });
        return false;
      }
      return sendOtp(mobile);
    },
    [consentChecks, consentSettings, sendOtp]
  );

  /** Verifies the OTP and logs the user in. Returns `null` on error. */
  const verify = useCallback(
    async (mobile: string, digits: string[]): Promise<VerifyOtpResult | null> => {
      const otp = otpDigitsToNumber(digits);
      if (otp === null || !isValidMobile(mobile)) {
        notify.warning("Please enter the 4-digit OTP.", { id: "invalid-otp" });
        return null;
      }

      try {
        const result = await verifyOtpRequest({ mobile, otp });
        const session: AuthSession = {
          isAuthenticated: true,
          customer: result.customer,
          onboardingCompleted: result.onboarding_completed,
        };
        queryClient.setQueryData(queryKeys.auth.session(), session);
        // Pages may show different data once logged in.
        void queryClient.invalidateQueries({
          queryKey: queryKeys.subscription.all,
        });

        const name = result.customer.name;
        notify.success(
          result.isNewUser
            ? "Welcome to FactsScan! Your account has been created."
            : `Welcome back${name ? `, ${name}` : ""}!`,
          { id: "login-success" }
        );
        resetConsent();
        return result;
      } catch (err) {
        showError(err, "otp-verify-error");
        return null;
      }
    },
    [queryClient, resetConsent, verifyOtpRequest]
  );

  return {
    consentSettings,
    consentChecks,
    setConsentCheck,
    canAcceptConsents:
      consentSettings !== null &&
      areRequiredConsentsAccepted(consentSettings, consentChecks),
    start,
    acceptConsents,
    verify,
    reset: resetConsent,
    isRequestingOtp: isCheckingConsents || isSendingOtp,
    isVerifying,
  };
}

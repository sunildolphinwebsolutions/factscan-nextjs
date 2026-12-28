"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type ApiError,
  isForceLogoutError,
  normalizeApiError,
  queryKeys,
} from "@/lib/api";
import { notify } from "@/lib/notify";
import { loadRazorpay, RAZORPAY_THEME_COLOR } from "@/lib/razorpay";
import {
  createCheckoutSession,
  verifyPayment,
} from "@/services/subscription.service";
import type { AuthSession } from "@/types/auth";
import type {
  SubscriptionPlan,
  SubscriptionStatus,
  VerifyPaymentPayload,
} from "@/types/subscription";
import { useAuthModalStore } from "@/store/useAuthModalStore";
import { clearExpiredSession } from "./useLogout";
import { usePreventUnload } from "./usePreventUnload";

/**
 * idle        → ready, Continue enabled
 * creating    → POST create-checkout-session (+ loading Razorpay)
 * paying      → Razorpay popup open
 * verifying   → POST verify-payment (tab close is guarded)
 * processing  → verify did not confirm; backend webhooks will activate Pro
 * success     → Pro active
 * already_pro → backend answered 409
 */
export type CheckoutPhase =
  | "idle"
  | "creating"
  | "paying"
  | "verifying"
  | "processing"
  | "success"
  | "already_pro";

const PAYMENT_PROCESSING_MESSAGE =
  "We couldn't verify your payment yet. If money was deducted, Pro will be activated shortly or the amount will be refunded.";

function getProcessingMessage(error: ApiError): string {
  if (isForceLogoutError(error)) {
    return "Your payment is safe and Pro will be activated automatically. Please log in again to see it.";
  }
  switch (error.statusCode) {
    case 429:
      return "Your payment is being processed. Please refresh in a moment.";
    case 404:
      return "We couldn't match this payment to your account. Please contact FactsScan support.";
    case 500:
      return `${PAYMENT_PROCESSING_MESSAGE} If it doesn't, please contact FactsScan support.`;
    default:
      return PAYMENT_PROCESSING_MESSAGE;
  }
}

interface UseProCheckoutOptions {
  isAuthenticated: boolean;
}

export function useProCheckout({ isAuthenticated }: UseProCheckoutOptions) {
  const queryClient = useQueryClient();
  const [phase, setPhase] = useState<CheckoutPhase>("idle");
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(
    null
  );
  const [processingMessage, setProcessingMessage] = useState<string | null>(
    null
  );
  /** Persistent message shown in the summary box (e.g. 403 complete registration). */
  const [inlineError, setInlineError] = useState<string | null>(null);
  // Synchronous guard: state updates are async, refs stop double clicks immediately.
  const inFlightRef = useRef(false);

  usePreventUnload(phase === "verifying");

  const { mutateAsync: createSession } = useMutation({
    mutationFn: createCheckoutSession,
  });
  const { mutateAsync: verify } = useMutation({
    mutationFn: verifyPayment,
    // Doc: on 429 show "Processing…" and retry once after ~3 s.
    retry: (failureCount, error) =>
      failureCount < 1 && normalizeApiError(error).statusCode === 429,
    retryDelay: 3000,
  });

  const handleCreateError = useCallback(
    (err: unknown) => {
      const error = normalizeApiError(err);
      if (error.isCanceled) return;

      if (isForceLogoutError(error)) {
        notify.error("Your session has expired. Please log in again.", {
          id: "session-expired",
        });
        void clearExpiredSession(queryClient);
        return;
      }

      switch (error.statusCode) {
        case 403:
          // Decision: show the message only (no profile page yet; see AGENTS.md).
          setInlineError(error.message);
          return;
        case 409:
          setPhase("already_pro");
          return;
        case 422:
          notify.error(error.message);
          void queryClient.invalidateQueries({
            queryKey: queryKeys.subscription.plans(),
          });
          return;
        case 429:
          notify.info(error.message, { id: "checkout-in-progress" });
          return;
        default:
          notify.error(error.message, { id: "checkout-error" });
      }
    },
    [queryClient]
  );

  const handlePaymentSuccess = useCallback(
    async (response: VerifyPaymentPayload) => {
      setPhase("verifying");
      try {
        const status = await verify(response);
        setSubscription(status);
        setPhase("success");
        notify.success("Payment successful. Welcome to FactsScan Pro!");
      } catch (err) {
        // Never say "failed" after Razorpay's success handler: webhooks still activate Pro.
        setProcessingMessage(getProcessingMessage(normalizeApiError(err)));
        setPhase("processing");
      } finally {
        inFlightRef.current = false;
      }
    },
    [verify]
  );

  const openAuthModal = useAuthModalStore((s) => s.open);
  /** Latest `startCheckout`, so checkout can resume after login with fresh auth state. */
  const startCheckoutRef = useRef<(plan: SubscriptionPlan | null) => void>(
    () => {}
  );

  const startCheckout = useCallback(
    async (plan: SubscriptionPlan | null) => {
      if (inFlightRef.current) return;

      if (!plan) {
        setInlineError("Please select a subscription plan to continue.");
        return;
      }
      // The cache is updated the moment the OTP is verified, before this
      // component re-renders with the new `isAuthenticated`.
      const isLoggedIn =
        isAuthenticated ||
        queryClient.getQueryData<AuthSession>(queryKeys.auth.session())
          ?.isAuthenticated === true;
      if (!isLoggedIn) {
        notify.info("Please log in to continue with your Pro plan.", {
          id: "login-required",
        });
        // Continue with the same plan once the user has logged in.
        openAuthModal("login", () => void startCheckoutRef.current(plan));
        return;
      }

      inFlightRef.current = true;
      setInlineError(null);
      setPhase("creating");

      try {
        // Fetch the session and the script in parallel.
        const [session, Razorpay] = await Promise.all([
          createSession(plan.planId),
          loadRazorpay(),
        ]);

        let paymentCompleted = false;
        const razorpay = new Razorpay({
          // Backend-provided options, unchanged (key, subscription_id, name, description, prefill, notes).
          ...session.checkout,
          theme: { color: RAZORPAY_THEME_COLOR },
          handler: (response) => {
            paymentCompleted = true;
            void handlePaymentSuccess(response);
          },
          modal: {
            ondismiss: () => {
              if (paymentCompleted) return;
              inFlightRef.current = false;
              setPhase("idle");
            },
          },
        });

        // The popup stays open on failure so the user can retry inside it.
        razorpay.on("payment.failed", (response) => {
          notify.error(
            response.error?.description || "Payment failed. Please try again.",
            { id: "payment-failed" }
          );
        });

        setPhase("paying");
        razorpay.open();
      } catch (err) {
        inFlightRef.current = false;
        setPhase("idle");
        handleCreateError(err);
      }
    },
    [
      createSession,
      handleCreateError,
      handlePaymentSuccess,
      isAuthenticated,
      openAuthModal,
      queryClient,
    ]
  );

  useEffect(() => {
    startCheckoutRef.current = startCheckout;
  }, [startCheckout]);

  const reset = useCallback(() => {
    if (inFlightRef.current) return;
    setPhase("idle");
    setProcessingMessage(null);
    setInlineError(null);
  }, []);

  const clearInlineError = useCallback(() => setInlineError(null), []);

  return {
    phase,
    subscription,
    processingMessage,
    inlineError,
    isBusy: phase === "creating" || phase === "paying" || phase === "verifying",
    startCheckout,
    reset,
    clearInlineError,
  };
}

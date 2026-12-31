import { sortPlansByDisplayOrder } from "@/lib/subscription";
import { API_ENDPOINTS, apiGet, apiPost } from "@/lib/api";
import type {
  CheckoutRequestPayload,
  CheckoutSession,
  CurrentPlan,
  ProContent,
  SubscriptionHistory,
  SubscriptionPlan,
  SubscriptionStatus,
  VerifyPaymentPayload,
} from "@/types/subscription";

export const SUBSCRIPTION_ENDPOINTS = API_ENDPOINTS.subscription;

export async function getSubscriptionPlans(
  signal?: AbortSignal
): Promise<SubscriptionPlan[]> {
  const plans = await apiGet<SubscriptionPlan[]>(
    API_ENDPOINTS.subscription.plans,
    {
      signal,
      fallbackMessage: "Failed to load subscription plans.",
      validate: (data): data is SubscriptionPlan[] => Array.isArray(data),
    }
  );

  return sortPlansByDisplayOrder(plans);
}

export async function getProContent(signal?: AbortSignal): Promise<ProContent> {
  return apiGet<ProContent>(API_ENDPOINTS.subscription.proContent, {
    signal,
    fallbackMessage: "Failed to load Pro page content.",
    validate: (data): data is ProContent =>
      Boolean(data) && typeof data === "object" && !Array.isArray(data),
  });
}

/** Creates (or reuses) a Razorpay subscription checkout for the plan. Auth required. */
export async function createCheckoutSession(
  planId: number
): Promise<CheckoutSession> {
  const body: CheckoutRequestPayload = { plan_id: planId };
  return apiPost<CheckoutSession, CheckoutRequestPayload>(
    API_ENDPOINTS.subscription.createCheckoutSession,
    body,
    {
      fallbackMessage: "Could not start the payment. Please try again.",
      validate: (data): data is CheckoutSession =>
        Boolean(data) &&
        typeof data === "object" &&
        typeof (data as CheckoutSession).checkout?.subscription_id === "string",
    }
  );
}

/** Verifies Razorpay's success-handler values and activates Pro. Auth required. */
export async function verifyPayment(
  payload: VerifyPaymentPayload
): Promise<SubscriptionStatus> {
  return apiPost<SubscriptionStatus, VerifyPaymentPayload>(
    API_ENDPOINTS.subscription.verifyPayment,
    payload,
    { fallbackMessage: "We couldn't verify your payment." }
  );
}

/** Stops auto-renewal; Pro stays active until `expiryDate`. Auth required. */
export async function cancelSubscription(): Promise<SubscriptionStatus> {
  return apiPost<SubscriptionStatus>(API_ENDPOINTS.subscription.cancel, undefined, {
    fallbackMessage: "Could not cancel the subscription. Please try again.",
  });
}

/** The current plan, including free Pro access. Auth required. */
export async function getCurrentPlan(
  signal?: AbortSignal
): Promise<CurrentPlan> {
  return apiGet<CurrentPlan>(API_ENDPOINTS.subscription.currentPlan, {
    signal,
    fallbackMessage: "Failed to load your current plan.",
    validate: (data): data is CurrentPlan =>
      Boolean(data) &&
      typeof data === "object" &&
      typeof (data as CurrentPlan).is_premium === "boolean",
  });
}

/** The current plan and all payments, grouped by year. Auth required. */
export async function getSubscriptionHistory(
  signal?: AbortSignal
): Promise<SubscriptionHistory> {
  return apiGet<SubscriptionHistory>(API_ENDPOINTS.subscription.history, {
    signal,
    fallbackMessage: "Failed to load your subscription.",
    validate: (data): data is SubscriptionHistory =>
      Boolean(data) &&
      typeof data === "object" &&
      Array.isArray((data as SubscriptionHistory).payment_history),
  });
}

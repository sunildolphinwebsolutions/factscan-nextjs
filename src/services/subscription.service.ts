import { sortPlansByDisplayOrder } from "@/lib/subscription";
import { API_ENDPOINTS, apiGet } from "@/lib/api";
import type { ProContent, SubscriptionPlan } from "@/types/subscription";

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

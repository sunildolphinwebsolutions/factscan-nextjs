"use client";

import { useQuery } from "@tanstack/react-query";
import { normalizeApiError, queryKeys } from "@/lib/api";
import { getSubscriptionHistory } from "@/services/subscription.service";
import { useAuthSession } from "./useAuthSession";
import { retryUnlessExpired, useSessionErrors } from "./useSessionErrors";

/** The current plan and payment history (GET subscription/history). */
export function useSubscriptionHistory() {
  const { isAuthenticated, onboardingCompleted, customer } = useAuthSession();
  const { logOutIfExpired } = useSessionErrors();

  const query = useQuery({
    // Per customer: never show one customer's payments to the next one.
    queryKey: queryKeys.subscription.history(customer?.id ?? null),
    queryFn: ({ signal }) =>
      getSubscriptionHistory(signal).catch(logOutIfExpired),
    enabled: isAuthenticated && onboardingCompleted,
    // It also changes in the app, at checkout and with every renewal.
    staleTime: 0,
    retry: retryUnlessExpired,
  });

  return {
    history: query.data ?? null,
    error: query.error ? normalizeApiError(query.error).message : null,
    isFetching: query.isFetching,
    retry: query.refetch,
  };
}

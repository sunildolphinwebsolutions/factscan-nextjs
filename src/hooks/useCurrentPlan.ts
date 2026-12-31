"use client";

import { useQuery } from "@tanstack/react-query";
import { normalizeApiError, queryKeys } from "@/lib/api";
import { getCurrentPlan } from "@/services/subscription.service";
import { useAuthSession } from "./useAuthSession";
import { retryUnlessExpired, useSessionErrors } from "./useSessionErrors";

/**
 * The logged-in customer's current plan (GET subscription/current-plan).
 * `null` for guests, and when it could not be loaded.
 */
export function useCurrentPlan() {
  const session = useAuthSession();
  const { logOutIfExpired } = useSessionErrors();
  const enabled = session.isAuthenticated && session.onboardingCompleted;

  const query = useQuery({
    // Per customer: never show one customer's plan to the next one.
    queryKey: queryKeys.subscription.currentPlan(session.customer?.id ?? null),
    queryFn: ({ signal }) => getCurrentPlan(signal).catch(logOutIfExpired),
    enabled,
    // It also changes in the app and with every renewal.
    staleTime: 0,
    // The Pro page waits for this, so do not wait for a second timeout.
    retry: (failureCount, err) =>
      !normalizeApiError(err).isTimeout && retryUnlessExpired(failureCount, err),
  });

  return {
    currentPlan: enabled ? (query.data ?? null) : null,
    /** Known, failed, or not needed (guest): the page can be shown. */
    isReady: enabled
      ? !query.isPending
      : session.isLoaded || session.isError,
  };
}

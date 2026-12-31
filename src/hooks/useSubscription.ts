"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { normalizeApiError, queryKeys } from "@/lib/api";
import { getDefaultPlanId } from "@/lib/subscription";
import {
  getProContent,
  getSubscriptionPlans,
} from "@/services/subscription.service";
import type { ProContent, SubscriptionPlan } from "@/types/subscription";

export interface UseSubscriptionResult {
  plans: SubscriptionPlan[];
  content: ProContent | null;
  selectedPlanId: number | null;
  selectedPlan: SubscriptionPlan | null;
  isLoading: boolean;
  isPlansLoading: boolean;
  isContentLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  plansError: string | null;
  contentError: string | null;
  isNetworkError: boolean;
  selectPlan: (planId: number) => void;
  retry: () => Promise<void>;
}

const EMPTY_PLANS: SubscriptionPlan[] = [];

interface UseSubscriptionOptions {
  /** `false` until it is known whether the customer already has Pro. */
  enabled?: boolean;
  /** `false` when the plans are not shown, so they are not requested. */
  plansEnabled?: boolean;
}

/** Plans + Pro page content and the selected plan. Checkout lives in `useProCheckout`. */
export function useSubscription({
  enabled = true,
  plansEnabled = true,
}: UseSubscriptionOptions = {}): UseSubscriptionResult {
  const [selectedPlanIdState, setSelectedPlanIdState] = useState<number | null>(
    null
  );

  const plansQuery = useQuery({
    queryKey: queryKeys.subscription.plans(),
    queryFn: ({ signal }) => getSubscriptionPlans(signal),
    enabled: enabled && plansEnabled,
  });

  const contentQuery = useQuery({
    queryKey: queryKeys.subscription.proContent(),
    queryFn: ({ signal }) => getProContent(signal),
    enabled,
  });

  const plans = plansQuery.data ?? EMPTY_PLANS;
  const content = contentQuery.data ?? null;

  const normalizedPlansError = useMemo(() => {
    if (!plansQuery.error) return null;
    const normalized = normalizeApiError(plansQuery.error);
    return normalized.isCanceled ? null : normalized;
  }, [plansQuery.error]);

  const normalizedContentError = useMemo(() => {
    if (!contentQuery.error) return null;
    const normalized = normalizeApiError(contentQuery.error);
    return normalized.isCanceled ? null : normalized;
  }, [contentQuery.error]);

  const plansError = normalizedPlansError?.message ?? null;
  const contentError = normalizedContentError?.message ?? null;
  const isNetworkError = Boolean(
    normalizedPlansError?.isNetworkError ||
      normalizedPlansError?.isTimeout ||
      normalizedContentError?.isNetworkError ||
      normalizedContentError?.isTimeout
  );

  const selectedPlan = useMemo(() => {
    if (plans.length === 0) return null;
    if (selectedPlanIdState !== null) {
      const matched = plans.find((plan) => plan.planId === selectedPlanIdState);
      if (matched) return matched;
    }
    const defaultId = getDefaultPlanId(plans);
    return plans.find((plan) => plan.planId === defaultId) ?? plans[0] ?? null;
  }, [plans, selectedPlanIdState]);

  const selectedPlanId = selectedPlan?.planId ?? null;

  const selectPlan = useCallback((planId: number) => {
    setSelectedPlanIdState(planId);
  }, []);

  const retry = useCallback(async () => {
    await Promise.allSettled([
      plansEnabled ? plansQuery.refetch() : null,
      contentQuery.refetch(),
    ]);
  }, [plansEnabled, plansQuery, contentQuery]);

  return {
    plans,
    content,
    selectedPlanId,
    selectedPlan,
    isLoading: plansQuery.isLoading || contentQuery.isLoading,
    isPlansLoading: plansQuery.isLoading,
    isContentLoading: contentQuery.isLoading,
    isRefetching: plansQuery.isRefetching || contentQuery.isRefetching,
    error: plansError ?? contentError,
    plansError,
    contentError,
    isNetworkError,
    selectPlan,
    retry,
  };
}

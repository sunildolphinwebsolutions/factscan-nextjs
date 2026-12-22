"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useRef, useState } from "react";
import { normalizeApiError, queryKeys } from "@/lib/api";
import { buildCheckoutPayload, getDefaultPlanId } from "@/lib/subscription";
import {
  getProContent,
  getSubscriptionPlans,
} from "@/services/subscription.service";
import type {
  CheckoutRequestPayload,
  ProContent,
  SubscriptionPlan,
} from "@/types/subscription";

export interface UseSubscriptionOptions {
  onCheckout?: (
    payload: CheckoutRequestPayload,
    plan: SubscriptionPlan
  ) => Promise<void> | void;
}

export interface UseSubscriptionResult {
  plans: SubscriptionPlan[];
  content: ProContent | null;
  selectedPlanId: number | null;
  selectedPlan: SubscriptionPlan | null;
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  plansError: string | null;
  contentError: string | null;
  isNetworkError: boolean;
  selectPlan: (planId: number) => void;
  retry: () => Promise<void>;
  isCheckingOut: boolean;
  checkoutError: string | null;
  startCheckout: () => Promise<void>;
}

const EMPTY_PLANS: SubscriptionPlan[] = [];

export function useSubscription(
  options?: UseSubscriptionOptions
): UseSubscriptionResult {
  const onCheckout = options?.onCheckout;

  const [selectedPlanIdState, setSelectedPlanIdState] = useState<number | null>(
    null
  );
  const [isCheckingOut, setIsCheckingOut] = useState<boolean>(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const checkoutInFlightRef = useRef<boolean>(false);

  const plansQuery = useQuery({
    queryKey: queryKeys.subscription.plans(),
    queryFn: ({ signal }) => getSubscriptionPlans(signal),
  });

  const contentQuery = useQuery({
    queryKey: queryKeys.subscription.proContent(),
    queryFn: ({ signal }) => getProContent(signal),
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
    setCheckoutError(null);
  }, []);

  const retry = useCallback(async () => {
    setCheckoutError(null);
    await Promise.allSettled([plansQuery.refetch(), contentQuery.refetch()]);
  }, [plansQuery, contentQuery]);

  const startCheckout = useCallback(async () => {
    if (checkoutInFlightRef.current) return;

    if (!selectedPlan) {
      setCheckoutError("Please select a subscription plan to continue.");
      return;
    }

    checkoutInFlightRef.current = true;
    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const payload = buildCheckoutPayload(selectedPlan.planId);
      if (onCheckout) {
        await onCheckout(payload, selectedPlan);
      }
    } catch (err) {
      const normalized = normalizeApiError(err);
      setCheckoutError(normalized.message);
    } finally {
      checkoutInFlightRef.current = false;
      setIsCheckingOut(false);
    }
  }, [onCheckout, selectedPlan]);

  return {
    plans,
    content,
    selectedPlanId,
    selectedPlan,
    isLoading: plansQuery.isLoading || contentQuery.isLoading,
    isRefetching: plansQuery.isRefetching || contentQuery.isRefetching,
    error: plansError ?? contentError,
    plansError,
    contentError,
    isNetworkError,
    selectPlan,
    retry,
    isCheckingOut,
    checkoutError,
    startCheckout,
  };
}

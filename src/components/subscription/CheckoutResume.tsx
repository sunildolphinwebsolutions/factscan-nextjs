"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { CHECKOUT_PARAM } from "@/lib/checkoutResume";
import type { SubscriptionPlan } from "@/types/subscription";

interface CheckoutResumeProps {
  plans: SubscriptionPlan[];
  isAuthenticated: boolean;
  onSelectPlan: (planId: number) => void;
  onCheckout: (plan: SubscriptionPlan) => void;
}

/**
 * Continues a checkout that was interrupted by login (`?checkout=<planId>`).
 * A guest who went back without logging in only gets the plan selected again.
 * Render it once the plans and the session are known, inside Suspense.
 */
export default function CheckoutResume({
  plans,
  isAuthenticated,
  onSelectPlan,
  onCheckout,
}: CheckoutResumeProps) {
  const planId = useSearchParams().get(CHECKOUT_PARAM);

  useEffect(() => {
    if (planId === null) return;
    // Once only: a reload or "Back" must not open the payment again.
    window.history.replaceState(null, "", window.location.pathname);

    const plan = plans.find((item) => String(item.planId) === planId);
    if (!plan) return;
    onSelectPlan(plan.planId);
    if (isAuthenticated) onCheckout(plan);
  }, [planId, plans, isAuthenticated, onSelectPlan, onCheckout]);

  return null;
}

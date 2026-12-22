"use client";

import { useCallback, useState } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import type {
  CheckoutRequestPayload,
  SubscriptionPlan,
} from "@/types/subscription";
import BenefitsTable from "./BenefitsTable";
import PlanSelector from "./PlanSelector";
import PlanSummary from "./PlanSummary";
import ProHero from "./ProHero";
import ProHighlights from "./ProHighlights";
import { AlertCircleIcon, RefreshIcon } from "./SubscriptionIcons";
import SubscriptionSkeleton from "./SubscriptionSkeleton";

interface SubscriptionPageClientProps {
  onCheckout?: (
    payload: CheckoutRequestPayload,
    plan: SubscriptionPlan
  ) => Promise<void> | void;
}

export default function SubscriptionPageClient({
  onCheckout,
}: SubscriptionPageClientProps) {
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const handleCheckout = useCallback(
    async (payload: CheckoutRequestPayload, plan: SubscriptionPlan) => {
      if (onCheckout) {
        await onCheckout(payload, plan);
        return;
      }

      setCheckoutNotice(
        `Selected ${plan.title} (${plan.price}) — ready for checkout with plan_id: ${payload.plan_id}.`
      );
    },
    [onCheckout]
  );

  const {
    plans,
    content,
    selectedPlanId,
    selectedPlan,
    isLoading,
    isRefetching,
    error,
    plansError,
    contentError,
    isNetworkError,
    selectPlan,
    retry,
    isCheckingOut,
    checkoutError,
    startCheckout,
  } = useSubscription({ onCheckout: handleCheckout });

  const handleSelectPlan = useCallback(
    (planId: number) => {
      setCheckoutNotice(null);
      selectPlan(planId);
    },
    [selectPlan]
  );

  const handleRetry = useCallback(() => {
    setCheckoutNotice(null);
    void retry();
  }, [retry]);

  if (isLoading) {
    return <SubscriptionSkeleton />;
  }

  const bothFailed = Boolean(plansError) && Boolean(contentError);

  if (bothFailed || (!content && plans.length === 0)) {
    return (
      <div className="min-h-screen bg-[#fafbf9] text-[#111827]">
        <main className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
          <div
            role="alert"
            className="max-w-lg mx-auto rounded-[24px] bg-white border border-[#e5e7eb] p-8 text-center shadow-sm"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
              <AlertCircleIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-[#111827]">
              {isNetworkError
                ? "Connection Problem"
                : "Unable to Load Subscription Plans"}
            </h1>
            <p className="mt-2 text-sm text-[#4b5563] leading-relaxed">
              {error || "Please try again in a moment."}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              disabled={isRefetching}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60 cursor-pointer"
              style={{
                background: "linear-gradient(160deg, #00B249, #00843A)",
              }}
            >
              <RefreshIcon
                className={`w-4 h-4 ${isRefetching ? "animate-spin" : ""}`}
              />
              {isRefetching ? "Retrying..." : "Try Again"}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafbf9] text-[#111827]">
      <main className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
        {contentError && !plansError && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]"
          >
            <span>{contentError}</span>
            <button
              type="button"
              onClick={handleRetry}
              disabled={isRefetching}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#92400e] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#78350f] disabled:opacity-60 cursor-pointer"
            >
              <RefreshIcon
                className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`}
              />
              {isRefetching ? "Retrying..." : "Retry"}
            </button>
          </div>
        )}

        {content?.hero && <ProHero hero={content.hero} />}

        <section
          aria-labelledby={content?.choose_plan ? "choose-plan-heading" : undefined}
          aria-label={!content?.choose_plan ? "Subscription plans" : undefined}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start mb-12 sm:mb-14"
        >
          <PlanSelector
            heading={content?.choose_plan}
            plans={plans}
            selectedPlanId={selectedPlanId}
            onSelectPlan={handleSelectPlan}
            error={plansError}
            isRetrying={isRefetching}
            onRetry={handleRetry}
          />

          <PlanSummary
            summary={content?.summary ?? null}
            selectedPlan={selectedPlan}
            isCheckingOut={isCheckingOut}
            checkoutError={checkoutError}
            checkoutNotice={checkoutNotice}
            onCheckout={() => void startCheckout()}
          />
        </section>

        {content?.highlights && (
          <ProHighlights highlights={content.highlights} />
        )}

        {content?.benefits && <BenefitsTable benefits={content.benefits} />}
      </main>
    </div>
  );
}

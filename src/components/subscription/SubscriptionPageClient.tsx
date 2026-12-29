"use client";

import { Suspense, useCallback, useState } from "react";
import { useAuthSession } from "@/hooks/useAuthSession";
import { type CheckoutPhase, useProCheckout } from "@/hooks/useProCheckout";
import { useSubscription } from "@/hooks/useSubscription";
import type { SubscriptionStatus } from "@/types/subscription";
import BenefitsTable from "./BenefitsTable";
import CancelSubscriptionPanel from "./CancelSubscriptionPanel";
import CheckoutResume from "./CheckoutResume";
import CheckoutResultCard, {
  type CheckoutResultVariant,
} from "./CheckoutResultCard";
import PlanSelector from "./PlanSelector";
import PlanSummary from "./PlanSummary";
import ProHero from "./ProHero";
import ProHighlights from "./ProHighlights";
import RazorpayScript from "./RazorpayScript";
import { AlertCircleIcon, RefreshIcon } from "./SubscriptionIcons";
import SubscriptionSkeleton from "./SubscriptionSkeleton";

const RESULT_PHASES: ReadonlySet<CheckoutPhase> = new Set([
  "verifying",
  "processing",
  "success",
  "already_pro",
]);

export default function SubscriptionPageClient() {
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
  } = useSubscription();

  const { isAuthenticated, isLoaded: isSessionLoaded } = useAuthSession();
  const checkout = useProCheckout({ isAuthenticated });
  const { startCheckout, clearInlineError } = checkout;
  const [cancelledStatus, setCancelledStatus] =
    useState<SubscriptionStatus | null>(null);

  const handleSelectPlan = useCallback(
    (planId: number) => {
      clearInlineError();
      selectPlan(planId);
    },
    [clearInlineError, selectPlan]
  );

  const handleRetry = useCallback(() => {
    void retry();
  }, [retry]);

  const handleCheckout = useCallback(() => {
    void startCheckout(selectedPlan);
  }, [selectedPlan, startCheckout]);

  const resultVariant: CheckoutResultVariant | null = cancelledStatus
    ? "cancelled"
    : RESULT_PHASES.has(checkout.phase)
      ? (checkout.phase as CheckoutResultVariant)
      : null;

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
      <RazorpayScript />
      {isSessionLoaded && plans.length > 0 && (
        <Suspense fallback={null}>
          <CheckoutResume
            plans={plans}
            isAuthenticated={isAuthenticated}
            onSelectPlan={handleSelectPlan}
            onCheckout={startCheckout}
          />
        </Suspense>
      )}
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

          {resultVariant ? (
            <CheckoutResultCard
              variant={resultVariant}
              subscription={cancelledStatus ?? checkout.subscription}
              message={
                resultVariant === "processing" ? checkout.processingMessage : null
              }
              onBack={
                resultVariant === "processing" || resultVariant === "already_pro"
                  ? checkout.reset
                  : undefined
              }
            />
          ) : (
            <PlanSummary
              summary={content?.summary ?? null}
              selectedPlan={selectedPlan}
              isCheckingOut={checkout.isBusy}
              checkoutError={checkout.inlineError}
              onCheckout={handleCheckout}
            />
          )}
        </section>

        {/* TEMPORARY (see AGENTS.md): move to the account page later. */}
        {isAuthenticated && !cancelledStatus && (
          <CancelSubscriptionPanel
            expiryDate={checkout.subscription?.expiryDate}
            onCancelled={setCancelledStatus}
          />
        )}

        {content?.highlights && (
          <ProHighlights highlights={content.highlights} />
        )}

        {content?.benefits && <BenefitsTable benefits={content.benefits} />}
      </main>
    </div>
  );
}

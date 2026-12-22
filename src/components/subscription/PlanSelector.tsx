"use client";

import type { ChoosePlanContent, SubscriptionPlan } from "@/types/subscription";
import PlanCard from "./PlanCard";
import { RefreshIcon } from "./SubscriptionIcons";

interface PlanSelectorProps {
  heading?: ChoosePlanContent | null;
  plans: SubscriptionPlan[];
  selectedPlanId: number | null;
  onSelectPlan: (planId: number) => void;
  error?: string | null;
  isRetrying?: boolean;
  onRetry?: () => void;
}

export default function PlanSelector({
  heading,
  plans,
  selectedPlanId,
  onSelectPlan,
  error,
  isRetrying = false,
  onRetry,
}: PlanSelectorProps) {
  return (
    <div className="lg:col-span-7">
      {heading && (
        <div className="mb-4">
          <h2
            id="choose-plan-heading"
            className="text-2xl sm:text-[28px] font-extrabold tracking-tight"
            style={{ color: "var(--fs-green-heading, #0d5e33)" }}
          >
            {heading.title}
          </h2>
          {heading.subtitle && (
            <p className="text-sm text-[#4b5563] mt-1">{heading.subtitle}</p>
          )}
        </div>
      )}

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#fecaca] bg-[#fef2f2] p-6 text-center"
        >
          <p className="text-sm font-semibold text-[#991b1b]">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isRetrying}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#00843A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#006D30] disabled:opacity-60 cursor-pointer"
            >
              <RefreshIcon
                className={`w-4 h-4 ${isRetrying ? "animate-spin" : ""}`}
              />
              {isRetrying ? "Retrying..." : "Retry"}
            </button>
          )}
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center">
          <p className="text-base font-bold text-[#111827]">
            No subscription plans available
          </p>
          <p className="mt-1.5 text-sm text-[#4b5563]">
            Please check back shortly or try refreshing the page.
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isRetrying}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#00B249] bg-[#edfbf2] px-5 py-2.5 text-sm font-bold text-[#0d5e33] transition hover:bg-[#dcf7e6] disabled:opacity-60 cursor-pointer"
            >
              <RefreshIcon
                className={`w-4 h-4 ${isRetrying ? "animate-spin" : ""}`}
              />
              {isRetrying ? "Refreshing..." : "Refresh plans"}
            </button>
          )}
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label={heading?.title || "Subscription plans"}
          className="space-y-3"
        >
          {plans.map((plan) => (
            <PlanCard
              key={plan.planId}
              plan={plan}
              isSelected={plan.planId === selectedPlanId}
              onSelect={onSelectPlan}
            />
          ))}
        </div>
      )}
    </div>
  );
}

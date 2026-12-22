"use client";

import { useEffect, useMemo, useState } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import type { BenefitRow } from "@/types/subscription";

function isProBenefitIncluded(row: BenefitRow): boolean {
  if (row.pro?.type === "icon") {
    return row.pro.value === "check";
  }
  return Boolean(row.pro?.text?.trim());
}

export default function ProPlanSection() {
  const {
    plans,
    content,
    selectedPlanId,
    selectedPlan,
    isLoading,
    isRefetching,
    plansError,
    selectPlan,
    retry,
  } = useSubscription();

  const [toast, setToast] = useState<string | null>(null);

  const proBenefits = useMemo(() => {
    const rows = content?.benefits?.rows;
    if (!Array.isArray(rows) || rows.length === 0) return [];
    return rows.filter(isProBenefitIncluded).map((row) => row.feature);
  }, [content?.benefits?.rows]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const badgeLabel = content?.summary?.plan_prefix ?? "FactsScan Pro";
  const heading = content?.choose_plan?.title ?? "Choose your plan";
  const subtitle = content?.choose_plan?.subtitle ?? null;

  return (
    <section
      id="pro"
      className="w-full bg-[#FEF9DC] px-4 py-16 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto grid max-w-[1206px] grid-cols-1 items-center gap-10 lg:grid-cols-[420px_1fr] lg:gap-12 xl:grid-cols-[520px_1fr]">
        {/* Left Column: Pro Mascot Holding Phone */}
        <div className="flex justify-center">
          <img
            src="/pro-lemon-mascot.png"
            alt="The FactsScan lemon mascot wearing a crown and holding a phone with subscription plans"
            className="w-full max-w-[280px] object-contain drop-shadow-[0_24px_38px_rgba(20,38,27,0.12)] sm:max-w-[380px] lg:max-w-[520px]"
          />
        </div>

        {/* Right Column: Plan Selector & Benefits */}
        <div>
          <span className="inline-block rounded-full bg-[#E1F3E7] px-3.5 py-1.5 text-xs font-bold text-[#0A5C2B]">
            {badgeLabel}
          </span>

          <h2 className="fs-h2-section mt-4 text-[#0A5C2B]">{heading}</h2>

          {subtitle && (
            <p className="fs-p-lead mt-3 text-[#4A5E52]">{subtitle}</p>
          )}

          {/* Loading State */}
          {isLoading && (
            <div aria-busy="true" aria-label="Loading subscription plans">
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-3">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-[96px] animate-pulse rounded-2xl border-[2px] border-[#E5E3D4] bg-white/70"
                  />
                ))}
              </div>
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-6 animate-pulse rounded-full bg-white/60"
                  />
                ))}
              </div>
              <div className="mt-[22px] h-[98px] animate-pulse rounded-[22px] border border-[#EDE6C8] bg-white/70" />
            </div>
          )}

          {/* Error State */}
          {!isLoading && plansError && plans.length === 0 && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-[#E5E3D4] bg-white p-6 text-center shadow-xs"
            >
              <p className="text-sm font-semibold text-[#14261B]">
                Unable to load subscription plans right now.
              </p>
              <p className="mt-1 text-xs text-[#5A7063]">{plansError}</p>
              <button
                type="button"
                onClick={() => void retry()}
                disabled={isRefetching}
                className="mt-4 inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full bg-[#00843A] px-6 text-sm font-bold text-white transition hover:bg-[#006D30] disabled:opacity-60"
              >
                {isRefetching ? "Retrying..." : "Try Again"}
              </button>
            </div>
          )}

          {/* Live Plans & Benefits */}
          {!isLoading && plans.length > 0 && (
            <>
              <div
                className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-3"
                role="radiogroup"
                aria-label="Subscription plans"
              >
                {plans.map((plan) => {
                  const isSelected = plan.planId === selectedPlanId;
                  const badgeText =
                    plan.badge || (plan.isPopular ? "Most Popular" : null);

                  return (
                    <button
                      key={plan.planId}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => selectPlan(plan.planId)}
                      className={`relative cursor-pointer rounded-2xl border-[2px] px-3.5 py-3.5 text-left transition-colors duration-200 sm:px-[18px] sm:py-[16px] ${
                        isSelected
                          ? "border-[#00A651] bg-[#F2FBF5] shadow-[0_6px_18px_rgba(0,166,81,0.12)]"
                          : "border-[#E5E3D4] bg-white hover:border-[#00A651]/50"
                      }`}
                    >
                      {badgeText && (
                        <span className="absolute -top-2.5 left-3 rounded-full bg-[#00843A] px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs sm:left-4 sm:px-2.5 sm:text-[11px]">
                          {badgeText}
                        </span>
                      )}

                      <div className="text-[13.5px] font-bold text-[#14261B] sm:text-[14.5px]">
                        {plan.title}
                      </div>
                      {plan.strikePrice && (
                        <div className="mt-1 text-xs font-medium tabular-nums text-[#6B7F73] line-through">
                          {plan.strikePrice}
                        </div>
                      )}
                      <div className="mt-0.5 text-xl font-extrabold leading-tight tabular-nums text-[#14261B] sm:text-[22px]">
                        {plan.price}
                      </div>
                    </button>
                  );
                })}
              </div>

              {proBenefits.length > 0 && (
                <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {proBenefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-2.5 text-[14.5px] font-medium text-[#14261B] sm:text-[15.36px]"
                    >
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00843A] text-[11px] font-bold text-white"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              )}

              {selectedPlan && (
                <div className="mt-[22px] flex flex-col items-stretch justify-between gap-4 rounded-[22px] border border-[#EDE6C8] bg-white p-4 shadow-[0_10px_28px_rgba(20,38,27,0.06)] sm:min-h-[98px] sm:flex-row sm:items-center sm:py-[14px] sm:pr-[16px] sm:pl-[22px]">
                  <div>
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-2xl font-extrabold leading-none text-[#14261B] sm:text-[28px]">
                        {selectedPlan.price}
                      </span>
                      {selectedPlan.strikePrice && (
                        <span className="text-sm font-medium text-[#6B7F73] line-through sm:text-[16px]">
                          {selectedPlan.strikePrice}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-[13px] font-medium text-[#5A7063] sm:text-[13.5px]">
                      {content?.summary?.trust_text ??
                        "Amount to pay, in the app"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        `Selected ${selectedPlan.title} plan (${selectedPlan.price}) — open FactsScan app to subscribe`
                      )
                    }
                    className="h-[46px] w-full cursor-pointer rounded-full bg-[#00843A] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#006D30] sm:h-[50px] sm:w-auto sm:px-7 sm:text-[15.5px]"
                  >
                    Get Pro in the app
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl bg-[#111827] px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg sm:bottom-6 sm:rounded-full sm:px-5">
          {toast}
        </div>
      )}
    </section>
  );
}

"use client";

import type { SubscriptionPlan } from "@/types/subscription";
import { CheckIcon } from "./SubscriptionIcons";

interface PlanCardProps {
  plan: SubscriptionPlan;
  isSelected: boolean;
  onSelect: (planId: number) => void;
}

export default function PlanCard({ plan, isSelected, onSelect }: PlanCardProps) {
  const hasPerMonth = Boolean(plan.pricePerMonthLabel?.trim());
  const hasDiscount = Boolean(plan.discountLabel?.trim());

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      data-popular={plan.isPopular ? "true" : undefined}
      onClick={() => onSelect(plan.planId)}
      className={`w-full flex items-center justify-between gap-4 rounded-2xl border-2 px-4 py-4 sm:px-6 sm:py-5 text-left transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B249] focus-visible:ring-offset-2 ${
        isSelected
          ? "bg-[#edfbf2] border-[#00B249] shadow-[0_8px_24px_rgba(0,178,73,0.12)]"
          : "bg-white border-[#e5e7eb] hover:border-[#00B249]/50"
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <span
          aria-hidden="true"
          className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border transition-colors ${
            isSelected
              ? "bg-[#00B249] border-[#00B249] text-white"
              : "border-[#d1d5db] bg-white"
          }`}
        >
          {isSelected && <CheckIcon className="w-3 h-3" />}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base sm:text-[17px] font-bold text-[#111827]">
              {plan.title}
            </span>
            {plan.badge && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#fef0a6] text-[#7d3106] text-[11px] font-bold">
                {plan.badge}
              </span>
            )}
          </div>

          {(hasPerMonth || hasDiscount) && (
            <p className="text-xs sm:text-sm text-[#4b5563] mt-0.5">
              {hasPerMonth && <span>{plan.pricePerMonthLabel}</span>}
              {hasPerMonth && hasDiscount && <span> · </span>}
              {hasDiscount && (
                <span className="font-semibold text-[#0d6e3d]">
                  {plan.discountLabel}
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        {plan.strikePrice && (
          <div className="text-xs text-[#6b7280] line-through font-medium">
            {plan.strikePrice}
          </div>
        )}
        <div
          className="text-xl sm:text-2xl font-extrabold tracking-tight"
          style={{ color: "var(--fs-green-heading, #0d5e33)" }}
        >
          {plan.price}
        </div>
      </div>
    </button>
  );
}

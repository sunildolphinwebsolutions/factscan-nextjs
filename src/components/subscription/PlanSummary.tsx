"use client";

import {
  buildCtaText,
  formatCurrencyAmount,
  formatDisplayPrice,
} from "@/lib/subscription";
import type { SubscriptionPlan, SummaryContent } from "@/types/subscription";
import { ArrowRightIcon, ShieldIcon } from "./SubscriptionIcons";

interface PlanSummaryProps {
  summary: SummaryContent | null;
  selectedPlan: SubscriptionPlan | null;
  isCheckingOut?: boolean;
  checkoutError?: string | null;
  checkoutNotice?: string | null;
  onCheckout: () => void;
}

export default function PlanSummary({
  summary,
  selectedPlan,
  isCheckingOut = false,
  checkoutError,
  checkoutNotice,
  onCheckout,
}: PlanSummaryProps) {
  if (!selectedPlan) {
    return (
      <div className="lg:col-span-5 lg:sticky lg:top-32">
        <div className="rounded-2xl bg-white border border-[#e5e7eb] p-5 sm:p-6 shadow-sm text-center">
          <p className="text-sm font-semibold text-[#4b5563]">
            Select a plan to view your summary.
          </p>
        </div>
      </div>
    );
  }

  const label = summary?.label ?? "Selected Plan";
  const planPrefix = summary?.plan_prefix ?? "FactsScan Pro";
  const priceLabel = summary?.price_label ?? "Plan price";
  const discountLabel = summary?.discount_label ?? "Pro discount";
  const totalLabel = summary?.total_label ?? "Total";
  const trustText = summary?.trust_text ?? null;

  const formattedStrikePrice = formatDisplayPrice(selectedPlan.strikePrice);
  const formattedTotalPrice =
    formatDisplayPrice(selectedPlan.price) ?? selectedPlan.price;
  const hasSavings =
    typeof selectedPlan.savingsAmount === "number" &&
    Number.isFinite(selectedPlan.savingsAmount) &&
    selectedPlan.savingsAmount > 0;

  const ctaText = buildCtaText(summary?.cta, selectedPlan);

  return (
    <div className="lg:col-span-5 lg:sticky lg:top-32">
      <div className="rounded-2xl bg-white border border-[#e5e7eb] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e5e7eb]">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6b7280]">
              {label}
            </p>
            <p className="text-lg font-extrabold text-[#111827] mt-0.5 truncate">
              {planPrefix} · {selectedPlan.title}
            </p>
          </div>
          {selectedPlan.discountLabel && (
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#e8f5ec] text-[#0d5e33] text-xs font-bold">
              {selectedPlan.discountLabel}
            </span>
          )}
        </div>

        <div className="py-4 space-y-2.5 text-sm border-b border-[#e5e7eb]">
          {formattedStrikePrice && (
            <div className="flex justify-between text-[#4b5563]">
              <span>{priceLabel}</span>
              <span className="line-through">{formattedStrikePrice}</span>
            </div>
          )}

          {hasSavings && (
            <div className="flex justify-between text-[#0d6e3d] font-medium">
              <span>{discountLabel}</span>
              <span>-{formatCurrencyAmount(selectedPlan.savingsAmount!)}</span>
            </div>
          )}

          <div className="flex justify-between items-baseline pt-2 text-[#111827]">
            <span className="font-bold">{totalLabel}</span>
            <span
              className="text-2xl font-extrabold tracking-tight"
              style={{ color: "var(--fs-green-heading, #0d5e33)" }}
            >
              {formattedTotalPrice}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCheckout}
          disabled={!selectedPlan || isCheckingOut}
          className="group mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,132,58,0.28)] hover:brightness-105 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer"
          style={{
            background: "linear-gradient(160deg, #00B249, #00843A)",
          }}
        >
          <span>{isCheckingOut ? "Processing..." : ctaText}</span>
          {!isCheckingOut && (
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          )}
        </button>

        {checkoutError && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] px-3 py-2 text-xs font-medium text-[#991b1b]"
          >
            {checkoutError}
          </p>
        )}

        {checkoutNotice && !checkoutError && (
          <p
            role="status"
            className="mt-3 rounded-xl bg-[#edfbf2] border border-[#bbf7d0] px-3 py-2 text-xs font-medium text-[#0d5e33]"
          >
            {checkoutNotice}
          </p>
        )}

        {trustText && (
          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#6b7280] text-center">
            <ShieldIcon className="w-4 h-4 shrink-0 text-[#0d6e3d]" />
            <span>{trustText}</span>
          </div>
        )}
      </div>
    </div>
  );
}

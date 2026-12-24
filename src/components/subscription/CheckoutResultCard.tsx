"use client";

import type { ReactNode } from "react";
import Spinner from "@/components/common/Spinner";
import type { SubscriptionStatus } from "@/types/subscription";
import { AlertCircleIcon, CheckIcon, SparklesIcon } from "./SubscriptionIcons";

export type CheckoutResultVariant =
  | "verifying"
  | "processing"
  | "success"
  | "already_pro"
  | "cancelled";

interface CheckoutResultCardProps {
  variant: CheckoutResultVariant;
  subscription?: SubscriptionStatus | null;
  /** Overrides the default body text (used for the "processing" reasons). */
  message?: string | null;
  onBack?: () => void;
}

interface VariantContent {
  icon: ReactNode;
  iconWrapClass: string;
  title: string;
  body: string;
  live?: "polite" | "assertive";
}

function getContent(
  variant: CheckoutResultVariant,
  subscription: SubscriptionStatus | null | undefined
): VariantContent {
  const planTitle = subscription?.plan.title;
  const expiry = subscription?.expiryDate;

  switch (variant) {
    case "verifying":
      return {
        icon: <Spinner className="w-6 h-6" label="Confirming your payment" />,
        iconWrapClass: "bg-[#edfbf2] text-[#00843A]",
        title: "Confirming your payment…",
        body: "This takes a few seconds. Please don't close or refresh this page.",
        live: "assertive",
      };
    case "processing":
      return {
        icon: <AlertCircleIcon className="w-6 h-6" />,
        iconWrapClass: "bg-[#fffbeb] text-[#d97706]",
        title: "Your payment is processing",
        body: "If money was deducted, Pro will be activated shortly or the amount will be refunded.",
        live: "polite",
      };
    case "success":
      return {
        icon: <CheckIcon className="w-6 h-6" />,
        iconWrapClass: "bg-[#edfbf2] text-[#00843A]",
        title: planTitle ? `FactsScan Pro · ${planTitle}` : "You're now Pro!",
        body: expiry ? `Pro active until ${expiry}.` : "Your Pro subscription is active.",
        live: "polite",
      };
    case "already_pro":
      return {
        icon: <SparklesIcon className="w-6 h-6" />,
        iconWrapClass: "bg-[#edfbf2] text-[#00843A]",
        title: "You're already a Pro member",
        body: "Your FactsScan Pro subscription is active. No need to buy it again.",
        live: "polite",
      };
    case "cancelled":
      return {
        icon: <CheckIcon className="w-6 h-6" />,
        iconWrapClass: "bg-[#f3f4f6] text-[#374151]",
        title: "Auto-renew off",
        body: expiry
          ? `Pro until ${expiry}. You won't be charged again.`
          : "Your subscription won't renew. Pro stays active until the end of the current period.",
        live: "polite",
      };
  }
}

/** Replaces the "Selected Plan" box with the checkout result (same page, no redirect). */
export default function CheckoutResultCard({
  variant,
  subscription,
  message,
  onBack,
}: CheckoutResultCardProps) {
  const content = getContent(variant, subscription);

  return (
    <div className="lg:col-span-5 lg:sticky lg:top-32">
      <div
        aria-live={content.live}
        className="rounded-2xl bg-white border border-[#e5e7eb] p-6 sm:p-7 shadow-sm text-center"
      >
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${content.iconWrapClass}`}
        >
          {content.icon}
        </div>
        <h2 className="text-lg font-extrabold text-[#111827]">{content.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
          {message ?? content.body}
        </p>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#e5e7eb] px-5 py-2.5 text-sm font-bold text-[#374151] transition hover:bg-[#f9fafb]"
          >
            Back to plans
          </button>
        )}
      </div>
    </div>
  );
}

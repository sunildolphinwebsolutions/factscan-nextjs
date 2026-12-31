"use client";

import Link from "next/link";
import { useState } from "react";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useCancelSubscription } from "@/hooks/useCancelSubscription";
import { ROUTES } from "@/lib/routes";
import type { CurrentPlan } from "@/types/subscription";
import OtherPlatformsNote from "@/components/subscription/OtherPlatformsNote";
import { getPlatformLabel, splitDateTime } from "@/lib/subscriptionDisplay";
import StatusChip from "./StatusChip";

const WEBSITE_PLATFORM = "web";

export default function CurrentPlanCard({
  current,
}: {
  /** `null` when the customer has never had a plan. */
  current: CurrentPlan | null;
}) {
  const plan = current?.plan ?? null;
  const isWebsitePlan = current?.platform === WEBSITE_PLATFORM;
  const showBuyButton = current?.actions.show_buy_button ?? true;

  const facts: [label: string, value: string][] = [];
  if (current && plan) {
    if (plan.price) facts.push(["Price", plan.price]);
    if (current.platform) {
      facts.push([
        plan.is_free ? "Added through" : "Bought through",
        getPlatformLabel(current.platform),
      ]);
    }
    if (current.purchase_date) {
      facts.push(["Started", splitDateTime(current.purchase_date).date]);
    }
    if (current.next_billing_date) {
      facts.push(["Next payment", splitDateTime(current.next_billing_date).date]);
    }
    facts.push(["Auto-renewal", current.auto_renewing ? "On" : "Off"]);
  }

  return (
    <section
      aria-labelledby="current-plan-heading"
      className="overflow-hidden rounded-[18px] border-[1.5px] border-[#E3E9E5] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-[18px] p-[22px]">
        <div className="min-w-0 flex-[1_1_260px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="current-plan-heading"
              className="text-[20px] leading-7 font-extrabold"
            >
              {plan?.title ??
                (current?.is_premium ? "FactsScan Pro" : "No Pro plan yet")}
            </h2>
            {current && (plan || current.is_premium) && (
              <StatusChip status={current.state} />
            )}
          </div>
          <p className="mt-1.5 text-[14.5px] leading-[22px] font-medium text-[#4B5A51]">
            {current?.message ??
              (plan ? null : "Choose a plan to get FactsScan Pro.")}
          </p>
          {/* Only website subscriptions can be cancelled here. */}
          {current?.auto_renewing && current.platform && !isWebsitePlan && (
            <p className="mt-1 text-[14.5px] leading-[22px] font-medium text-[#4B5A51]">
              To cancel, open your subscriptions in{" "}
              {getPlatformLabel(current.platform)}.
            </p>
          )}
          {current && (
            <OtherPlatformsNote platforms={current.other_active_platforms} />
          )}
        </div>

        {showBuyButton && (
          <Link
            href={ROUTES.plans}
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#007A37] px-5 text-[14.5px] font-bold text-white transition hover:bg-[#00662E] focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none"
          >
            Choose a plan
          </Link>
        )}
        {current?.actions.show_cancel_button && isWebsitePlan && (
          <CancelButton expiryDate={current.expiry_date} />
        )}
      </div>

      {facts.length > 0 && (
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-4 border-t border-[#E3E9E5] bg-[#F5FAF7] px-[22px] pt-4 pb-[18px]">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[13px] font-medium text-[#55695D]">{label}</dt>
              <dd className="mt-[3px] text-[14.5px] font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function CancelButton({ expiryDate }: { expiryDate: string | null }) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { cancel, isCancelling } = useCancelSubscription();

  return (
    <>
      <button
        type="button"
        onClick={() => setIsConfirmOpen(true)}
        disabled={isCancelling}
        className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-[#F3C4C4] px-5 text-[14.5px] font-bold text-[#B91C1C] transition hover:bg-[#FEF2F2] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancel subscription
      </button>
      <ConfirmDialog
        open={isConfirmOpen}
        tone="danger"
        title="Cancel auto-renewal?"
        description={
          expiryDate
            ? `You keep Pro until ${expiryDate}.`
            : "You keep Pro until the end of your current billing period."
        }
        confirmLabel="Cancel auto-renewal"
        cancelLabel="Keep subscription"
        isConfirming={isCancelling}
        onConfirm={() => cancel(() => setIsConfirmOpen(false))}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}

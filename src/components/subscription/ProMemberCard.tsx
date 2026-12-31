"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ROUTES } from "@/lib/routes";
import {
  formatStatus,
  getPlatformLabel,
  getRemainingTime,
  splitDateTime,
} from "@/lib/subscriptionDisplay";
import type { CurrentPlan } from "@/types/subscription";
import OtherPlatformsNote from "./OtherPlatformsNote";

const CHIP_COLORS: Record<string, string> = {
  active: "bg-[#FFC800]",
  cancelled: "bg-[#E5E7EB]",
};
/** Payment problems and paused plans. */
const ATTENTION_CHIP_COLOR = "bg-[#FFD0C2]";

const BUTTON =
  "inline-flex min-h-12 flex-[1_0_auto] cursor-pointer items-center justify-center rounded-xl px-5 text-[15px] font-bold whitespace-nowrap transition focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none";
const PRIMARY_BUTTON = `${BUTTON} bg-[#007A37] text-white hover:bg-[#00662E]`;
const SECONDARY_BUTTON = `${BUTTON} border-[1.5px] border-[#BFD9C9] text-[#007A37] hover:bg-[#F2F9F5]`;

function getHeading({ state, plan, expiry_date }: CurrentPlan): string {
  switch (state) {
    case "cancelled":
      return expiry_date
        ? `Pro until ${splitDateTime(expiry_date).date}`
        : "Your plan is cancelled";
    case "grace_period":
    case "halted":
    case "on_hold":
      return "There's a problem with your payment";
    case "paused":
      return "Your plan is paused";
  }
  if (plan?.is_free_trial) return "You're on a free trial";
  if (plan?.is_free) return "You have free Pro access";
  return "You're a Pro member";
}

interface ProMemberCardProps {
  /** A customer with `is_premium`; every other detail can be missing. */
  current: CurrentPlan;
  isPlansOpen: boolean;
  onTogglePlans: () => void;
}

/** The Pro page's card for customers who already have Pro. */
export default function ProMemberCard({
  current,
  isPlansOpen,
  onTogglePlans,
}: ProMemberCardProps) {
  const [now] = useState(() => Date.now());
  const { plan, platform, state } = current;
  const remaining = getRemainingTime(current, now);

  const facts: [label: string, value: string][] = [];
  if (plan) facts.push(["Auto-renewal", current.auto_renewing ? "On" : "Off"]);
  if (platform) {
    facts.push([
      plan?.is_free ? "Added through" : "Bought through",
      getPlatformLabel(platform),
    ]);
  }

  return (
    <section
      aria-labelledby="member-plan-heading"
      className="mb-12 flex flex-wrap overflow-hidden rounded-[24px] border border-[#DCE8E0] bg-white shadow-[0_14px_36px_rgba(7,52,29,0.10)] sm:mb-14"
    >
      <div className="relative flex min-h-[290px] min-w-0 flex-[1_1_320px] flex-col overflow-hidden bg-[#07341D] p-6 text-white sm:p-7">
        <span
          aria-hidden="true"
          className="absolute -right-[46px] -bottom-[58px] h-[236px] w-[236px] rounded-full bg-[#EAF7EF]"
        />
        <Image
          src="/mascot-lemon.png"
          alt=""
          width={158}
          height={145}
          className="absolute right-0.5 bottom-1.5"
        />
        <p className="relative flex items-center justify-between gap-3">
          <span className="text-[16px] font-bold">FactsScan Pro</span>
          <span
            className={`rounded-full px-3 py-[5px] text-[13px] leading-4 font-extrabold text-[#111827] ${CHIP_COLORS[state] ?? ATTENTION_CHIP_COLOR}`}
          >
            {formatStatus(state)}
          </span>
        </p>
        <h2
          id="member-plan-heading"
          className="relative mt-3.5 text-[30px] leading-[1.1] font-extrabold tracking-[-0.03em] break-words sm:text-[36px]"
        >
          {plan?.title ?? "Full access"}
        </h2>
        {plan?.price && (
          <p className="relative mt-auto max-w-[45%] pt-[72px]">
            <span className="block text-[22px] leading-7 font-extrabold text-[#FFC800]">
              {plan.price}
            </span>
            {plan.duration_days && (
              <span className="mt-0.5 block text-[14px] leading-5 font-medium text-[#CFE3D7]">
                for {plan.duration_days} days
              </span>
            )}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-[1.6_1_330px] flex-col justify-between gap-6 p-6 sm:p-7">
        <div>
          <h3 className="text-[22px] leading-[1.3] font-extrabold tracking-[-0.02em] text-balance text-[#0D5E33] sm:text-[24px]">
            {getHeading(current)}
          </h3>
          {current.message && (
            <p className="mt-1.5 text-[15px] leading-[23px] font-medium text-pretty text-[#4B5563]">
              {current.message}
            </p>
          )}
          <OtherPlatformsNote platforms={current.other_active_platforms} />
        </div>

        {remaining && (
          <div>
            <p className="mb-2 text-[16px] leading-[22px] font-extrabold">
              {remaining.days} {remaining.days === 1 ? "day" : "days"} left
            </p>
            <div
              aria-hidden="true"
              className="h-2.5 overflow-hidden rounded-full bg-[#D5E2DA]"
            >
              <div
                className="h-full rounded-full bg-[#00A859]"
                style={{ width: `${remaining.percent}%` }}
              />
            </div>
            <p className="mt-2 flex justify-between gap-3 text-[13px] leading-[18px] font-semibold text-[#55695D]">
              <span>
                {current.purchase_date &&
                  `Started ${splitDateTime(current.purchase_date).date}`}
              </span>
              <span className="text-right">
                {current.auto_renewing ? "Renews" : "Ends"}{" "}
                {splitDateTime(current.expiry_date ?? "").date}
              </span>
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-5">
          {facts.length > 0 && (
            <dl className="grid flex-[3_1_230px] grid-cols-2 gap-4">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[13px] leading-[18px] font-medium text-[#55695D]">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-[15px] leading-[21px] font-bold">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {current.actions.show_buy_button && (
            <button
              type="button"
              onClick={onTogglePlans}
              aria-expanded={isPlansOpen}
              className={PRIMARY_BUTTON}
            >
              {isPlansOpen ? "Hide plans" : "Choose a plan"}
            </button>
          )}
          <Link
            href={ROUTES.mySubscription}
            className={
              current.actions.show_buy_button ? SECONDARY_BUTTON : PRIMARY_BUTTON
            }
          >
            {current.auto_renewing ? "Manage subscription" : "View subscription"}
          </Link>
        </div>
      </div>
    </section>
  );
}

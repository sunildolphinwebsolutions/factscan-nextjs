"use client";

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

const STATUS_DOT_COLORS: Record<string, string> = {
  active: "bg-[#4ADE80]",
  cancelled: "bg-[#C3CEC7]",
};
/** Payment problems and paused plans. */
const ATTENTION_DOT_COLOR = "bg-[#FF9B7A]";

const BUTTON =
  "relative z-10 inline-flex min-h-[52px] flex-[1_0_auto] cursor-pointer items-center justify-center rounded-[14px] px-[26px] text-[16px] font-bold whitespace-nowrap transition focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none";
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
      className="mb-12 flex flex-col gap-5 rounded-[28px] border border-[#DCE8E0] bg-white p-4 sm:mb-14 sm:p-6 md:flex-row lg:gap-9 lg:p-7"
    >
      <div className="flex min-h-[264px] min-w-0 flex-col rounded-[20px] bg-[#FFC800] p-6 text-[#14261B] md:flex-[1_1_0%]">
        <p className="flex items-center justify-between gap-3">
          <span className="text-[16px] font-bold">FactsScan Pro</span>
          <span className="flex items-center shrink-0 gap-[7px] rounded-full bg-[#07341D] px-[13px] py-1.5 text-[13px] leading-[18px] font-bold whitespace-nowrap text-white">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT_COLORS[state] ?? ATTENTION_DOT_COLOR}`}
            />
            {formatStatus(state)}
          </span>
        </p>
        <h2
          id="member-plan-heading"
          className="mt-[22px] text-[clamp(42px,4vw,54px)] leading-none font-extrabold tracking-[-0.045em] break-words"
        >
          {plan?.title ?? "Full access"}
        </h2>
        {plan?.price && (
          <p className="mt-auto flex flex-wrap items-baseline gap-2 pt-7">
            <span className="text-[30px] leading-none font-extrabold tracking-[-0.02em]">
              {plan.price}
            </span>
            {plan.duration_days && (
              <span className="text-[15px] font-semibold text-[#4A3B00]">
                for {plan.duration_days} days
              </span>
            )}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-[22px] py-1 md:flex-[1.75_1_0%]">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3.5">
            <div className="min-w-0 flex-[1_1_240px]">
              <h3 className="text-[clamp(24px,2.1vw,29px)] leading-[1.2] font-extrabold tracking-[-0.03em] text-balance text-[#0D5E33]">
                {getHeading(current)}
              </h3>
              {current.message && (
                <p className="mt-1.5 text-[15px] leading-normal font-medium text-pretty text-[#4B5563]">
                  {current.message}
                </p>
              )}
            </div>
            {remaining && (
              <p className="flex items-baseline gap-2">
                <span className="text-[46px] leading-[0.95] font-extrabold tracking-[-0.045em] text-[#007A37] tabular-nums">
                  {remaining.days}
                </span>
                <span className="text-[16px] font-bold">
                  {remaining.days === 1 ? "day" : "days"} left
                </span>
              </p>
            )}
          </div>
          <OtherPlatformsNote platforms={current.other_active_platforms} />
        </div>

        {remaining && (
          <div>
            <div
              aria-hidden="true"
              className="h-3.5 overflow-hidden rounded-full bg-[#DDEBE2]"
            >
              <div
                className="h-full rounded-full bg-[#00A859]"
                style={{ width: `${remaining.percent}%` }}
              />
            </div>
            <p className="mt-[9px] flex justify-between gap-3 text-[13.5px] leading-[19px] font-semibold text-[#55695D]">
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

        <div className="flex flex-wrap items-center gap-x-8 gap-y-[18px] border-t border-[#E3ECE6] pt-5">
          {facts.length > 0 && (
            <dl className="flex flex-[1_1_230px] gap-8">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[13.5px] leading-[19px] font-medium text-[#55695D]">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-[16px] leading-[22px] font-bold">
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

"use client";

import { useState } from "react";

type ConditionKey = "Diabetes" | "Hypertension" | "Obesity";

interface PortionTier {
  range: string;
  label: string;
  tone: "safe" | "occasional" | "caution" | "avoid";
}

interface ConditionGuide {
  tiers: PortionTier[];
  perfectPortion: string;
}

const CONDITION_GUIDES: Record<ConditionKey, ConditionGuide> = {
  Diabetes: {
    tiers: [
      { range: "Up to 20g", label: "Safe", tone: "safe" },
      { range: "21-40g", label: "Occasional", tone: "occasional" },
      { range: "41-60g", label: "Caution", tone: "caution" },
      { range: "Above 60g", label: "Avoid", tone: "avoid" },
    ],
    perfectPortion:
      "About 2 biscuits. A well-balanced choice that keeps added sugar in check.",
  },
  Hypertension: {
    tiers: [
      { range: "Up to 25g", label: "Safe", tone: "safe" },
      { range: "26-45g", label: "Occasional", tone: "occasional" },
      { range: "46-70g", label: "Caution", tone: "caution" },
      { range: "Above 70g", label: "Avoid", tone: "avoid" },
    ],
    perfectPortion:
      "About 2–3 biscuits. Keeps sodium contribution well within your daily target.",
  },
  Obesity: {
    tiers: [
      { range: "Up to 15g", label: "Safe", tone: "safe" },
      { range: "16-30g", label: "Occasional", tone: "occasional" },
      { range: "31-50g", label: "Caution", tone: "caution" },
      { range: "Above 50g", label: "Avoid", tone: "avoid" },
    ],
    perfectPortion:
      "About 1–2 biscuits. A calorie-conscious portion that fits your daily goal.",
  },
};

const CONDITIONS: ConditionKey[] = ["Diabetes", "Hypertension", "Obesity"];

export default function PersonalisedForYouSection() {
  const [condition, setCondition] = useState<ConditionKey>("Diabetes");
  const guide = CONDITION_GUIDES[condition];

  return (
    <section
      id="personalised"
      className="w-full bg-white px-4 py-8 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Section Header */}
        <div className="max-w-[720px]">
          <span className="inline-block rounded-full bg-[var(--fs-mint-pill)] px-3.5 py-1.5 text-xs font-bold text-[#0A5C2B]">
            Personalised for You
          </span>

          <h2 className="fs-h2-section mt-4 text-[#0A5C2B]">
            Built around you, not just the product.
          </h2>

          <p className="fs-p-lead mt-[14px] text-[#4A5E52]">
            Most nutrition apps analyse products. FactsScan analyses products
            and the individual consuming them. Pick a condition and watch the
            advice change.
          </p>
        </div>

        {/* 2-Card Responsive Grid */}
        <div className="mt-8 grid grid-cols-1 items-start gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-2">
          {/* Left Card: Health profile */}
          <div className="mx-auto w-full max-w-[580px] rounded-2xl border border-[#DFEAE2] bg-white p-4 text-[16px] text-[#14261B] shadow-[0_1px_2px_rgba(10,92,43,0.04),0_14px_34px_rgba(10,92,43,0.06)] sm:rounded-[26px] sm:p-6 sm:text-[17px] lg:mx-0 lg:max-w-none">
            <div>
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFE266] text-xl shadow-2xs ring-4 ring-[#FFF7CC]">
                  🍋
                </div>
                <div>
                  <h3 className="text-[17.5px] font-extrabold leading-tight tracking-tight text-[#14261B]">
                    Health profile
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#6B7F73]">
                    Example profile, created once in the app
                  </p>
                </div>
              </div>

              {/* 6 Profile Stat Tiles */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3">
                <div className="rounded-xl border border-[#E6EFE9] bg-[#EEF6F0] px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-[11px] font-semibold tracking-wide text-[#5A7063]">
                    Age
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold tabular-nums text-[#14261B] sm:text-[16.32px]">
                    28 years
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6EFE9] bg-[#EEF6F0] px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-[11px] font-semibold tracking-wide text-[#5A7063]">
                    Weight
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold tabular-nums text-[#14261B] sm:text-[16.32px]">
                    75 kg
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6EFE9] bg-[#EEF6F0] px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-[11px] font-semibold tracking-wide text-[#5A7063]">
                    Height
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold tabular-nums text-[#14261B] sm:text-[16.32px]">
                    170 cm
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6EFE9] bg-[#EEF6F0] px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-[11px] font-semibold tracking-wide text-[#5A7063]">
                    Activity
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold text-[#14261B] sm:text-[16.32px]">
                    Moderate
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6EFE9] bg-[#EEF6F0] px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-[11px] font-semibold tracking-wide text-[#5A7063]">
                    Diet
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold text-[#14261B] sm:text-[16.32px]">
                    Vegetarian
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6EFE9] bg-[#EEF6F0] px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-[11px] font-semibold tracking-wide text-[#5A7063]">
                    Condition
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold text-[#14261B] sm:text-[16.32px]">
                    {condition}
                  </div>
                </div>
              </div>
            </div>

            {/* Condition Selector Pills */}
            <div
              className="mt-5 flex flex-wrap gap-2 sm:gap-2.5"
              role="group"
              aria-label="Select health condition"
            >
              {CONDITIONS.map((item) => {
                const isActive = item === condition;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setCondition(item)}
                    className={`cursor-pointer rounded-full border-[1.5px] px-4 py-1.5 text-xs font-bold transition-all duration-200 active:scale-[0.98] sm:px-5 sm:py-2 sm:text-sm ${isActive
                        ? "border-[#00843A] bg-[#00843A] text-white shadow-[0_4px_12px_rgba(0,132,58,0.22)]"
                        : "border-[#00843A]/45 bg-white text-[#0A5C2B] hover:border-[#00843A] hover:bg-[#F5FCF7]"
                      }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Card: Your Portion Guide */}
          <div className="mx-auto w-full max-w-[580px] rounded-2xl border border-[#DFEAE2] bg-white p-4 text-[16px] text-[#14261B] shadow-[0_1px_2px_rgba(10,92,43,0.04),0_14px_34px_rgba(10,92,43,0.06)] sm:rounded-[26px] sm:p-[22px] sm:text-[17px] lg:mx-0 lg:max-w-none">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[18px] font-extrabold tracking-tight text-[#0A5C2B]">
                  Your Portion Guide
                </h3>
                <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-bold text-[#0A5C2B]">
                  For You
                </span>
              </div>

              {/* Product Summary */}
              <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[#E6EEE9] bg-[#FBFDFC] p-3.5">
                <div
                  className="relative flex h-12 w-12 shrink-0 items-start justify-start overflow-hidden rounded-xl border border-[#E5DEC9] p-1.5 shadow-2xs"
                  style={{
                    background:
                      "linear-gradient(135deg, #F2E5C6 50%, #3C6E2E 50%)",
                  }}
                  aria-hidden="true"
                >
                  <span className="text-[9px] font-extrabold text-[#2D4A22]">
                    Ragi
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-bold text-[#14261B]">
                    Ragi Oat Crunch, 150 g
                  </div>
                  <div className="mt-0.5 text-xs font-medium tabular-nums text-[#5A7063]">
                    Example product, 68/100, Grade B
                  </div>
                </div>
              </div>

              {/* 4 Portion Tiers */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                {guide.tiers.map((tier) => {
                  const styleMap = {
                    safe: "border-[1.5px] border-[#00A651] bg-[#EAF8EF] text-[#0A7A36] shadow-[0_4px_12px_rgba(0,166,81,0.10)]",
                    occasional:
                      "border border-[#E5ECE7] bg-white text-[#9A5B13]",
                    caution: "border border-[#E5ECE7] bg-white text-[#B45309]",
                    avoid: "border border-[#E5ECE7] bg-white text-[#B91C1C]",
                  }[tier.tone];

                  return (
                    <div
                      key={tier.range}
                      className={`rounded-xl px-[6px] py-[10px] text-center transition-all duration-200 ${styleMap}`}
                    >
                      <div className="text-sm font-extrabold leading-tight tabular-nums sm:text-[15.2px]">
                        {tier.range}
                      </div>
                      <div className="mt-0.5 text-[11px] font-bold sm:text-[12px]">
                        {tier.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Perfect Portion Callout */}
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#CBE6D4] bg-[#ECF8EF] p-3.5 sm:p-4">
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFE266] text-sm shadow-2xs"
                  aria-hidden="true"
                >
                  🍋
                </span>
                <div>
                  <div className="text-[15px] font-bold text-[#14261B] sm:text-[16px]">
                    Perfect Portion
                  </div>
                  <p className="fs-p-body mt-0.5 text-[#4A5E52]">
                    {guide.perfectPortion}
                  </p>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <p className="mt-3.5 flex items-center gap-1.5 text-[11.5px] font-medium text-[#6B7F73]">
              <span aria-hidden="true">ⓘ</span>
              <span>
                This recommendation is tailored to your {condition}. Example
                only.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}


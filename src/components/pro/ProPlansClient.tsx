"use client";

import { useState } from "react";
import Link from "next/link";

interface PlanOption {
  id: string;
  duration: string;
  originalPrice: number;
  price: number;
  perMonth: string;
  badge?: string;
  savings: string;
  savingsAmount: number;
}

const PLANS: PlanOption[] = [
  {
    id: "1m",
    duration: "1 Month",
    originalPrice: 79,
    price: 30,
    perMonth: "₹30 / mo",
    savings: "Save 62%",
    savingsAmount: 49,
  },
  {
    id: "3m",
    duration: "3 Months",
    originalPrice: 149,
    price: 90,
    perMonth: "₹30 / mo",
    savings: "Save 40%",
    savingsAmount: 59,
  },
  {
    id: "6m",
    duration: "6 Months",
    originalPrice: 249,
    price: 180,
    perMonth: "₹30 / mo",
    savings: "Save 28%",
    savingsAmount: 69,
  },
  {
    id: "1y",
    duration: "1 Year",
    originalPrice: 449,
    price: 360,
    perMonth: "₹30 / mo",
    badge: "Best value",
    savings: "Save 20%",
    savingsAmount: 89,
  },
];

const COMPARISON_ROWS: {
  feature: string;
  free: boolean | string;
  pro: boolean;
}[] = [
    { feature: "Product Health Score & Grade", free: true, pro: true },
    { feature: "Ingredients & Nutrition", free: true, pro: true },
    { feature: 'Personalised "For You" scores', free: false, pro: true },
    { feature: "Portion Guide for your health profile", free: false, pro: true },
    { feature: "Better alternatives & swaps", free: "Limited", pro: true },
    { feature: "Ad-free experience", free: false, pro: true },
  ];

const PRO_HIGHLIGHTS = [
  {
    title: "Personalised Scores",
    desc: "Tailored to diabetes, heart health, low sodium, or high protein goals.",
  },
  {
    title: "Smart Portion Guide",
    desc: "Know the exact safe serving size for your daily nutrition targets.",
  },
  {
    title: "Additive & Allergen Alerts",
    desc: "Instant flags for hidden sugars, palm oil, and artificial colours.",
  },
  {
    title: "Family Profiles",
    desc: "Up to 4 dietary profiles for kids, parents, and elders.",
  },
];

function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function SparklesIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  );
}

function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function ShieldIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function ProPlansClient() {
  const [selectedPlanId, setSelectedPlanId] = useState<string>("1y");
  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) ?? PLANS[3];

  return (
    <div className="min-h-screen bg-[#fafbf9] text-[#111827]">
      <main className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
        {/* Pro Hero */}
        <section
          aria-labelledby="pro-hero-heading"
          className="relative overflow-hidden text-center text-white rounded-[24px] px-5 py-9 sm:px-10 sm:py-11 mb-8 sm:mb-10 shadow-[0_14px_36px_rgba(0,132,58,0.18)]"
          style={{
            background: "linear-gradient(160deg, #00B249, #00843A)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#22c55e]/20 blur-2xl"
          />

          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFC800] text-[#111827] text-xs font-extrabold tracking-wider uppercase shadow-sm mb-4">
              <SparklesIcon className="w-3.5 h-3.5" />
              PRO
            </span>

            <h1
              id="pro-hero-heading"
              className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-white"
            >
              See beyond the label.
            </h1>

            <p className="mt-3 text-sm sm:text-base lg:text-[17px] text-white/95 font-medium max-w-xl mx-auto leading-relaxed">
              Make safer, smarter choices with personalised scores and portion
              guidance.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-white/95">
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs">
                Personalised Scores
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs">
                Portion Guidance
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs">
                100% Independent
              </span>
            </div>
          </div>
        </section>

        {/* 2-Column Plan Selector + Sticky Summary */}
        <section
          aria-labelledby="choose-plan-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start mb-12 sm:mb-14"
        >
          {/* Left: Plan Cards */}
          <div className="lg:col-span-7">
            <div className="mb-4">
              <h2
                id="choose-plan-heading"
                className="text-2xl sm:text-[28px] font-extrabold tracking-tight"
                style={{ color: "var(--fs-green-heading, #0d5e33)" }}
              >
                Choose Your Plan
              </h2>
              <p className="text-sm text-[#4b5563] mt-1">
                Select a billing cycle that fits your routine.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Subscription plans"
              className="space-y-3"
            >
              {PLANS.map((plan) => {
                const isSelected = plan.id === selectedPlanId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`w-full flex items-center justify-between gap-4 rounded-2xl border-2 px-4 py-4 sm:px-6 sm:py-5 text-left transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B249] focus-visible:ring-offset-2 ${isSelected
                      ? "bg-[#edfbf2] border-[#00B249] shadow-[0_8px_24px_rgba(0,178,73,0.12)]"
                      : "bg-white border-[#e5e7eb] hover:border-[#00B249]/50"
                      }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border transition-colors ${isSelected
                          ? "bg-[#00B249] border-[#00B249] text-white"
                          : "border-[#d1d5db] bg-white"
                          }`}
                      >
                        {isSelected && <CheckIcon className="w-3 h-3" />}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base sm:text-[17px] font-bold text-[#111827]">
                            {plan.duration}
                          </span>
                          {plan.badge && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#fef0a6] text-[#7d3106] text-[11px] font-bold">
                              {plan.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-[#4b5563] mt-0.5">
                          {plan.perMonth} ·{" "}
                          <span className="font-semibold text-[#0d6e3d]">
                            {plan.savings}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs text-[#6b7280] line-through font-medium">
                        ₹{plan.originalPrice}
                      </div>
                      <div
                        className="text-xl sm:text-2xl font-extrabold tracking-tight"
                        style={{ color: "var(--fs-green-heading, #0d5e33)" }}
                      >
                        ₹{plan.price}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Order Summary Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <div className="rounded-2xl bg-white border border-[#e5e7eb] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-[#e5e7eb]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6b7280]">
                    Selected Plan
                  </p>
                  <p className="text-lg font-extrabold text-[#111827] mt-0.5">
                    FactsScan Pro · {selectedPlan.duration}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#e8f5ec] text-[#0d5e33] text-xs font-bold">
                  {selectedPlan.savings}
                </span>
              </div>

              <div className="py-4 space-y-2.5 text-sm border-b border-[#e5e7eb]">
                <div className="flex justify-between text-[#4b5563]">
                  <span>Plan price</span>
                  <span className="line-through">
                    ₹{selectedPlan.originalPrice}.00
                  </span>
                </div>
                <div className="flex justify-between text-[#0d6e3d] font-medium">
                  <span>Pro discount</span>
                  <span>-₹{selectedPlan.savingsAmount}.00</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 text-[#111827]">
                  <span className="font-bold">Total</span>
                  <span
                    className="text-2xl font-extrabold tracking-tight"
                    style={{ color: "var(--fs-green-heading, #0d5e33)" }}
                  >
                    ₹{selectedPlan.price}.00
                  </span>
                </div>
              </div>

              <Link
                href={`/get-app?plan=${selectedPlan.id}`}
                className="group mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,132,58,0.28)] hover:brightness-105 active:translate-y-0"
                style={{
                  background: "linear-gradient(160deg, #00B249, #00843A)",
                }}
              >
                <span>
                  Continue with {selectedPlan.duration} — ₹{selectedPlan.price}
                </span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#6b7280]">
                <ShieldIcon className="w-4 h-4 text-[#0d6e3d]" />
                <span>Cancel anytime · Instant activation · Ad-free</span>
              </div>
            </div>
          </div>
        </section>

        {/* Pro Highlights */}
        <section aria-labelledby="pro-highlights-heading" className="mb-12 sm:mb-14">
          <h2
            id="pro-highlights-heading"
            className="text-xl sm:text-2xl font-extrabold tracking-tight mb-4"
            style={{ color: "var(--fs-green-heading, #0d5e33)" }}
          >
            Why upgrade to Pro?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRO_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-[#e5e7eb] p-5"
              >
                <h3 className="text-base font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#4b5563] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FactsScan Pro Benefits */}
        <section aria-labelledby="comparison-heading">
          <h2
            id="comparison-heading"
            className="text-2xl sm:text-[28px] font-extrabold tracking-tight mb-4"
            style={{ color: "var(--fs-green-heading, #0d5e33)" }}
          >
            FactsScan Pro Benefits
          </h2>

          <div className="rounded-2xl overflow-hidden border border-[#e5e7eb] bg-white">
            <div className="grid grid-cols-12 px-4 py-3 sm:px-6 text-xs sm:text-sm font-bold bg-[#eaf6ee] text-[#0d5e33]">
              <div className="col-span-6 sm:col-span-8">Features</div>
              <div className="col-span-3 sm:col-span-2 text-center">Free</div>
              <div className="col-span-3 sm:col-span-2 text-center">Pro</div>
            </div>

            <div className="divide-y divide-[#e5e7eb]">
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.feature}
                  className="grid grid-cols-12 items-center px-4 py-3.5 sm:px-6 text-xs sm:text-sm"
                >
                  <div className="col-span-6 sm:col-span-8 font-medium text-[#1f2937] pr-2">
                    {row.feature}
                  </div>
                  <div className="col-span-3 sm:col-span-2 flex justify-center text-[#374151] font-medium">
                    {row.free === true ? (
                      <CheckIcon className="w-4 h-4 text-[#0d5e33]" />
                    ) : typeof row.free === "string" ? (
                      <span>{row.free}</span>
                    ) : (
                      <span className="text-[#6b7280]" aria-label="Not included">
                        —
                      </span>
                    )}
                  </div>
                  <div className="col-span-3 sm:col-span-2 flex justify-center">
                    <CheckIcon className="w-4 h-4 text-[#0d5e33]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

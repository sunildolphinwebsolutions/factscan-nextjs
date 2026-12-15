"use client";

import { useEffect, useState } from "react";

interface ProPlan {
  id: string;
  duration: string;
  originalPrice: number;
  price: number;
  popular?: boolean;
}

const PRO_PLANS: ProPlan[] = [
  { id: "1m", duration: "1 Month", originalPrice: 119, price: 79 },
  {
    id: "3m",
    duration: "3 Months",
    originalPrice: 199,
    price: 149,
    popular: true,
  },
  { id: "6m", duration: "6 Months", originalPrice: 399, price: 249 },
  { id: "1y", duration: "1 Year", originalPrice: 599, price: 449 },
];

const PRO_BENEFITS: string[] = [
  "Ingredient & nutrition info",
  "Healthier product alternatives",
  "Your portion guide",
  "Personalised product collections",
  "Personalised health recommendations",
  "Processing level",
  "Daily nutrition guide",
  "Early access to new features",
];

export default function ProPlanSection() {
  const [selectedId, setSelectedId] = useState<string>("3m");
  const [toast, setToast] = useState<string | null>(null);

  const selectedPlan =
    PRO_PLANS.find((p) => p.id === selectedId) ?? PRO_PLANS[1];

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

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
            FactsScan Pro
          </span>

          <h2 className="fs-h2-section mt-4 text-[#0A5C2B]">
            <span className="block">Choose</span>
            <span className="block">your plan</span>
          </h2>

          <p className="fs-p-lead mt-3 text-[#4A5E52]">
            See beyond the label, make safer, smarter choices.
          </p>

          {/* 4 Plan Cards */}
          <div
            className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-3"
            role="radiogroup"
            aria-label="Subscription plans"
          >
            {PRO_PLANS.map((plan) => {
              const isSelected = plan.id === selectedId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedId(plan.id)}
                  className={`relative cursor-pointer rounded-2xl border-[2px] px-3.5 py-3.5 text-left transition-colors duration-200 sm:px-[18px] sm:py-[16px] ${isSelected
                    ? "border-[#00A651] bg-[#F2FBF5] shadow-[0_6px_18px_rgba(0,166,81,0.12)]"
                    : "border-[#E5E3D4] bg-white hover:border-[#00A651]/50"
                    }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-2.5 left-3 rounded-full bg-[#00843A] px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs sm:left-4 sm:px-2.5 sm:text-[11px]">
                      Most Popular
                    </span>
                  )}

                  <div className="text-[13.5px] font-bold text-[#14261B] sm:text-[14.5px]">
                    {plan.duration}
                  </div>
                  <div className="mt-1 text-xs font-medium tabular-nums text-[#6B7F73] line-through">
                    ₹{plan.originalPrice}
                  </div>
                  <div className="mt-0.5 text-xl font-extrabold leading-tight tabular-nums text-[#14261B] sm:text-[22px]">
                    ₹{plan.price}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 8 Pro Benefits Checklist */}
          <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {PRO_BENEFITS.map((benefit) => (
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

          {/* Bottom Summary & CTA Bar */}
          <div className="mt-[22px] flex flex-col items-stretch justify-between gap-4 rounded-[22px] border border-[#EDE6C8] bg-white p-4 shadow-[0_10px_28px_rgba(20,38,27,0.06)] sm:min-h-[98px] sm:flex-row sm:items-center sm:py-[14px] sm:pr-[16px] sm:pl-[22px]">
            <div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-2xl font-extrabold leading-none text-[#14261B] sm:text-[28px]">
                  ₹{selectedPlan.price}
                </span>
                <span className="text-sm font-medium text-[#6B7F73] line-through sm:text-[16px]">
                  ₹{selectedPlan.originalPrice}
                </span>
              </div>
              <div className="mt-1.5 text-[13px] font-medium text-[#5A7063] sm:text-[13.5px]">
                Amount to pay, in the app
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setToast(
                  `Selected ${selectedPlan.duration} plan (₹${selectedPlan.price}) — open FactsScan app to subscribe`
                )
              }
              className="h-[46px] w-full cursor-pointer rounded-full bg-[#00843A] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#006D30] sm:h-[50px] sm:w-auto sm:px-7 sm:text-[15.5px]"
            >
              Get Pro in the app
            </button>
          </div>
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


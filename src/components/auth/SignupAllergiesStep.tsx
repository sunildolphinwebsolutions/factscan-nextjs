"use client";

import React from "react";

export type FoodAllergyOption =
  | "milk"
  | "eggs"
  | "fish"
  | "shellfish"
  | "peanuts"
  | "wheat"
  | "soy"
  | "sesame-seeds"
  | "mustard"
  | "lupin"
  | "celery"
  | "sulphites"
  | "molluscs"
  | "tree-nuts"
  | "gluten";

interface AllergenItemConfig {
  value: FoodAllergyOption;
  label: string;
  icon: string;
}

export const FOOD_ALLERGY_OPTIONS: AllergenItemConfig[] = [
  { value: "milk", label: "Milk", icon: "/icons/diet-allergens/milk.png" },
  { value: "eggs", label: "Eggs", icon: "/icons/diet-allergens/eggs.png" },
  { value: "fish", label: "Fish", icon: "/icons/diet-allergens/fish.png" },
  {
    value: "shellfish",
    label: "Shellfish",
    icon: "/icons/diet-allergens/shellfish.svg",
  },
  {
    value: "peanuts",
    label: "Peanuts",
    icon: "/icons/diet-allergens/peanuts.png",
  },
  { value: "wheat", label: "Wheat", icon: "/icons/diet-allergens/wheat.png" },
  { value: "soy", label: "Soy", icon: "/icons/diet-allergens/soy.svg" },
  {
    value: "sesame-seeds",
    label: "Sesame Seeds",
    icon: "/icons/diet-allergens/sesame-seeds.png",
  },
  {
    value: "mustard",
    label: "Mustard",
    icon: "/icons/diet-allergens/mustard.png",
  },
  { value: "lupin", label: "Lupin", icon: "/icons/diet-allergens/lupin.svg" },
  { value: "celery", label: "Celery", icon: "/icons/diet-allergens/celery.svg" },
  {
    value: "sulphites",
    label: "Sulphites",
    icon: "/icons/diet-allergens/sulphites.svg",
  },
  {
    value: "molluscs",
    label: "Molluscs",
    icon: "/icons/diet-allergens/molluscs.svg",
  },
  {
    value: "tree-nuts",
    label: "Tree Nuts",
    icon: "/icons/diet-allergens/tree-nuts.svg",
  },
  { value: "gluten", label: "Gluten", icon: "/icons/diet-allergens/gluten.svg" },
];

interface SignupAllergiesStepProps {
  selectedAllergies: FoodAllergyOption[];
  onToggleAllergy: (value: FoodAllergyOption) => void;
  onBack: () => void;
  onFinish: () => void;
  onClose: () => void;
}

export default function SignupAllergiesStep({
  selectedAllergies,
  onToggleAllergy,
  onBack,
  onFinish,
  onClose,
}: SignupAllergiesStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFinish();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-h-0 flex-1 flex-col overscroll-contain [@media(max-height:600px)]:overflow-y-auto"
    >
      {/* Header */}
      <div className="relative shrink-0 px-3 pt-4 pb-2.5 text-center min-[380px]:px-4 min-[380px]:pt-5 min-[380px]:pb-3 min-[480px]:px-6 sm:px-7 sm:pt-7 sm:pb-4 [@media(max-height:540px)]:pt-3.5 [@media(max-height:540px)]:pb-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close signup modal"
          className="absolute top-2.5 right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none min-[400px]:top-3.5 min-[400px]:right-3.5 sm:top-4 sm:right-4"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <h2 className="pr-8 pl-8 text-balance text-[18px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[380px]:text-[20px] min-[440px]:text-[22.5px] sm:text-[26px]">
          Do You Have Any Food Allergies?
        </h2>
        <p className="mx-auto mt-1.5 max-w-[38ch] text-pretty text-[11.5px] leading-[1.42] font-medium text-[#374151] min-[380px]:mt-2 min-[380px]:text-[12.5px] min-[440px]:text-[13.5px] sm:text-[14.5px]">
          We&apos;ll let you know if a product contains any of the allergens
          you&apos;ve selected.
        </p>
      </div>

      {/* Scrollable Allergens Grid */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-0.5 pr-2 pb-2.5 pl-3 min-[380px]:pr-3 min-[380px]:pb-3 min-[380px]:pl-4 min-[480px]:pr-4 min-[480px]:pl-6 sm:pr-5 sm:pb-4 sm:pl-7 [scrollbar-gutter:stable] [@media(max-height:600px)]:flex-none [@media(max-height:600px)]:overflow-visible">
        <div
          role="group"
          aria-label="Select food allergies"
          className="grid grid-cols-2 gap-2 min-[380px]:gap-2.5 min-[420px]:grid-cols-3 sm:gap-3"
        >
          {FOOD_ALLERGY_OPTIONS.map((item, idx) => {
            const isSelected = selectedAllergies.includes(item.value);
            const isLastOdd =
              FOOD_ALLERGY_OPTIONS.length % 2 === 1 &&
              idx === FOOD_ALLERGY_OPTIONS.length - 1;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleAllergy(item.value)}
                className={`group relative flex w-full min-w-0 cursor-pointer items-center justify-center rounded-[13px] border-[1.5px] px-1.5 py-2.5 transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.97] min-[380px]:rounded-[14px] min-[380px]:px-2 min-[380px]:py-3 min-[420px]:min-h-[84px] min-[420px]:flex-col min-[420px]:gap-0 min-[420px]:rounded-[16px] min-[420px]:text-center sm:min-h-[96px] sm:px-3 sm:py-3.5 ${
                  isLastOdd
                    ? "col-span-2 min-h-[54px] flex-row gap-2.5 text-center min-[420px]:col-span-1"
                    : "min-h-[70px] flex-col text-center min-[380px]:min-h-[78px]"
                } ${
                  isSelected
                    ? "border-[#006B2E] bg-[#F2FBF5] shadow-[0_6px_16px_rgba(0,107,46,0.12)]"
                    : "border-[#E5EBE7] bg-white hover:border-[#C5D5CA] hover:bg-[#F8FBF9]"
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#006B2E] text-white sm:top-2 sm:right-2 sm:h-4.5 sm:w-4.5"
                  >
                    <svg
                      width="9"
                      height="9"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="sm:h-[10px] sm:w-[10px]"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                )}

                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-110 min-[380px]:h-6.5 min-[380px]:w-6.5 min-[420px]:h-7 min-[420px]:w-7 sm:h-8 sm:w-8"
                />

                <span
                  className={`text-balance text-[11.5px] leading-[1.2] font-extrabold tracking-tight transition-colors min-[380px]:text-[12px] min-[420px]:mt-2 min-[420px]:w-full min-[420px]:text-[12.5px] sm:text-[13.5px] ${
                    isLastOdd ? "" : "mt-1.5 w-full min-[380px]:mt-2"
                  } ${isSelected ? "text-[#006B2E]" : "text-[#111827]"}`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer: Back + Finish */}
      <div className="shrink-0 border-t border-[#F0F4F1] bg-white px-3 pt-2.5 pb-3.5 min-[380px]:px-4 min-[380px]:pt-3 min-[380px]:pb-4 min-[480px]:px-6 min-[480px]:pt-3.5 min-[480px]:pb-5 sm:px-7 sm:pt-4 sm:pb-6 [@media(max-height:540px)]:pt-2 [@media(max-height:540px)]:pb-3">
        <div className="flex items-center gap-2 min-[380px]:gap-2.5 min-[480px]:gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to diet preference"
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[#111827] transition hover:bg-[#F2F8F4] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none active:scale-[0.97] min-[380px]:h-[46px] min-[380px]:w-[46px] min-[420px]:h-[48px] min-[420px]:w-[52px] sm:h-[52px] sm:w-[60px]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <button
            type="submit"
            className="flex h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[12px] bg-[#006B2E] px-4 text-[14px] font-bold text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] transition hover:bg-[#005825] focus-visible:ring-2 focus-visible:ring-[#006B2E]/45 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.99] min-[380px]:h-[46px] min-[380px]:text-[14.5px] min-[420px]:h-[48px] min-[420px]:rounded-[13px] min-[420px]:text-[15px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px]"
          >
            {selectedAllergies.length > 0
              ? `Finish (${selectedAllergies.length})`
              : "Finish"}
          </button>
        </div>
      </div>
    </form>
  );
}

"use client";

import React from "react";
import OnboardingProgressBar from "./OnboardingProgressBar";

export type DietPreference = "vegetarian" | "non-vegetarian";

interface DietOptionConfig {
  value: DietPreference;
  label: string;
  icon: string;
}

const DIET_OPTIONS: DietOptionConfig[] = [
  {
    value: "vegetarian",
    label: "Vegetarian",
    icon: "/icons/diet-allergens/vegetarian.png",
  },
  {
    value: "non-vegetarian",
    label: "Non-Vegetarian",
    icon: "/icons/diet-allergens/non-vegetarian.png",
  },
];

interface SignupDietStepProps {
  dietPreference: DietPreference | null;
  onChangeDietPreference: (value: DietPreference) => void;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupDietStep({
  dietPreference,
  onChangeDietPreference,
  onBack,
  onNext,
  onClose,
  currentStep = 7,
  totalSteps = 7,
}: SignupDietStepProps) {
  const canProceed = dietPreference !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed) return;
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-8 sm:pt-6 sm:pb-8 [@media(max-height:560px)]:pt-3.5 [@media(max-height:560px)]:pb-4"
    >
      {/* Header: Progress Bar + Aligned Close Button */}
      <div className="flex items-center justify-between gap-2">
        <span className="h-8 w-8 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <OnboardingProgressBar
            currentStep={currentStep}
            totalSteps={totalSteps}
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close signup modal"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none"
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
      </div>

      {/* Heading & Subtitle */}
      <div className="mt-3 text-center sm:mt-4 [@media(max-height:560px)]:mt-2">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          What&apos;s Your Diet Preference?
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.4] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          We&apos;ll recommend foods that match the way you eat.
        </p>
      </div>

      {/* Diet Preference Radio Rows */}
      <div
        role="radiogroup"
        aria-label="Select your diet preference"
        className="mt-5 flex flex-col gap-3 sm:mt-6 sm:gap-3.5"
      >
        {DIET_OPTIONS.map((option) => {
          const isSelected = dietPreference === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeDietPreference(option.value)}
              className={`group flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] border-[1.5px] px-4 py-3.5 text-left transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.99] min-[400px]:min-h-[64px] min-[400px]:rounded-[18px] min-[400px]:px-5 sm:min-h-[68px] ${
                isSelected
                  ? "border-[#006B2E] bg-[#F2FBF5] shadow-[0_6px_18px_rgba(0,107,46,0.1)]"
                  : "border-[#E3EAE5] bg-white hover:border-[#C5D5CA] hover:bg-[#F8FBF9]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3 min-[400px]:gap-3.5">
                <img
                  src={option.icon}
                  alt=""
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-110 sm:h-7 sm:w-7"
                />
                <span
                  className={`truncate text-[14.5px] font-extrabold tracking-tight transition-colors min-[400px]:text-[15.5px] sm:text-[16.5px] ${
                    isSelected ? "text-[#006B2E]" : "text-[#111827]"
                  }`}
                >
                  {option.label}
                </span>
              </span>

              {/* Custom Radio Indicator */}
              <span
                aria-hidden="true"
                className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  isSelected
                    ? "border-[#006B2E] bg-white"
                    : "border-[#C5D0C9] bg-white group-hover:border-[#9EB0A5]"
                }`}
              >
                {isSelected && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#006B2E]" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Back + Next Row */}
      <div className="mt-5 flex items-center gap-2.5 min-[400px]:mt-6 min-[400px]:gap-3 sm:mt-7">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to health priority"
          className="flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[#111827] transition hover:bg-[#F2F8F4] active:scale-[0.97] min-[400px]:h-[50px] min-[400px]:w-[52px] sm:h-[52px] sm:w-[60px]"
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
          disabled={!canProceed}
          className={`flex h-[46px] flex-1 items-center justify-center rounded-[12px] text-[14.5px] font-bold transition min-[400px]:h-[50px] min-[400px]:rounded-[13px] min-[400px]:text-[15.5px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px] ${
            canProceed
              ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
              : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
          }`}
        >
          Next
        </button>
      </div>
    </form>
  );
}

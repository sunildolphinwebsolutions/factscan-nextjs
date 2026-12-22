"use client";

import React from "react";
import OnboardingProgressBar from "./OnboardingProgressBar";

export type ActivityLevel =
  | "sedentary"
  | "lightly-active"
  | "moderately-active"
  | "very-active"
  | "extra-active";

interface ActivityOptionConfig {
  value: ActivityLevel;
  label: string;
  description: string;
  emoji: string;
  bgClass: string;
  hoverClass: string;
  selectedBorderClass: string;
}

const ACTIVITY_OPTIONS: ActivityOptionConfig[] = [
  {
    value: "sedentary",
    label: "Sedentary",
    description: "Little or no activity",
    emoji: "🛋️",
    bgClass: "bg-[#FDF3F2]",
    hoverClass: "hover:bg-[#FCE9E7]",
    selectedBorderClass: "border-[#DC7A71]",
  },
  {
    value: "lightly-active",
    label: "Lightly Active",
    description: "Exercise 1–3 days/week",
    emoji: "🚶",
    bgClass: "bg-[#FFF6EB]",
    hoverClass: "hover:bg-[#FFEDD5]",
    selectedBorderClass: "border-[#E3A054]",
  },
  {
    value: "moderately-active",
    label: "Moderately Active",
    description: "Exercise 3–5 days/week",
    emoji: "🏃",
    bgClass: "bg-[#EFF6FF]",
    hoverClass: "hover:bg-[#E1EEFF]",
    selectedBorderClass: "border-[#60A5FA]",
  },
  {
    value: "very-active",
    label: "Very Active",
    description: "Exercise 6–7 days/week",
    emoji: "🚴",
    bgClass: "bg-[#F0FDF4]",
    hoverClass: "hover:bg-[#E2FBE9]",
    selectedBorderClass: "border-[#006B2E]",
  },
  {
    value: "extra-active",
    label: "Extra Active",
    description: "Intense training or manual work",
    emoji: "🏋️",
    bgClass: "bg-[#F5F1FE]",
    hoverClass: "hover:bg-[#EDE5FD]",
    selectedBorderClass: "border-[#8B5CF6]",
  },
];

interface SignupActivityStepProps {
  activityLevel: ActivityLevel | null;
  onChangeActivityLevel: (value: ActivityLevel) => void;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupActivityStep({
  activityLevel,
  onChangeActivityLevel,
  onBack,
  onNext,
  onClose,
  currentStep = 5,
  totalSteps = 7,
}: SignupActivityStepProps) {
  const canProceed = activityLevel !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed) return;
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-7 sm:pt-6 sm:pb-8 [@media(max-height:580px)]:pt-3.5 [@media(max-height:580px)]:pb-4"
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
      <div className="mt-3 text-center sm:mt-4 [@media(max-height:580px)]:mt-2">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          How Active Are You?
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.4] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          The more active you are, the more energy your body needs.
        </p>
      </div>

      {/* Activity Level Grid */}
      <div
        role="radiogroup"
        aria-label="Select your activity level"
        className="mt-4 grid grid-cols-2 gap-2.5 min-[400px]:mt-5 min-[400px]:gap-3 sm:gap-3.5"
      >
        {ACTIVITY_OPTIONS.map((option, idx) => {
          const isSelected = activityLevel === option.value;
          const isLastOdd =
            ACTIVITY_OPTIONS.length % 2 === 1 &&
            idx === ACTIVITY_OPTIONS.length - 1;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeActivityLevel(option.value)}
              className={`group relative flex cursor-pointer items-center justify-center rounded-[16px] border-[1.5px] px-2.5 py-3.5 transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.98] min-[400px]:rounded-[18px] min-[400px]:px-3 min-[400px]:py-4 sm:rounded-[20px] sm:px-3.5 ${
                isLastOdd
                  ? "col-span-2 min-h-[80px] flex-row gap-3.5 px-5 text-left min-[400px]:min-h-[88px] sm:min-h-[92px]"
                  : "min-h-[112px] flex-col text-center min-[400px]:min-h-[122px] sm:min-h-[128px]"
              } ${
                option.bgClass
              } ${
                isSelected
                  ? `${option.selectedBorderClass} shadow-[0_8px_20px_rgba(0,0,0,0.07)] ring-2 ring-[#006B2E]/15`
                  : `border-transparent ${option.hoverClass}`
              }`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#006B2E] text-white shadow-xs"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
              )}

              <span
                aria-hidden="true"
                className="shrink-0 text-[28px] leading-none transition-transform duration-200 select-none group-hover:scale-110 min-[400px]:text-[32px] sm:text-[36px]"
              >
                {option.emoji}
              </span>

              <span
                className={
                  isLastOdd
                    ? "flex min-w-0 flex-col pr-4"
                    : "mt-2 flex flex-col items-center"
                }
              >
                <span className="text-balance text-[13px] leading-tight font-extrabold tracking-tight text-[#111827] min-[400px]:text-[14.5px] sm:text-[15.5px]">
                  {option.label}
                </span>

                <span className="mt-1 text-[10.5px] leading-[1.3] font-medium text-[#374151] min-[400px]:text-[11.5px] sm:text-[12px]">
                  {option.description}
                </span>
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
          aria-label="Back to weight"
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

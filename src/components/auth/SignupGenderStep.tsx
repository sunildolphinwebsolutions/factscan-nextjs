"use client";

import React from "react";
import type { GenderStepInfo } from "@/types/onboarding";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

/** Local artwork per gender key (the API sends no images for gender). */
const GENDER_EMOJI: Record<string, string> = {
  male: "🙋‍♂️",
  female: "🙋‍♀️",
};

interface SignupGenderStepProps {
  info: GenderStepInfo;
  /** Selected option `key` from the API, e.g. `male`. */
  gender: string | null;
  onChangeGender: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupGenderStep({
  info,
  gender,
  onChangeGender,
  onBack,
  onNext,
  onExit,
  isExiting = false,
  currentStep = 1,
  totalSteps = 8,
}: SignupGenderStepProps) {
  const canProceed = gender !== null;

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
      {/* Header: Progress Bar + Log out */}
      <div className="flex items-center justify-between gap-2">
        <span className="h-8 w-8 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <OnboardingProgressBar
            currentStep={currentStep}
            totalSteps={totalSteps}
          />
        </div>
        <OnboardingExitButton onClick={onExit} isBusy={isExiting} />
      </div>

      {/* Heading & Subtitle */}
      <div className="mt-3 text-center sm:mt-4 [@media(max-height:560px)]:mt-2">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          {info.title}
        </h2>
        <p className="mx-auto mt-2 max-w-[36ch] text-[12.5px] leading-[1.45] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          {info.description}
        </p>
      </div>

      {/* Gender Cards */}
      <div
        role="radiogroup"
        aria-label="Select your gender"
        className="mt-5 grid grid-cols-2 gap-2.5 min-[400px]:gap-3.5 sm:mt-6 sm:gap-4"
      >
        {info.options.map((option) => {
          const isSelected = gender === option.key;
          const emoji = GENDER_EMOJI[option.key];
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeGender(option.key)}
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-[18px] border-[1.5px] px-3 py-4 text-center transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.98] min-[400px]:rounded-[20px] min-[400px]:py-5 sm:rounded-[22px] sm:py-6 ${
                isSelected
                  ? "border-[#006B2E] bg-[#F2FBF5] shadow-[0_8px_20px_rgba(0,107,46,0.12)]"
                  : "border-transparent bg-[#F7F9F8] hover:border-[#CFDDD4] hover:bg-[#F2F7F4]"
              }`}
            >
              <span
                className={`text-[15px] font-extrabold tracking-tight transition-colors min-[400px]:text-[16.5px] sm:text-[18px] ${
                  isSelected ? "text-[#006B2E]" : "text-[#111827]"
                }`}
              >
                {option.label}
              </span>
              {emoji && (
              <span
                className="mt-2.5 text-[48px] leading-none transition-transform duration-200 select-none group-hover:scale-105 min-[400px]:mt-3 min-[400px]:text-[58px] sm:text-[66px]"
                aria-hidden="true"
              >
                {emoji}
              </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Back + Next Row */}
      <div className="mt-5 flex items-center gap-2.5 min-[400px]:mt-6 min-[400px]:gap-3 sm:mt-7">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to name"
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

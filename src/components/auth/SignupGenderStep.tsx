"use client";

import React from "react";
import OnboardingProgressBar from "./OnboardingProgressBar";

export type GenderOption = "male" | "female";

interface SignupGenderStepProps {
  gender: GenderOption | null;
  onChangeGender: (value: GenderOption) => void;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
  currentStep?: number;
  totalSteps?: number;
}

const GENDER_OPTIONS: Array<{
  value: GenderOption;
  label: string;
  emoji: string;
}> = [
  { value: "male", label: "Male", emoji: "🙋‍♂️" },
  { value: "female", label: "Female", emoji: "🙋‍♀️" },
];

export default function SignupGenderStep({
  gender,
  onChangeGender,
  onBack,
  onNext,
  onClose,
  currentStep = 1,
  totalSteps = 7,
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
          Let&apos;s Personalise Your Experience
        </h2>
        <p className="mx-auto mt-2 max-w-[36ch] text-[12.5px] leading-[1.45] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          Every body has unique nutrition needs. Let&apos;s begin with your
          gender.
        </p>
      </div>

      {/* Gender Cards */}
      <div
        role="radiogroup"
        aria-label="Select your gender"
        className="mt-5 grid grid-cols-2 gap-2.5 min-[400px]:gap-3.5 sm:mt-6 sm:gap-4"
      >
        {GENDER_OPTIONS.map((option) => {
          const isSelected = gender === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeGender(option.value)}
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
              <span
                className="mt-2.5 text-[48px] leading-none transition-transform duration-200 select-none group-hover:scale-105 min-[400px]:mt-3 min-[400px]:text-[58px] sm:text-[66px]"
                aria-hidden="true"
              >
                {option.emoji}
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

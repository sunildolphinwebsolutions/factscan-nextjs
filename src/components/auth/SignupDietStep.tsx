"use client";

import React from "react";
import type { DietStepInfo } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingStepShell from "./OnboardingStepShell";

interface SignupDietStepProps {
  info: DietStepInfo;
  /** Selected option `key` (sent as `diet`), e.g. `vg`. */
  diet: string | null;
  onChangeDiet: (key: string) => void;
  onBack: () => void;
  onNext: () => void;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupDietStep({
  info,
  diet,
  onChangeDiet,
  onBack,
  onNext,
  currentStep = 7,
  totalSteps = 8,
}: SignupDietStepProps) {
  const canProceed = diet !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed) return;
    onNext();
  };

  return (
    <OnboardingStepShell
      title={info.title}
      description={info.description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to health priority"
      onSubmit={handleSubmit}
      canSubmit={canProceed}
    >
      <div
        role="radiogroup"
        aria-label="Select your diet preference"
        className="flex flex-col gap-3 sm:gap-4"
      >
        {info.options.map((option) => {
          const isSelected = diet === option.key;
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeDiet(option.key)}
              className={`group flex min-h-[70px] w-full cursor-pointer items-center gap-[22px] rounded-[14px] border-[1.5px] px-[22px] py-3 text-left shadow-[0_1px_3px_rgba(10,10,10,0.05)] transition duration-200 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none active:scale-[0.99] sm:min-h-[84px] ${
                isSelected
                  ? "border-fs-app-green bg-fs-app-mint"
                  : "border-[#E6E6EA] bg-white hover:border-[#C5D5CA]"
              }`}
            >
              <RemoteIcon src={option.image} className="h-[38px] w-[38px] shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-105" />
              <span
                className={`min-w-0 text-[16px] leading-tight font-semibold transition-colors sm:text-[18px] ${
                  isSelected ? "text-fs-app-green" : "text-[#67676D]"
                }`}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </OnboardingStepShell>
  );
}

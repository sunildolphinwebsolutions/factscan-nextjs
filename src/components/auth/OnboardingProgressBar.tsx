"use client";

import React from "react";

interface OnboardingProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export default function OnboardingProgressBar({
  currentStep,
  totalSteps,
}: OnboardingProgressBarProps) {
  return (
    <div
      className="flex w-full items-center justify-center gap-1.5 sm:gap-2"
      role="progressbar"
      aria-valuenow={currentStep}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={`Step ${currentStep} of ${totalSteps}`}
    >
      {Array.from({ length: totalSteps }).map((_, idx) => {
        const isFilled = idx < currentStep;
        return (
          <span
            key={idx}
            className={`h-[4px] flex-1 max-w-[44px] rounded-full transition-colors duration-300 sm:h-[4.5px] ${
              isFilled ? "bg-[#006B2E]" : "bg-[#E2E9E5]"
            }`}
          />
        );
      })}
    </div>
  );
}

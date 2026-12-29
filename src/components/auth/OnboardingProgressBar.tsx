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
      className="flex w-full items-center justify-center gap-[5px]"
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
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              isFilled ? "bg-fs-app-green" : "bg-[#EEEDF2]"
            }`}
          />
        );
      })}
    </div>
  );
}

"use client";

import React from "react";
import type { GenderStepInfo } from "@/types/onboarding";
import OnboardingMascot, {
  type MascotVariant,
} from "@/components/onboarding/OnboardingMascot";
import OnboardingStepShell from "./OnboardingStepShell";

/** Local artwork per gender key (the API sends no images for gender). */
const GENDER_MASCOTS: Partial<Record<string, MascotVariant>> = {
  male: "default",
  female: "female",
};

interface SignupGenderStepProps {
  info: GenderStepInfo;
  /** Selected option `key` from the API, e.g. `male`. */
  gender: string | null;
  onChangeGender: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupGenderStep({
  info,
  gender,
  onChangeGender,
  onBack,
  onNext,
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
    <OnboardingStepShell
      title={info.title}
      description={info.description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to name"
      onSubmit={handleSubmit}
      canSubmit={canProceed}
    >
      {/* Stacked on phones as in the app, side by side when there is room. */}
      <div
        role="radiogroup"
        aria-label="Select your gender"
        className="flex flex-1 flex-col items-center justify-center gap-3 min-[360px]:[@media(min-height:721px)]:gap-7 sm:flex-row"
      >
        {info.options.map((option) => {
          const isSelected = gender === option.key;
          const mascot = GENDER_MASCOTS[option.key];
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeGender(option.key)}
              className={`group flex max-h-[212px] min-h-[132px] w-[188px] flex-1 cursor-pointer flex-col items-center rounded-[28px] border-2 px-3 pt-4 pb-2 transition duration-200 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none active:scale-[0.98] sm:h-full sm:max-h-[320px] sm:max-w-[250px] ${
                isSelected
                  ? "border-fs-app-green bg-fs-app-mint"
                  : "border-transparent bg-[#F9F9F9] hover:border-[#D5E2DA]"
              }`}
            >
              <span
                className={`shrink-0 text-[18px] leading-tight font-bold transition-colors ${
                  isSelected ? "text-fs-app-green" : "text-[#0A0A0A]"
                }`}
              >
                {option.label}
              </span>
              {mascot && (
                <span className="relative mt-1 min-h-0 w-full flex-1">
                  <OnboardingMascot
                    variant={mascot}
                    sizes="(min-width: 640px) 260px, 160px"
                    eager
                    className="absolute inset-0 h-full w-full transition-transform duration-200 group-hover:scale-105"
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </OnboardingStepShell>
  );
}

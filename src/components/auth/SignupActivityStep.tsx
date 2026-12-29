"use client";

import React from "react";
import type { ActivityStepInfo } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingStepShell from "./OnboardingStepShell";

interface SignupActivityStepProps {
  info: ActivityStepInfo;
  /** Selected option `id` (sent as `activity_level_id`). */
  activityLevelId: number | null;
  onChangeActivityLevel: (id: number) => void;
  onBack: () => void;
  onNext: () => void;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupActivityStep({
  info,
  activityLevelId,
  onChangeActivityLevel,
  onBack,
  onNext,
  currentStep = 5,
  totalSteps = 8,
}: SignupActivityStepProps) {
  const canProceed = activityLevelId !== null;
  const options = info.options;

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
      backLabel="Back to weight"
      onSubmit={handleSubmit}
      canSubmit={canProceed}
    >
      {/* The rows share the free height, up to 200px each. */}
      <div
        role="radiogroup"
        aria-label="Select your activity level"
        style={{ maxHeight: Math.ceil(options.length / 2) * 200 }}
        className="grid flex-[1_0_auto] auto-rows-[minmax(112px,1fr)] grid-cols-2 gap-4 [@media(max-height:720px)]:gap-2.5"
      >
        {options.map((option) => {
          const isSelected = activityLevelId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeActivityLevel(option.id)}
              style={{
                backgroundColor: option.bg_color || undefined,
                borderColor: isSelected
                  ? option.border_color || "var(--fs-app-green)"
                  : "transparent",
              }}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-[20px] border-2 px-2.5 py-2 text-center shadow-[0_2px_6px_rgba(10,10,10,0.06)] transition duration-200 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none active:scale-[0.98] ${
                option.bg_color ? "" : "bg-[#F9F9F9]"
              } ${isSelected ? "" : "hover:brightness-[0.98]"}`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-fs-app-green text-white"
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

              <RemoteIcon src={option.image} className="mb-3 h-14 w-14 shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-105 sm:h-16 sm:w-16 [@media(max-height:720px)]:mb-1 [@media(max-height:720px)]:h-10 [@media(max-height:720px)]:w-10" />

              <span className="text-[15px] leading-tight font-bold text-[#0A0A0A] sm:text-[17px]">
                {option.label}
              </span>
              <span className="mt-1 text-[12.5px] leading-[1.3] font-medium text-[#67676D] sm:text-[14px]">
                {option.labelinfo}
              </span>
            </button>
          );
        })}
      </div>
    </OnboardingStepShell>
  );
}

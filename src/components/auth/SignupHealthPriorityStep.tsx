"use client";

import React from "react";
import type { HealthSelection } from "@/lib/onboarding/selection";
import type { HealthOptionInfo, HealthStepInfo } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

type HealthGroup = "condition" | "goal";

interface SignupHealthPriorityStepProps {
  conditions: HealthStepInfo;
  goals: HealthStepInfo;
  /** Shown under the title. */
  description: string;
  /** Shown at the bottom, e.g. "More health options will be added…". */
  footnote: string;
  selection: HealthSelection;
  onToggle: (group: HealthGroup, option: HealthOptionInfo) => void;
  onBack: () => void;
  onNext: () => void;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupHealthPriorityStep({
  conditions,
  goals,
  description,
  footnote,
  selection,
  onToggle,
  onBack,
  onNext,
  onExit,
  isExiting = false,
  currentStep = 6,
  totalSteps = 8,
}: SignupHealthPriorityStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const renderCard = (
    group: HealthGroup,
    item: HealthOptionInfo,
    isLastOdd = false
  ) => {
    const selectedKey =
      group === "condition" ? selection.conditionKey : selection.goalKey;
    const isSelected = selectedKey === item.key;
    return (
      <button
        key={item.key}
        type="button"
        aria-pressed={isSelected}
        onClick={() => onToggle(group, item)}
        className={`group relative flex cursor-pointer items-center justify-center rounded-[14px] border-[1.5px] px-2 py-3 transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.98] min-[400px]:min-h-[96px] min-[400px]:flex-col min-[400px]:gap-0 min-[400px]:rounded-[16px] min-[400px]:px-1.5 min-[400px]:text-center sm:min-h-[104px] sm:px-3 sm:py-4 ${
          isLastOdd
            ? "col-span-2 min-h-[60px] flex-row gap-2.5 text-left min-[400px]:col-span-1"
            : "min-h-[88px] flex-col text-center"
        } ${
          isSelected
            ? "border-[#006B2E] bg-[#F2FBF5] shadow-[0_6px_16px_rgba(0,107,46,0.12)]"
            : "border-[#E5EBE7] bg-white hover:border-[#C5D5CA] hover:bg-[#F8FBF9]"
        }`}
      >
        {isSelected && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#006B2E] text-white"
          >
            <svg
              width="10"
              height="10"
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

        <RemoteIcon src={item.image} className="h-7 w-7 shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-110 min-[400px]:h-8 min-[400px]:w-8 sm:h-9 sm:w-9" />

        <span
          className={`text-[12px] leading-tight font-extrabold tracking-tight transition-colors min-[400px]:mt-2 min-[400px]:text-[11.5px] min-[440px]:text-[12.5px] sm:text-[13.5px] ${
            isLastOdd ? "min-[400px]:mt-2" : "mt-2"
          } ${isSelected ? "text-[#006B2E]" : "text-[#111827]"}`}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-7 sm:pt-6 sm:pb-8 [@media(max-height:580px)]:pt-3.5 [@media(max-height:580px)]:pb-4"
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
      <div className="mt-3 text-center sm:mt-4 [@media(max-height:580px)]:mt-2">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[22.5px] sm:text-[25.5px]">
          {conditions.title}
        </h2>
        <p className="mx-auto mt-2 max-w-[42ch] text-[12px] leading-[1.45] font-medium text-[#374151] min-[400px]:text-[13px] sm:text-[14px]">
          {description}
        </p>
      </div>

      {/* Health Conditions */}
      <div className="mt-5">
        <h3 className="text-[13.5px] font-extrabold text-[#111827] sm:text-[14.5px]">
          Health Conditions
        </h3>
        <div
          role="group"
          aria-label="Health Conditions"
          className="mt-2.5 grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 min-[400px]:gap-2.5 sm:gap-3"
        >
          {conditions.options.map((item, idx) =>
            renderCard(
              "condition",
              item,
              conditions.options.length % 2 === 1 &&
                idx === conditions.options.length - 1
            )
          )}
        </div>
      </div>

      {/* Health Goals */}
      <div className="mt-5">
        <h3 className="text-[13.5px] font-extrabold text-[#111827] sm:text-[14.5px]">
          Health Goals
        </h3>
        <div
          role="group"
          aria-label="Health Goals"
          className="mt-2.5 grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 min-[400px]:gap-2.5 sm:gap-3"
        >
          {goals.options.map((item, idx) =>
            renderCard(
              "goal",
              item,
              goals.options.length % 2 === 1 &&
                idx === goals.options.length - 1
            )
          )}
        </div>
      </div>

      {/* Info Notice */}
      {footnote && (
      <p className="mt-4 flex items-center gap-2 text-[11.5px] leading-snug font-medium text-[#374151] min-[400px]:text-[12.5px] sm:mt-5 sm:text-[13px]">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-[#111827]"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
        <span>{footnote}</span>
      </p>
      )}

      {/* Back + Next Row */}
      <div className="mt-5 flex items-center gap-2.5 min-[400px]:mt-6 min-[400px]:gap-3 sm:mt-6">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to activity level"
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
          className="flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-[12px] bg-[#006B2E] text-[14.5px] font-bold text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] transition hover:bg-[#005825] min-[400px]:h-[50px] min-[400px]:rounded-[13px] min-[400px]:text-[15.5px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px]"
        >
          Next
        </button>
      </div>
    </form>
  );
}

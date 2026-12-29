"use client";

import React from "react";
import { Info } from "lucide-react";
import type { HealthSelection } from "@/lib/onboarding/selection";
import type { HealthOptionInfo, HealthStepInfo } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingStepShell from "./OnboardingStepShell";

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
  currentStep = 6,
  totalSteps = 8,
}: SignupHealthPriorityStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const renderCard = (group: HealthGroup, item: HealthOptionInfo) => {
    const selectedKey =
      group === "condition" ? selection.conditionKey : selection.goalKey;
    const isSelected = selectedKey === item.key;
    return (
      <button
        key={item.key}
        type="button"
        aria-pressed={isSelected}
        onClick={() => onToggle(group, item)}
        className={`group relative flex min-h-[102px] min-w-0 cursor-pointer flex-col items-center justify-center rounded-[16px] border-[1.5px] px-1 pt-4 pb-2 text-center transition duration-200 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none active:scale-[0.98] sm:min-h-[128px] [@media(max-height:800px)]:min-h-[96px] ${
          isSelected
            ? "border-fs-app-green bg-white"
            : "border-[#E6E6EA] bg-white hover:border-[#C5D5CA]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full border text-fs-app-green ${
            isSelected ? "border-fs-app-green" : "border-[#DCDCE0]"
          }`}
        >
          {isSelected && (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          )}
        </span>

        <RemoteIcon src={item.image} className="h-[38px] w-[38px] shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-105 sm:h-12 sm:w-12" />

        <span
          className={`mt-2 text-[12px] leading-tight font-semibold transition-colors min-[360px]:text-[13px] sm:text-[15px] ${
            isSelected ? "text-fs-app-green" : "text-[#67676D]"
          }`}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <OnboardingStepShell
      title={conditions.title}
      description={description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to activity level"
      onSubmit={handleSubmit}
      bodyClassName="gap-3.5 px-5"
    >
      <h3 className="shrink-0 text-[16px] leading-tight font-bold text-[#2A2A2E] sm:text-[18px]">
        Health Conditions
      </h3>
      <div
        role="group"
        aria-label="Health Conditions"
        className="grid shrink-0 grid-cols-3 gap-3"
      >
        {conditions.options.map((item) => renderCard("condition", item))}
      </div>

      <h3 className="shrink-0 text-[16px] leading-tight font-bold text-[#2A2A2E] sm:text-[18px]">
        Health Goals
      </h3>
      <div
        role="group"
        aria-label="Health Goals"
        className="grid shrink-0 grid-cols-3 gap-3"
      >
        {goals.options.map((item) => renderCard("goal", item))}
      </div>

      {/* Info Notice, at the bottom above the buttons */}
      {footnote && (
        <p className="mt-auto flex shrink-0 items-center gap-2.5 rounded-[10px] bg-fs-app-mint px-3 py-2.5 text-[12px] leading-snug font-medium text-[#2A2A2E] sm:text-[13px]">
          <Info size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          <span>{footnote}</span>
        </p>
      )}
    </OnboardingStepShell>
  );
}

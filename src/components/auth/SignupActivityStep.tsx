"use client";

import React from "react";
import type { ActivityStepInfo } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

interface SignupActivityStepProps {
  info: ActivityStepInfo;
  /** Selected option `id` (sent as `activity_level_id`). */
  activityLevelId: number | null;
  onChangeActivityLevel: (id: number) => void;
  onBack: () => void;
  onNext: () => void;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupActivityStep({
  info,
  activityLevelId,
  onChangeActivityLevel,
  onBack,
  onNext,
  onExit,
  isExiting = false,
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
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          {info.title}
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.4] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          {info.description}
        </p>
      </div>

      {/* Activity Level Grid */}
      <div
        role="radiogroup"
        aria-label="Select your activity level"
        className="mt-4 grid grid-cols-2 gap-2.5 min-[400px]:mt-5 min-[400px]:gap-3 sm:gap-3.5"
      >
        {options.map((option, idx) => {
          const isSelected = activityLevelId === option.id;
          const isLastOdd =
            options.length % 2 === 1 && idx === options.length - 1;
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
                  ? option.border_color || "#006B2E"
                  : "transparent",
              }}
              className={`group relative flex cursor-pointer items-center justify-center rounded-[16px] border-[1.5px] px-2.5 py-3.5 transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.98] min-[400px]:rounded-[18px] min-[400px]:px-3 min-[400px]:py-4 sm:rounded-[20px] sm:px-3.5 ${
                isLastOdd
                  ? "col-span-2 min-h-[80px] flex-row gap-3.5 px-5 text-left min-[400px]:min-h-[88px] sm:min-h-[92px]"
                  : "min-h-[112px] flex-col text-center min-[400px]:min-h-[122px] sm:min-h-[128px]"
              } ${
                option.bg_color ? "" : "bg-[#F7F9F8]"
              } ${
                isSelected
                  ? "shadow-[0_8px_20px_rgba(0,0,0,0.07)] ring-2 ring-[#006B2E]/15"
                  : "hover:brightness-[0.97]"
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

              <RemoteIcon src={option.image} className="h-9 w-9 shrink-0 object-contain transition-transform duration-200 select-none group-hover:scale-110 min-[400px]:h-10 min-[400px]:w-10 sm:h-11 sm:w-11" />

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
                  {option.labelinfo}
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

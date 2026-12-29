"use client";

import React from "react";
import { Loader2, Plus, X } from "lucide-react";
import type { AllergyItem, OnboardingStepText } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

interface SignupAllergiesStepProps {
  info: OnboardingStepText;
  /** `null` while the list is loading or failed to load. */
  allergies: AllergyItem[] | null;
  isLoadingAllergies: boolean;
  /** The list failed to load; shows a "Try again" button. */
  allergiesError: string | null;
  onRetryAllergies: () => void;
  selectedIds: number[];
  onToggleAllergy: (id: number) => void;
  /** Allergies the user typed in ("Write Other Allergies"). */
  customNames: string[];
  onRemoveCustomName: (name: string) => void;
  onOpenCustomAllergies: () => void;
  onBack: () => void;
  onFinish: () => void;
  /** Saving (allergies + health profile) is in progress. */
  isSubmitting: boolean;
  /** The last save failed: the main button reads "Retry". */
  hasSaveError: boolean;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

const CARD_BASE =
  "group relative flex w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-[13px] border-[1.5px] px-1.5 py-2.5 text-center transition duration-200 focus-visible:ring-3 focus-visible:ring-[#006B2E]/25 focus-visible:outline-none active:scale-[0.97] min-h-[78px] min-[380px]:rounded-[14px] min-[380px]:px-2 min-[380px]:py-3 min-[420px]:min-h-[84px] min-[420px]:rounded-[16px] sm:min-h-[96px] sm:px-3 sm:py-3.5";
const CARD_SELECTED =
  "border-[#006B2E] bg-[#F2FBF5] shadow-[0_6px_16px_rgba(0,107,46,0.12)]";
const CARD_IDLE =
  "border-[#E5EBE7] bg-white hover:border-[#C5D5CA] hover:bg-[#F8FBF9]";
const CARD_LABEL =
  "mt-1.5 w-full text-balance text-[11.5px] leading-[1.2] font-extrabold tracking-tight transition-colors min-[380px]:mt-2 min-[380px]:text-[12px] min-[420px]:text-[12.5px] sm:text-[13.5px]";

function SelectedTick() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#006B2E] text-white sm:top-2 sm:right-2 sm:h-4.5 sm:w-4.5"
    >
      <svg
        width="9"
        height="9"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="sm:h-[10px] sm:w-[10px]"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

export default function SignupAllergiesStep({
  info,
  allergies,
  isLoadingAllergies,
  allergiesError,
  onRetryAllergies,
  selectedIds,
  onToggleAllergy,
  customNames,
  onRemoveCustomName,
  onOpenCustomAllergies,
  onBack,
  onFinish,
  isSubmitting,
  hasSaveError,
  onExit,
  isExiting = false,
  currentStep = 8,
  totalSteps = 8,
}: SignupAllergiesStepProps) {
  const selectedCount = selectedIds.length + customNames.length;
  const canFinish = allergies !== null && !isSubmitting;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canFinish) return;
    onFinish();
  };

  const finishLabel = hasSaveError
    ? "Retry"
    : selectedCount > 0
      ? `Finish (${selectedCount})`
      : "Finish";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="flex min-h-0 flex-1 flex-col overscroll-contain [@media(max-height:600px)]:overflow-y-auto"
    >
      {/* Header: Progress Bar + Log out, then title */}
      <div className="relative shrink-0 px-3 pt-4 pb-2.5 text-center min-[380px]:px-4 min-[380px]:pt-5 min-[380px]:pb-3 min-[480px]:px-6 sm:px-7 sm:pt-6 sm:pb-4 [@media(max-height:540px)]:pt-3.5 [@media(max-height:540px)]:pb-2">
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

        <h2 className="mt-3 text-balance text-[18px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[380px]:text-[20px] min-[440px]:text-[22.5px] sm:mt-4 sm:text-[26px]">
          {info.title}
        </h2>
        <p className="mx-auto mt-1.5 max-w-[38ch] text-pretty text-[11.5px] leading-[1.42] font-medium text-[#374151] min-[380px]:mt-2 min-[380px]:text-[12.5px] min-[440px]:text-[13.5px] sm:text-[14.5px]">
          {info.description}
        </p>
      </div>

      {/* Scrollable Allergens Grid */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-0.5 pr-2 pb-2.5 pl-3 min-[380px]:pr-3 min-[380px]:pb-3 min-[380px]:pl-4 min-[480px]:pr-4 min-[480px]:pl-6 sm:pr-5 sm:pb-4 sm:pl-7 [scrollbar-gutter:stable] [@media(max-height:600px)]:flex-none [@media(max-height:600px)]:overflow-visible">
        {allergies === null ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-center">
            {isLoadingAllergies || !allergiesError ? (
              <>
                <Loader2
                  size={24}
                  className="animate-spin text-[#006B2E]"
                  aria-hidden="true"
                />
                <p className="text-[13px] font-semibold text-[#374151]">
                  Loading allergies…
                </p>
              </>
            ) : (
              <>
                <p role="alert" className="text-[13px] font-semibold text-[#B91C1C]">
                  {allergiesError}
                </p>
                <button
                  type="button"
                  onClick={onRetryAllergies}
                  className="cursor-pointer rounded-[10px] border border-[#006B2E] px-4 py-2 text-[13px] font-bold text-[#006B2E] transition hover:bg-[#F2FBF5]"
                >
                  Try again
                </button>
              </>
            )}
          </div>
        ) : (
          <div
            role="group"
            aria-label="Select food allergies"
            className="grid grid-cols-2 gap-2 min-[380px]:gap-2.5 min-[420px]:grid-cols-3 sm:gap-3"
          >
            {allergies.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isSubmitting}
                  title={item.detail ?? undefined}
                  onClick={() => onToggleAllergy(item.id)}
                  className={`${CARD_BASE} ${isSelected ? CARD_SELECTED : CARD_IDLE} disabled:cursor-not-allowed`}
                >
                  {isSelected && <SelectedTick />}
                  <RemoteIcon src={item.icon} className="h-7 w-7 shrink-0 rounded-full object-contain transition-transform duration-200 select-none group-hover:scale-110 min-[420px]:h-8 min-[420px]:w-8 sm:h-9 sm:w-9" />
                  <span
                    className={`${CARD_LABEL} ${isSelected ? "text-[#006B2E]" : "text-[#111827]"}`}
                  >
                    {item.name}
                  </span>
                </button>
              );
            })}

            {/* Allergies the user typed in */}
            {customNames.map((name) => (
              <div key={`custom-${name}`} className={`${CARD_BASE} ${CARD_SELECTED} cursor-default`}>
                <button
                  type="button"
                  onClick={() => onRemoveCustomName(name)}
                  disabled={isSubmitting}
                  aria-label={`Remove ${name}`}
                  className="absolute top-1.5 right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-white text-[#4B5563] shadow-xs transition hover:text-[#B91C1C] disabled:cursor-not-allowed sm:top-2 sm:right-2"
                >
                  <X size={12} strokeWidth={2.6} aria-hidden="true" />
                </button>
                <span className={`${CARD_LABEL} mt-0! text-[#006B2E]`}>{name}</span>
              </div>
            ))}

            {/* Write Other Allergies */}
            <button
              type="button"
              onClick={onOpenCustomAllergies}
              disabled={isSubmitting}
              className={`${CARD_BASE} border-dashed border-[#9FC5AE] bg-white hover:bg-[#F8FBF9] disabled:cursor-not-allowed`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2FBF5] text-[#006B2E] sm:h-8 sm:w-8">
                <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
              </span>
              <span className={`${CARD_LABEL} text-[#006B2E]`}>Other</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer: Back + Finish */}
      <div className="shrink-0 border-t border-[#F0F4F1] bg-white px-3 pt-2.5 pb-3.5 min-[380px]:px-4 min-[380px]:pt-3 min-[380px]:pb-4 min-[480px]:px-6 min-[480px]:pt-3.5 min-[480px]:pb-5 sm:px-7 sm:pt-4 sm:pb-6 [@media(max-height:540px)]:pt-2 [@media(max-height:540px)]:pb-3">
        <div className="flex items-center gap-2 min-[380px]:gap-2.5 min-[480px]:gap-3">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            aria-label="Back to diet preference"
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[#111827] transition hover:bg-[#F2F8F4] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 min-[380px]:h-[46px] min-[380px]:w-[46px] min-[420px]:h-[48px] min-[420px]:w-[52px] sm:h-[52px] sm:w-[60px]"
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
            disabled={!canFinish}
            className={`flex h-[44px] min-w-0 flex-1 items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-bold transition focus-visible:ring-2 focus-visible:ring-[#006B2E]/45 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.99] min-[380px]:h-[46px] min-[380px]:text-[14.5px] min-[420px]:h-[48px] min-[420px]:rounded-[13px] min-[420px]:text-[15px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px] ${
              isSubmitting
                ? "cursor-wait bg-[#006B2E]/80 text-white"
                : canFinish
                  ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
                  : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                <span>Saving…</span>
              </>
            ) : (
              finishLabel
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

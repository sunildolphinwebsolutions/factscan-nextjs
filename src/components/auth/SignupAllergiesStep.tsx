"use client";

import React from "react";
import { Loader2, Plus, X } from "lucide-react";
import type { AllergyItem, OnboardingStepText } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";
import OnboardingStepShell from "./OnboardingStepShell";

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
  /** Leave out to hide "Other". */
  onOpenCustomAllergies?: () => void;
  onBack: () => void;
  onFinish: () => void;
  /** Saving (allergies + health profile) is in progress. */
  isSubmitting: boolean;
  /** The last save failed: the main button reads "Retry". */
  hasSaveError: boolean;
  currentStep?: number;
  totalSteps?: number;
}

const CARD_BASE =
  "group relative flex min-h-[116px] w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-[1.5px] px-1.5 py-2.5 text-center transition duration-200 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none active:scale-[0.97] sm:min-h-[132px]";
const CARD_SELECTED = "border-fs-app-green bg-fs-app-mint";
const CARD_IDLE = "border-[#E6E6EA] bg-white hover:border-[#C5D5CA]";
const CARD_LABEL =
  "w-full text-balance break-words text-[13px] leading-[1.2] font-semibold transition-colors sm:text-[15px]";

function SelectedTick() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-fs-app-green text-white sm:top-2 sm:right-2 sm:h-4.5 sm:w-4.5"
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
    <OnboardingStepShell
      title={info.title}
      description={info.description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to diet preference"
      onSubmit={handleSubmit}
      submitLabel={finishLabel}
      canSubmit={canFinish}
      isSubmitting={isSubmitting}
    >
      {allergies === null ? (
        <div className="flex min-h-[180px] flex-1 flex-col items-center justify-center gap-3 text-center">
          {isLoadingAllergies || !allergiesError ? (
            <>
              <Loader2
                size={24}
                className="animate-spin text-fs-app-green"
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
                className="cursor-pointer rounded-[10px] border border-fs-app-green px-4 py-2 text-[13px] font-bold text-fs-app-green transition hover:bg-fs-app-mint"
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
          className="grid shrink-0 grid-cols-3 gap-2.5 pb-1 min-[380px]:gap-4 sm:gap-3.5"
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
                <RemoteIcon src={item.icon} className="h-[54px] w-[54px] shrink-0 rounded-full object-cover transition-transform duration-200 select-none group-hover:scale-105 sm:h-16 sm:w-16" />
                <span
                  className={`${CARD_LABEL} ${isSelected ? "text-fs-app-green" : "text-[#0A0A0A]"}`}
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
              <span className={`${CARD_LABEL} text-fs-app-green`}>{name}</span>
            </div>
          ))}

          {/* Write Other Allergies */}
          {onOpenCustomAllergies && (
            <button
              type="button"
              onClick={onOpenCustomAllergies}
              disabled={isSubmitting}
              className={`${CARD_BASE} border-[#E6E6EA] bg-white hover:border-[#C5D5CA] disabled:cursor-not-allowed`}
            >
              <span className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-fs-app-mint text-fs-app-green sm:h-16 sm:w-16">
                <Plus size={24} strokeWidth={2.4} aria-hidden="true" />
              </span>
              <span className={`${CARD_LABEL} text-[#0A0A0A]`}>Other</span>
            </button>
          )}
        </div>
      )}
    </OnboardingStepShell>
  );
}

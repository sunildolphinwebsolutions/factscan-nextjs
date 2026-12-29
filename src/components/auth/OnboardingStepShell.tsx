"use client";

import {
  createContext,
  useContext,
  type FormEvent,
  type ReactNode,
} from "react";
import { Loader2 } from "lucide-react";
import OnboardingProgressBar from "./OnboardingProgressBar";

/**
 * Set around a step on the "Edit Personalisation Details" page: the page has
 * its own heading and back button, so the step shows only its input and "Save".
 */
export const StepEditContext = createContext<{ isSaving: boolean } | null>(null);

interface OnboardingStepShellProps {
  /** Left out when the step shows its own heading (name step). */
  title?: string;
  description?: string;
  /** Left out on steps that are not one of the numbered questions. */
  progress?: { currentStep: number; totalSteps: number };
  /** Left out when there is nothing to go back to. */
  onBack?: () => void;
  /** Where "Back" goes, for screen readers, e.g. "Back to age". */
  backLabel?: string;
  onSubmit: (e: FormEvent) => void;
  submitLabel?: string;
  canSubmit?: boolean;
  isSubmitting?: boolean;
  /** Layout of the area between the heading and the buttons. */
  bodyClassName?: string;
  children: ReactNode;
}

/**
 * Layout of every onboarding step, the same as in the mobile app: progress and
 * heading at the top, Back / Next at the bottom, and the content filling the
 * space in between. Needs a flex column parent with a bounded height. The
 * content scrolls when it does not fit; on very low screens (a phone held
 * sideways) the whole step scrolls instead.
 */
export default function OnboardingStepShell({
  title,
  description,
  progress,
  onBack,
  backLabel = "Back",
  onSubmit,
  submitLabel = "Next",
  canSubmit = true,
  isSubmitting: isStepSubmitting = false,
  bodyClassName = "px-5",
  children,
}: OnboardingStepShellProps) {
  const edit = useContext(StepEditContext);
  const isSubmitting = isStepSubmitting || Boolean(edit?.isSaving);

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="flex min-h-0 flex-1 flex-col [@media(max-height:520px)]:overflow-y-auto"
    >
      {progress && !edit && (
        <div className="shrink-0 px-5 pt-1">
          <OnboardingProgressBar {...progress} />
        </div>
      )}

      {title && !edit && (
        <div className="mt-6 shrink-0 px-5 text-center [@media(max-height:720px)]:mt-3 sm:mt-8 sm:[@media(max-height:800px)]:mt-4">
          <h2 className="text-balance text-[20px] leading-[1.25] font-bold tracking-tight text-[#0A0A0A] sm:text-[28px]">
            {title}
          </h2>
          {description && (
            <p className="mt-1.5 text-pretty text-[13px] leading-[1.4] font-medium text-[#6F6F76] sm:text-[16px]">
              {description}
            </p>
          )}
        </div>
      )}

      <div
        className={`flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain py-5 [@media(max-height:720px)]:py-2.5 [@media(max-height:520px)]:flex-none [@media(max-height:520px)]:overflow-visible ${bodyClassName}`}
      >
        {children}
      </div>

      <div className="flex shrink-0 gap-4 px-5 pt-3 pb-4 sm:pb-0 [@media(max-height:720px)]:pb-2">
        {onBack && !edit && (
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            aria-label={backLabel}
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border-[1.5px] border-fs-app-green bg-white text-fs-app-green transition hover:bg-fs-app-mint focus-visible:ring-3 focus-visible:ring-fs-app-green/35 focus-visible:outline-none active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 sm:h-[54px] sm:w-[54px]"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
        )}

        <button
          type="submit"
          disabled={!canSubmit || isSubmitting}
          className={`flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-[12px] px-4 py-2 text-[17px] leading-tight font-semibold text-white transition focus-visible:ring-3 focus-visible:ring-fs-app-green/35 focus-visible:ring-offset-1 focus-visible:outline-none sm:min-h-[54px] sm:text-[18px] ${
            isSubmitting
              ? "cursor-wait bg-fs-app-green/80"
              : canSubmit
                ? "cursor-pointer bg-fs-app-green hover:bg-fs-app-green-hover"
                : "cursor-not-allowed bg-fs-app-green-disabled"
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              <span>Saving…</span>
            </>
          ) : (
            edit ? "Save" : submitLabel
          )}
        </button>
      </div>
    </form>
  );
}

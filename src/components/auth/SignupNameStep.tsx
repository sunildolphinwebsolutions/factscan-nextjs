"use client";

import React, { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import LemonIllustration from "./LemonIllustration";
import OnboardingExitButton from "./OnboardingExitButton";

import {
  PROFILE_NAME_MAX_LENGTH as NAME_MAX_LENGTH,
  PROFILE_NAME_MIN_LENGTH as NAME_MIN_LENGTH,
} from "@/lib/auth/validation";

interface SignupNameStepProps {
  name: string;
  onChangeName: (value: string) => void;
  /** Hidden when not given (first screen after login). */
  onBack?: () => void;
  onSubmit: () => void;
  /** Saving the name is in progress. */
  isSubmitting?: boolean;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  autoFocus?: boolean;
}

export default function SignupNameStep({
  name,
  onChangeName,
  onBack,
  onSubmit,
  isSubmitting = false,
  onExit,
  isExiting = false,
  autoFocus = true,
}: SignupNameStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, [autoFocus]);

  const trimmedName = name.trim();
  const isNameValid = trimmedName.length >= NAME_MIN_LENGTH;
  const canSubmit = isNameValid && !isSubmitting;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-5 pb-6 min-[400px]:px-6 min-[400px]:pt-6 min-[400px]:pb-7 sm:px-8 sm:pt-7 sm:pb-8 [@media(max-height:560px)]:pt-4 [@media(max-height:560px)]:pb-5"
    >
      {/* Log out (onboarding is mandatory, so there is no close button) */}
      <OnboardingExitButton
        onClick={onExit}
        isBusy={isExiting}
        className="absolute top-3 right-3 sm:top-4 sm:right-4"
      />

      {/* Lemon illustration */}
      <div className="flex justify-center">
        <LemonIllustration />
      </div>

      {/* Heading & Subtitle */}
      <div className="mt-2 text-center sm:mt-3">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          Let&apos;s Go! Scan With Facts
        </h2>
        <p className="mt-1.5 text-[13px] font-medium text-[#374151] min-[400px]:mt-2 min-[400px]:text-[14px] sm:text-[15px]">
          What should we call you?
        </p>
      </div>

      {/* Name Input */}
      <div className="mt-5 sm:mt-6">
        <label htmlFor="signup-full-name" className="sr-only">
          Your name
        </label>
        <input
          ref={inputRef}
          id="signup-full-name"
          type="text"
          autoComplete="name"
          placeholder="Enter your name"
          maxLength={NAME_MAX_LENGTH}
          readOnly={isSubmitting}
          value={name}
          onChange={(e) => onChangeName(e.target.value)}
          className="h-[48px] w-full rounded-[13px] border-[1.5px] border-[#CFDDD4] bg-white px-4 text-[16px] font-semibold text-[#111827] placeholder:text-[14.5px] placeholder:font-medium placeholder:text-[#9CA3AF] transition focus:border-[#111827] focus:shadow-[0_0_0_4px_rgba(0,168,89,0.14)] focus:outline-none min-[400px]:h-[52px] min-[400px]:rounded-[14px] min-[400px]:placeholder:text-[15.5px] sm:h-[56px]"
        />
      </div>

      {/* Back + Submit Row */}
      <div className="mt-5 flex items-center gap-2.5 min-[400px]:mt-6 min-[400px]:gap-3 sm:mt-7">
        {onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          aria-label="Back"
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
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          aria-busy={isSubmitting}
          className={`flex h-[46px] flex-1 items-center justify-center gap-2 rounded-[12px] text-[14.5px] font-bold transition min-[400px]:h-[50px] min-[400px]:rounded-[13px] min-[400px]:text-[15.5px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px] ${
            isSubmitting
              ? "cursor-wait bg-[#006B2E]/80 text-white"
              : isNameValid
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
            "Submit"
          )}
        </button>
      </div>
    </form>
  );
}

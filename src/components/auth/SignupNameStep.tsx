"use client";

import React, { useEffect, useRef } from "react";
import LemonIllustration from "./LemonIllustration";
import OnboardingStepShell from "./OnboardingStepShell";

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
  /** How many questions follow, so the user knows what is coming. */
  questionCount: number;
  /** Saving the name is in progress. */
  isSubmitting?: boolean;
  autoFocus?: boolean;
}

export default function SignupNameStep({
  name,
  onChangeName,
  onBack,
  onSubmit,
  questionCount,
  isSubmitting = false,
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
    <OnboardingStepShell
      onBack={onBack}
      onSubmit={handleFormSubmit}
      submitLabel="Submit"
      canSubmit={isNameValid}
      isSubmitting={isSubmitting}
      bodyClassName="justify-center px-5"
    >
      {/* Lemon illustration */}
      <div className="flex justify-center">
        <LemonIllustration className="h-[110px] w-[110px] sm:h-[150px] sm:w-[150px]" />
      </div>

      {/* Heading & Subtitle */}
      <div className="mt-2 text-center sm:mt-3">
        <h2 className="text-balance text-[20px] leading-[1.25] font-bold tracking-tight text-[#0A0A0A] sm:text-[28px]">
          Let&apos;s Go! Scan With Facts
        </h2>
        <p className="mt-1.5 text-[13px] font-medium text-[#374151] min-[400px]:mt-2 min-[400px]:text-[14px] sm:text-[15px]">
          What should we call you?
        </p>
        <p className="mt-1 text-[13px] font-medium text-[#5F7368] sm:text-[14px]">
          Then {questionCount} quick questions to set up your profile.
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
          className="h-[48px] w-full rounded-[13px] border-[1.5px] border-[#CFDDD4] bg-white px-4 text-[16px] font-semibold text-[#111827] placeholder:text-[14.5px] placeholder:font-medium placeholder:text-[#9CA3AF] transition focus:border-fs-app-green focus:shadow-[0_0_0_4px_rgba(1,178,74,0.14)] focus:outline-none min-[400px]:h-[52px] min-[400px]:rounded-[14px] min-[400px]:placeholder:text-[15.5px] sm:h-[56px]"
        />
      </div>
    </OnboardingStepShell>
  );
}

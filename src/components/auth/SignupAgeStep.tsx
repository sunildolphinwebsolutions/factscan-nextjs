"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import type { AgeStepInfo } from "@/types/onboarding";
import {
  DOB_PLACEHOLDER,
  ageFromDob,
  dobToIso,
  isoToDob,
  isoYearsAgo,
  maskDob,
  parseDob,
  shiftDobToAge,
} from "@/lib/onboarding/dob";
import OnboardingStepShell from "./OnboardingStepShell";

interface SignupAgeStepProps {
  info: AgeStepInfo;
  age: number;
  /** `DD/MM/YYYY` as typed, or `""` when the user picked an age instead. */
  dob: string;
  onChangeAge: (value: number) => void;
  onChangeDob: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupAgeStep({
  info,
  age,
  dob,
  onChangeAge,
  onChangeDob,
  onBack,
  onNext,
  currentStep = 2,
  totalSteps = 8,
}: SignupAgeStepProps) {
  const MIN_AGE = info.min;
  const MAX_AGE = info.max;
  const clampAge = (value: number) =>
    Math.max(MIN_AGE, Math.min(MAX_AGE, value));
  const [dobError, setDobError] = useState<string | null>(null);
  const nativeDateRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef<number | null>(null);
  const selectAgeRef = useRef<(nextRaw: number) => void>(() => {});
  const ageRef = useRef(age);

  const visibleAges = useMemo(
    () => [age - 2, age - 1, age, age + 1, age + 2],
    [age]
  );

  const maxIsoDate = useMemo(() => isoYearsAgo(MIN_AGE), [MIN_AGE]);
  const minIsoDate = useMemo(() => isoYearsAgo(MAX_AGE), [MAX_AGE]);

  const selectAge = (nextRaw: number) => {
    const nextAge = clampAge(nextRaw);
    onChangeAge(nextAge);
    if (dob && parseDob(dob)) {
      onChangeDob(shiftDobToAge(dob, nextAge));
      setDobError(null);
    }
  };

  useEffect(() => {
    ageRef.current = age;
    selectAgeRef.current = selectAge;
  });

  useEffect(() => {
    const el = pickerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta > 0) selectAgeRef.current(ageRef.current + 1);
      else if (delta < 0) selectAgeRef.current(ageRef.current - 1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const applyDobValue = (formatted: string) => {
    onChangeDob(formatted);
    if (!formatted) {
      setDobError(null);
      return;
    }
    if (formatted.length < 10) {
      setDobError(null);
      return;
    }
    const parsed = parseDob(formatted);
    if (!parsed) {
      setDobError(`Please enter a valid date (${DOB_PLACEHOLDER}).`);
      return;
    }
    const computedAge = ageFromDob(parsed);
    if (computedAge < MIN_AGE) {
      setDobError(`You must be at least ${MIN_AGE} years old.`);
      return;
    }
    if (computedAge > MAX_AGE) {
      setDobError(`Please enter a valid birthdate (up to age ${MAX_AGE}).`);
      return;
    }
    setDobError(null);
    onChangeAge(computedAge);
  };

  const handleDobInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = maskDob(e.target.value);
    applyDobValue(formatted);
  };

  const handleNativeDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const iso = e.target.value;
    if (!iso) return;
    applyDobValue(isoToDob(iso));
  };

  const handleOpenCalendar = () => {
    const input = nativeDateRef.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
        return;
      } catch {
        // Fall through to click/focus
      }
    }
    input.focus();
    input.click();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const diff = dragStartXRef.current - e.clientX;
    if (Math.abs(diff) >= 28) {
      selectAge(age + (diff > 0 ? 1 : -1));
      dragStartXRef.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    dragStartXRef.current = null;
  };

  const hasIncompleteDob = dob.length > 0 && dob.length < 10;
  const canProceed = !dobError && !hasIncompleteDob;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasIncompleteDob) {
      setDobError(`Please enter your full birthdate (${DOB_PLACEHOLDER}).`);
      return;
    }
    if (!canProceed) return;
    onNext();
  };

  return (
    <OnboardingStepShell
      title={info.title}
      description={info.description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to gender"
      onSubmit={handleSubmit}
      canSubmit={canProceed}
      bodyClassName="items-center justify-evenly gap-2.5 px-5"
    >
      <div className="relative max-h-[204px] min-h-[96px] w-full flex-1 sm:max-h-[260px]">
        <OnboardingMascot
          variant="default"
          sizes="260px"
          eager
          className="absolute inset-0 h-full w-full"
        />
      </div>

      {/* Horizontal Age Picker (fixed height & slot keys prevent layout shifts) */}
      <div
        ref={pickerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        role="group"
        aria-label="Select your age"
        className="grid h-[86px] w-full shrink-0 touch-pan-y grid-cols-[1fr_1fr_86px_1fr_1fr] items-center gap-1 select-none sm:h-[98px] sm:grid-cols-[1fr_1fr_98px_1fr_1fr] [@media(max-height:720px)]:h-[70px] [@media(max-height:720px)]:grid-cols-[1fr_1fr_70px_1fr_1fr]"
      >
        {visibleAges.map((val, idx) => {
          const distance = Math.abs(idx - 2);
          const isDisabled = val < MIN_AGE || val > MAX_AGE;

          if (isDisabled) {
            return (
              <span
                key={`slot-${idx}`}
                className="h-full w-full"
                aria-hidden="true"
              />
            );
          }

          return (
            <button
              key={`slot-${idx}`}
              type="button"
              onClick={() => selectAge(val)}
              aria-pressed={distance === 0}
              aria-label={`${val} years old`}
              className={`flex h-full w-full cursor-pointer items-center justify-center rounded-[18px] leading-none tabular-nums transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none ${
                distance === 0
                  ? "border-2 border-fs-app-green bg-fs-app-mint text-[32px] font-bold text-fs-app-green sm:text-[36px]"
                  : distance === 1
                    ? "text-[25px] font-semibold text-fs-app-green/50 hover:text-fs-app-green"
                    : "text-[19px] font-semibold text-fs-app-green/35 hover:text-fs-app-green"
              }`}
            >
              {val}
            </button>
          );
        })}
      </div>

      {/* "or" Divider */}
      <div className="flex w-full shrink-0 items-center gap-6">
        <div className="h-px flex-1 bg-[#E8E8EC]" />
        <span className="text-[17px] leading-tight font-medium text-[#6F6F76]">or</span>
        <div className="h-px flex-1 bg-[#E8E8EC]" />
      </div>

      {/* Enter Birthdate */}
      <div className="w-full max-w-[400px] shrink-0 min-[360px]:w-[84%]">
        <label
          htmlFor="signup-dob"
          className="block text-center text-[17px] leading-tight font-bold text-[#0A0A0A]"
        >
          {info.dob_text}
        </label>

        <div
          className={`relative mt-2.5 flex h-[50px] items-center rounded-[12px] border-[1.5px] bg-fs-app-mint px-2.5 transition ${
            dobError
              ? "border-[#DC2626] focus-within:ring-3 focus-within:ring-[#FEE2E2]"
              : "border-transparent focus-within:border-fs-app-green focus-within:ring-3 focus-within:ring-[#DCFCE7]"
          }`}
        >
          <span className="h-8 w-8 shrink-0" aria-hidden="true" />
          <input
            id="signup-dob"
            type="text"
            inputMode="numeric"
            placeholder={DOB_PLACEHOLDER}
            maxLength={10}
            value={dob}
            onChange={handleDobInputChange}
            aria-invalid={Boolean(dobError)}
            aria-describedby={dobError ? "signup-dob-error" : undefined}
            className="min-w-0 flex-1 bg-transparent text-center text-[18px] font-bold text-fs-app-green tabular-nums placeholder:text-fs-app-green focus:outline-none"
          />

          {/* Hidden native date input for reliable calendar popup */}
          <input
            ref={nativeDateRef}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            min={minIsoDate}
            max={maxIsoDate}
            value={dobToIso(dob)}
            onChange={handleNativeDateChange}
            className="pointer-events-none absolute right-2.5 h-8 w-8 opacity-0"
          />

          <button
            type="button"
            onClick={handleOpenCalendar}
            aria-label="Open calendar to pick birthdate"
            className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fs-app-green transition hover:bg-[#DCFCE7]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
          </button>
        </div>

        <div className="mt-1.5 min-h-[18px] sm:min-h-[20px]">
          {dobError && (
            <p
              id="signup-dob-error"
              role="alert"
              className="text-center text-[11.5px] font-semibold text-[#DC2626] sm:text-[12.5px]"
            >
              {dobError}
            </p>
          )}
        </div>
      </div>
    </OnboardingStepShell>
  );
}

"use client";

import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import {
  EditStage,
  EditStageMascot,
} from "@/components/personalisation/EditStage";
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
import OnboardingStepShell, { StepEditContext } from "./OnboardingStepShell";

/** By distance from the selected age. */
const AGE_CLASSES = [
  "rounded-[18px] border-2 border-fs-app-green bg-fs-app-mint text-[32px] font-bold text-fs-app-green sm:text-[36px]",
  "rounded-[18px] text-[25px] font-semibold text-fs-app-green/50 hover:text-fs-app-green",
  "rounded-[18px] text-[19px] font-semibold text-fs-app-green/35 hover:text-fs-app-green",
];
const EDIT_AGE_CLASSES = [
  "rounded-[22px] bg-[#007A37] text-[48px] font-extrabold tracking-[-0.03em] text-white",
  "rounded-[22px] text-[26px] font-extrabold tracking-[-0.03em] text-[#40614E] hover:bg-white/70",
  "rounded-[22px] text-[19px] font-extrabold tracking-[-0.03em] text-[#40614E] hover:bg-white/70",
];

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
  const isEdit = useContext(StepEditContext) !== null;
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

  const mascot = isEdit ? (
    <EditStage className="md:flex-[1_1_0%]">
      <EditStageMascot variant="default" />
    </EditStage>
  ) : (
    <div className="relative max-h-[204px] min-h-[96px] w-full flex-1 sm:max-h-[260px]">
      <OnboardingMascot
        variant="default"
        sizes="260px"
        eager
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );

  const fields = (
    <>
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
        className={
          isEdit
            ? "grid h-[104px] w-full shrink-0 touch-pan-y grid-cols-[1fr_1fr_1.7fr_1fr_1fr] items-center gap-1.5 select-none"
            : "grid h-[86px] w-full shrink-0 touch-pan-y grid-cols-[1fr_1fr_86px_1fr_1fr] items-center gap-1 select-none sm:h-[98px] sm:grid-cols-[1fr_1fr_98px_1fr_1fr] [@media(max-height:720px)]:h-[70px] [@media(max-height:720px)]:grid-cols-[1fr_1fr_70px_1fr_1fr]"
        }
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
              className={`flex h-full w-full cursor-pointer items-center justify-center leading-none tabular-nums transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none ${(isEdit ? EDIT_AGE_CLASSES : AGE_CLASSES)[distance]}`}
            >
              {val}
            </button>
          );
        })}
      </div>

      {/* "or" Divider */}
      <div className={`flex w-full shrink-0 items-center ${isEdit ? "gap-4" : "gap-6"}`}>
        <div className={`h-px flex-1 ${isEdit ? "bg-[#CFE0D6]" : "bg-[#E8E8EC]"}`} />
        <span className="text-[17px] leading-tight font-medium text-[#6F6F76]">or</span>
        <div className={`h-px flex-1 ${isEdit ? "bg-[#CFE0D6]" : "bg-[#E8E8EC]"}`} />
      </div>

      {/* Enter Birthdate */}
      <div
        className={
          isEdit
            ? "w-full"
            : "w-full max-w-[400px] shrink-0 min-[360px]:w-[84%]"
        }
      >
        <label
          htmlFor="signup-dob"
          className={`block leading-tight font-bold ${
            isEdit ? "text-[15px]" : "text-center text-[17px] text-[#0A0A0A]"
          }`}
        >
          {info.dob_text}
        </label>

        <div
          className={`relative flex items-center border-[1.5px] px-2.5 transition ${
            isEdit
              ? "mt-2 h-14 rounded-[14px] bg-white"
              : "mt-2.5 h-[50px] rounded-[12px] bg-fs-app-mint"
          } ${
            dobError
              ? "border-[#DC2626] focus-within:ring-3 focus-within:ring-[#FEE2E2]"
              : `${isEdit ? "border-[#C9DCD1]" : "border-transparent"} focus-within:border-fs-app-green focus-within:ring-3 focus-within:ring-[#DCFCE7]`
          }`}
        >
          {!isEdit && <span className="h-8 w-8 shrink-0" aria-hidden="true" />}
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
            className={`min-w-0 flex-1 bg-transparent text-[18px] font-bold tabular-nums focus:outline-none ${
              isEdit
                ? "px-2 text-[#14261B] placeholder:text-[#5F6E65]"
                : "text-center text-fs-app-green placeholder:text-fs-app-green"
            }`}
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
    </>
  );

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
      {isEdit ? (
        <div className="flex flex-col gap-5 md:flex-row md:items-center lg:gap-9">
          {mascot}
          <div className="flex min-w-0 flex-col gap-6 md:flex-[1.35_1_0%]">
            {fields}
          </div>
        </div>
      ) : (
        <>
          {mascot}
          {fields}
        </>
      )}
    </OnboardingStepShell>
  );
}

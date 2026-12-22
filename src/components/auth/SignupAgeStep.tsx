"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import LemonIllustration from "./LemonIllustration";
import OnboardingProgressBar from "./OnboardingProgressBar";

const MIN_AGE = 18;
const MAX_AGE = 100;

interface SignupAgeStepProps {
  age: number;
  dob: string; // Display format DD-MM-YYYY (or empty string)
  onChangeAge: (value: number) => void;
  onChangeDob: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
  currentStep?: number;
  totalSteps?: number;
}

function clampAge(value: number): number {
  return Math.max(MIN_AGE, Math.min(MAX_AGE, value));
}

function formatDobMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
}

function parseDmyToDate(dmy: string): Date | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dmy);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function dmyToIso(dmy: string): string {
  const parsed = parseDmyToDate(dmy);
  if (!parsed) return "";
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isoToDmy(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return "";
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function calculateAgeFromDate(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }
  return age;
}

function shiftDobToAge(dmy: string, targetAge: number): string {
  const parsed = parseDmyToDate(dmy);
  if (!parsed) return dmy;
  const today = new Date();
  const hadBirthdayThisYear =
    today.getMonth() > parsed.getMonth() ||
    (today.getMonth() === parsed.getMonth() &&
      today.getDate() >= parsed.getDate());
  const targetYear =
    today.getFullYear() - targetAge - (hadBirthdayThisYear ? 0 : 1);
  const month = parsed.getMonth();
  const maxDayInMonth = new Date(targetYear, month + 1, 0).getDate();
  const day = Math.min(parsed.getDate(), maxDayInMonth);
  return `${String(day).padStart(2, "0")}-${String(month + 1).padStart(2, "0")}-${targetYear}`;
}

export default function SignupAgeStep({
  age,
  dob,
  onChangeAge,
  onChangeDob,
  onBack,
  onNext,
  onClose,
  currentStep = 2,
  totalSteps = 7,
}: SignupAgeStepProps) {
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

  const maxIsoDate = useMemo(() => {
    const today = new Date();
    const maxDate = new Date(
      today.getFullYear() - MIN_AGE,
      today.getMonth(),
      today.getDate()
    );
    return `${maxDate.getFullYear()}-${String(maxDate.getMonth() + 1).padStart(2, "0")}-${String(maxDate.getDate()).padStart(2, "0")}`;
  }, []);

  const minIsoDate = useMemo(() => {
    const today = new Date();
    const minDate = new Date(
      today.getFullYear() - MAX_AGE,
      today.getMonth(),
      today.getDate()
    );
    return `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, "0")}-${String(minDate.getDate()).padStart(2, "0")}`;
  }, []);

  const selectAge = (nextRaw: number) => {
    const nextAge = clampAge(nextRaw);
    onChangeAge(nextAge);
    if (dob && parseDmyToDate(dob)) {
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
    const parsed = parseDmyToDate(formatted);
    if (!parsed) {
      setDobError("Please enter a valid date (DD-MM-YYYY).");
      return;
    }
    const computedAge = calculateAgeFromDate(parsed);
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
    const formatted = formatDobMask(e.target.value);
    applyDobValue(formatted);
  };

  const handleNativeDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const iso = e.target.value;
    if (!iso) return;
    applyDobValue(isoToDmy(iso));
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
      setDobError("Please enter your full birthdate (DD-MM-YYYY).");
      return;
    }
    if (!canProceed) return;
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-8 sm:pt-6 sm:pb-8 [@media(max-height:580px)]:pt-3.5 [@media(max-height:580px)]:pb-4"
    >
      {/* Header: Progress Bar + Aligned Close Button */}
      <div className="flex items-center justify-between gap-2">
        <span className="h-8 w-8 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <OnboardingProgressBar
            currentStep={currentStep}
            totalSteps={totalSteps}
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close signup modal"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Heading & Subtitle */}
      <div className="mt-3 text-center sm:mt-4 [@media(max-height:580px)]:mt-2">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          How Old Are You?
        </h2>
        <p className="mt-1.5 text-[12.5px] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          Your body&apos;s nutrition needs change as you grow.
        </p>
      </div>

      {/* Lemon Illustration */}
      <div className="mt-2 flex justify-center sm:mt-3">
        <LemonIllustration className="h-[74px] w-[74px] min-[400px]:h-[88px] min-[400px]:w-[88px] sm:h-[98px] sm:w-[98px]" />
      </div>

      {/* Horizontal Age Picker (fixed height & slot keys prevent popup shake) */}
      <div
        ref={pickerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        role="group"
        aria-label="Select your age"
        className="mt-1 grid h-[46px] grid-cols-5 items-center justify-items-center select-none touch-pan-y min-[400px]:h-[52px] sm:mt-2 sm:h-[56px]"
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
              className={`flex h-full w-full cursor-pointer items-center justify-center leading-none tabular-nums transition-colors duration-150 focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-[#006B2E]/40 focus-visible:outline-none ${
                distance === 0
                  ? "text-[28px] font-extrabold text-[#111827] min-[360px]:text-[32px] min-[400px]:text-[40px] sm:text-[44px]"
                  : distance === 1
                    ? "text-[19px] font-bold text-[#42B87A] hover:text-[#006B2E] min-[360px]:text-[21px] min-[400px]:text-[25px] sm:text-[28px]"
                    : "text-[14px] font-semibold text-[#A3D9BB] hover:text-[#42B87A] min-[360px]:text-[15.5px] min-[400px]:text-[18px] sm:text-[20px]"
              }`}
            >
              {val}
            </button>
          );
        })}
      </div>

      {/* "or" Divider */}
      <div className="my-4 flex items-center gap-3 sm:my-5">
        <div className="h-px flex-1 bg-[#E5EBE7]" />
        <span className="text-[12px] font-semibold text-[#9CA3AF] sm:text-[13px]">
          or
        </span>
        <div className="h-px flex-1 bg-[#E5EBE7]" />
      </div>

      {/* Enter Birthdate */}
      <div>
        <label
          htmlFor="signup-dob"
          className="block text-center text-[13.5px] font-extrabold text-[#111827] min-[400px]:text-[14.5px] sm:text-[15.5px]"
        >
          Enter Birthdate
        </label>

        <div
          className={`relative mt-2.5 flex h-[48px] items-center rounded-[13px] border-[1.5px] bg-[#F2FBF5] px-2.5 transition min-[400px]:h-[52px] min-[400px]:rounded-[14px] min-[400px]:px-3 sm:h-[54px] ${
            dobError
              ? "border-[#DC2626] focus-within:ring-3 focus-within:ring-[#FEE2E2]"
              : "border-transparent focus-within:border-[#006B2E] focus-within:ring-3 focus-within:ring-[#DCFCE7]"
          }`}
        >
          <span className="h-8 w-8 shrink-0" aria-hidden="true" />
          <input
            id="signup-dob"
            type="text"
            inputMode="numeric"
            placeholder="DD-MM-YYYY"
            maxLength={10}
            value={dob}
            onChange={handleDobInputChange}
            aria-invalid={Boolean(dobError)}
            aria-describedby={dobError ? "signup-dob-error" : undefined}
            className="min-w-0 flex-1 bg-transparent text-center text-[16px] font-bold tracking-[0.05em] text-[#111827] tabular-nums placeholder:text-[14.5px] placeholder:font-semibold placeholder:tracking-normal placeholder:text-[#7D9186] focus:outline-none min-[400px]:text-[16.5px] min-[400px]:placeholder:text-[15.5px] sm:text-[17px]"
          />

          {/* Hidden native date input for reliable calendar popup */}
          <input
            ref={nativeDateRef}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            min={minIsoDate}
            max={maxIsoDate}
            value={dmyToIso(dob)}
            onChange={handleNativeDateChange}
            className="pointer-events-none absolute right-2.5 h-8 w-8 opacity-0"
          />

          <button
            type="button"
            onClick={handleOpenCalendar}
            aria-label="Open calendar to pick birthdate"
            className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#111827] transition hover:bg-[#DCFCE7]/70"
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

      {/* Back + Next Row */}
      <div className="mt-2.5 flex items-center gap-2.5 min-[400px]:mt-3 min-[400px]:gap-3 sm:mt-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to gender"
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

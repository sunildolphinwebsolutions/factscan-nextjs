"use client";

import React, { useEffect, useRef, useState } from "react";
import LemonIllustration from "./LemonIllustration";
import type { MeasurementStepInfo } from "@/types/onboarding";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

const TICK_SPACING_PX = 10;
/** Used only if the API sends no `kg` option. */
const FALLBACK_KG_LIMITS = { min: 25, max: 250 } as const;

/** The API's kg limits (the weight is always stored and sent in kg). */
export function getWeightKgLimits(info: MeasurementStepInfo): {
  min: number;
  max: number;
} {
  const kg = info.options.find((option) => option.key === "kg");
  return kg && kg.max > kg.min
    ? { min: kg.min, max: kg.max }
    : FALLBACK_KG_LIMITS;
}

interface SignupWeightStepProps {
  info: MeasurementStepInfo;
  weightKg: number;
  onChangeWeightKg: (value: number) => void;
  onBack: () => void;
  onNext: () => void;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

function BalanceScaleIcon() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="sm:h-[38px] sm:w-[38px]"
    >
      {/* Center pillar & base */}
      <path
        d="M20 7V33"
        stroke="#A78BFA"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="13" y="32" width="14" height="3.2" rx="1.6" fill="#F59E0B" />
      <rect x="15.5" y="29.5" width="9" height="2.8" rx="1.4" fill="#FBBF24" />
      {/* Crossbar */}
      <path
        d="M8.5 12.5H31.5"
        stroke="#A78BFA"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="20" cy="8" r="2.2" fill="#F59E0B" />
      {/* Left pan strings */}
      <path
        d="M9.5 13L5.5 22.5M9.5 13L13.5 22.5"
        stroke="#C4B5FD"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Left pan */}
      <path
        d="M4.5 22.5H14.5C14.5 25.3 12.3 27.5 9.5 27.5C6.7 27.5 4.5 25.3 4.5 22.5Z"
        fill="#FBBF24"
      />
      <path d="M4.5 22.5H14.5" stroke="#F59E0B" strokeWidth="1.2" />
      {/* Right pan strings */}
      <path
        d="M30.5 13L26.5 22.5M30.5 13L34.5 22.5"
        stroke="#C4B5FD"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Right pan */}
      <path
        d="M25.5 22.5H35.5C35.5 25.3 33.3 27.5 30.5 27.5C27.7 27.5 25.5 25.3 25.5 22.5Z"
        fill="#FBBF24"
      />
      <path d="M25.5 22.5H35.5" stroke="#F59E0B" strokeWidth="1.2" />
    </svg>
  );
}

export default function SignupWeightStep({
  info,
  weightKg,
  onChangeWeightKg,
  onBack,
  onNext,
  onExit,
  isExiting = false,
  currentStep = 4,
  totalSteps = 8,
}: SignupWeightStepProps) {
  const { min: MIN_WEIGHT_KG, max: MAX_WEIGHT_KG } = getWeightKgLimits(info);
  const clampWeight = (value: number) =>
    Math.max(MIN_WEIGHT_KG, Math.min(MAX_WEIGHT_KG, Math.round(value)));
  const ALL_WEIGHTS = Array.from(
    { length: MAX_WEIGHT_KG - MIN_WEIGHT_KG + 1 },
    (_, idx) => MIN_WEIGHT_KG + idx
  );
  const unitLabel =
    info.options.find((option) => option.key === "kg")?.label ?? "Kg";
  const rulerRef = useRef<HTMLDivElement>(null);
  const weightRef = useRef(weightKg);
  const onChangeRef = useRef(onChangeWeightKg);
  const dragStateRef = useRef<{ startX: number; startWeight: number } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    weightRef.current = weightKg;
    onChangeRef.current = onChangeWeightKg;
  });

  // Non-passive wheel listener so scrolling the ruler doesn't scroll the modal or warn
  useEffect(() => {
    const el = rulerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;
      const step = delta > 0 ? 1 : -1;
      const next = Math.round(weightRef.current + step);
      onChangeRef.current(
        Math.max(MIN_WEIGHT_KG, Math.min(MAX_WEIGHT_KG, next))
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [MIN_WEIGHT_KG, MAX_WEIGHT_KG]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startWeight: weightKg,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const deltaX = e.clientX - drag.startX;
    const nextWeight = clampWeight(
      drag.startWeight - deltaX / TICK_SPACING_PX
    );
    if (nextWeight !== weightKg) {
      onChangeWeightKg(nextWeight);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChangeWeightKg(clampWeight(weightKg + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChangeWeightKg(clampWeight(weightKg - 1));
    } else if (e.key === "PageUp") {
      e.preventDefault();
      onChangeWeightKg(clampWeight(weightKg + 5));
    } else if (e.key === "PageDown") {
      e.preventDefault();
      onChangeWeightKg(clampWeight(weightKg - 5));
    }
  };

  // Gentle proportional lemon scale feedback across the weight range
  const normalizedWeight =
    (weightKg - MIN_WEIGHT_KG) / (MAX_WEIGHT_KG - MIN_WEIGHT_KG);
  const lemonScale = 0.86 + normalizedWeight * 0.28;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-8 sm:pt-6 sm:pb-8 [@media(max-height:580px)]:pt-3.5 [@media(max-height:580px)]:pb-4"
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

      {/* Lemon + Balance Scale Graphic */}
      <div className="mt-3 flex flex-col items-center sm:mt-4">
        <div
          className={`flex h-[92px] items-center justify-center will-change-transform min-[400px]:h-[104px] sm:h-[114px] ${
            isDragging
              ? "transition-transform duration-75 ease-out"
              : "transition-transform duration-200 ease-out"
          }`}
          style={{ transform: `scale(${lemonScale.toFixed(3)})` }}
        >
          <LemonIllustration className="h-[76px] w-[76px] min-[400px]:h-[86px] min-[400px]:w-[86px] sm:h-[96px] sm:w-[96px]" />
        </div>
        <div className="-mt-1">
          <BalanceScaleIcon />
        </div>
      </div>

      {/* Interactive Horizontal Scroll Ruler */}
      <div
        ref={rulerRef}
        role="slider"
        tabIndex={0}
        aria-label="Weight ruler"
        aria-orientation="horizontal"
        aria-valuemin={MIN_WEIGHT_KG}
        aria-valuemax={MAX_WEIGHT_KG}
        aria-valuenow={weightKg}
        aria-valuetext={`${weightKg} kilograms`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className={`relative mt-4 h-[62px] w-full overflow-hidden select-none touch-none focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none sm:mt-5 sm:h-[68px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
        }}
      >
        {/* Moving Tick Track */}
        <div
          className={`absolute inset-0 will-change-transform ${
            isDragging
              ? "transition-none"
              : "transition-transform duration-150 ease-out"
          }`}
          style={{
            transform: `translateX(${(MIN_WEIGHT_KG - weightKg) * TICK_SPACING_PX}px)`,
          }}
        >
          {ALL_WEIGHTS.map((kg) => {
            const isMajor = kg % 10 === 0;
            const isMid = kg % 5 === 0 && !isMajor;
            const offsetFromMin = (kg - MIN_WEIGHT_KG) * TICK_SPACING_PX;

            return (
              <div
                key={kg}
                style={{ left: `calc(50% + ${offsetFromMin}px)` }}
                className="pointer-events-none absolute top-0 bottom-0 flex -translate-x-1/2 flex-col items-center justify-center"
              >
                <span
                  className={`block rounded-full ${
                    isMajor
                      ? "h-[46px] w-[2px] bg-[#6B7280] sm:h-[52px]"
                      : isMid
                        ? "h-[30px] w-[1.5px] bg-[#9CA3AF] sm:h-[34px]"
                        : "h-[20px] w-[1px] bg-[#CBD5D0] sm:h-[22px]"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Fixed Center Active Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 flex -translate-x-1/2 items-center"
        >
          <span className="h-[52px] w-[2.5px] rounded-full bg-[#006B2E] shadow-[0_0_8px_rgba(0,107,46,0.3)] sm:h-[58px]" />
        </div>
      </div>

      {/* Weight Readout Pill Card */}
      <div className="mt-4 flex justify-center sm:mt-5">
        <div
          aria-live="polite"
          className="inline-flex items-baseline gap-1.5 rounded-[14px] border border-[#E6ECE8] bg-white px-5 py-2.5 shadow-[0_8px_22px_rgba(0,0,0,0.06)]"
        >
          <span className="text-[24px] leading-none font-extrabold tracking-tight text-[#111827] tabular-nums min-[400px]:text-[26px] sm:text-[28px]">
            {weightKg}
          </span>
          <span className="text-[13.5px] font-bold text-[#111827] sm:text-[15px]">
            {unitLabel}
          </span>
        </div>
      </div>

      {/* Helper Caption */}
      <p className="mt-2.5 text-center text-[12px] font-semibold text-[#374151] min-[400px]:text-[13px]">
        Scroll the ruler to set your weight
      </p>

      {/* Back + Next Row */}
      <div className="mt-5 flex items-center gap-2.5 min-[400px]:mt-6 min-[400px]:gap-3 sm:mt-7">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to height"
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
          className="flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-[12px] bg-[#006B2E] text-[14.5px] font-bold text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] transition hover:bg-[#005825] min-[400px]:h-[50px] min-[400px]:rounded-[13px] min-[400px]:text-[15.5px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px]"
        >
          Next
        </button>
      </div>
    </form>
  );
}

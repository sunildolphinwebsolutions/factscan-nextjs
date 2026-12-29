"use client";

import React, { useEffect, useRef, useState } from "react";
import LemonIllustration from "./LemonIllustration";
import type { MeasurementStepInfo } from "@/types/onboarding";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

const TICK_SPACING_PX = 8;
/** Used only if the API sends no `cm` option. */
const FALLBACK_CM_LIMITS = { min: 91, max: 244 } as const;

export type HeightUnit = "cm" | "ft";

interface SignupHeightStepProps {
  info: MeasurementStepInfo;
  /** Always centimetres; FT is only a display of the same value. */
  heightCm: number;
  unit: HeightUnit;
  onChangeHeightCm: (value: number) => void;
  onChangeUnit: (unit: HeightUnit) => void;
  onBack: () => void;
  onNext: () => void;
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

/** The API's cm limits (the height is always stored and sent in cm). */
export function getHeightCmLimits(info: MeasurementStepInfo): {
  min: number;
  max: number;
} {
  const cm = info.options.find((option) => option.key === "cm");
  return cm && cm.max > cm.min
    ? { min: cm.min, max: cm.max }
    : FALLBACK_CM_LIMITS;
}

function formatCmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / 2.54);
  return {
    feet: Math.floor(totalInches / 12),
    inches: totalInches % 12,
  };
}

export default function SignupHeightStep({
  info,
  heightCm,
  unit,
  onChangeHeightCm,
  onChangeUnit,
  onBack,
  onNext,
  onExit,
  isExiting = false,
  currentStep = 3,
  totalSteps = 8,
}: SignupHeightStepProps) {
  const { min: MIN_HEIGHT_CM, max: MAX_HEIGHT_CM } = getHeightCmLimits(info);
  const clampHeight = (value: number) =>
    Math.max(MIN_HEIGHT_CM, Math.min(MAX_HEIGHT_CM, Math.round(value)));
  const ALL_HEIGHTS = Array.from(
    { length: MAX_HEIGHT_CM - MIN_HEIGHT_CM + 1 },
    (_, idx) => MIN_HEIGHT_CM + idx
  );
  const unitLabel = (key: HeightUnit) =>
    info.options.find((option) =>
      key === "cm" ? option.key === "cm" : option.key !== "cm"
    )?.label ?? key.toUpperCase();
  const rulerRef = useRef<HTMLDivElement>(null);
  const heightRef = useRef(heightCm);
  const onChangeRef = useRef(onChangeHeightCm);
  const dragStateRef = useRef<{ startY: number; startHeight: number } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    heightRef.current = heightCm;
    onChangeRef.current = onChangeHeightCm;
  });

  // Non-passive wheel listener so scrolling the ruler doesn't scroll the modal or warn
  useEffect(() => {
    const el = rulerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY === 0) return;
      const step = e.deltaY < 0 ? 1 : -1;
      const next = Math.round(heightRef.current + step);
      onChangeRef.current(
        Math.max(MIN_HEIGHT_CM, Math.min(MAX_HEIGHT_CM, next))
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [MIN_HEIGHT_CM, MAX_HEIGHT_CM]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startY: e.clientY,
      startHeight: heightCm,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const deltaY = e.clientY - drag.startY;
    const nextHeight = clampHeight(
      drag.startHeight + deltaY / TICK_SPACING_PX
    );
    if (nextHeight !== heightCm) {
      onChangeHeightCm(nextHeight);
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
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      onChangeHeightCm(clampHeight(heightCm + 1));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      onChangeHeightCm(clampHeight(heightCm - 1));
    } else if (e.key === "PageUp") {
      e.preventDefault();
      onChangeHeightCm(clampHeight(heightCm + 5));
    } else if (e.key === "PageDown") {
      e.preventDefault();
      onChangeHeightCm(clampHeight(heightCm - 5));
    }
  };

  // Scale lemon smoothly with height (anchored at bottom so it grows taller upward)
  const normalizedHeight =
    (heightCm - MIN_HEIGHT_CM) / (MAX_HEIGHT_CM - MIN_HEIGHT_CM);
  const lemonScale = 0.56 + normalizedHeight * 0.82;
  const shadowScale = 0.72 + normalizedHeight * 0.45;
  const { feet, inches } = formatCmToFeetInches(heightCm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-8 sm:pt-6 sm:pb-8 [@media(max-height:600px)]:pt-3.5 [@media(max-height:600px)]:pb-4"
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
      <div className="mt-3 text-center sm:mt-4 [@media(max-height:600px)]:mt-2">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          {info.title}
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.4] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          {info.description}
        </p>
      </div>

      {/* Unit Toggle Pill */}
      <div className="mt-3.5 flex justify-center sm:mt-4">
        <button
          type="button"
          onClick={() => onChangeUnit(unit === "cm" ? "ft" : "cm")}
          aria-label={`Switch height unit to ${unit === "cm" ? "feet and inches" : "centimeters"}`}
          className="inline-flex h-8 cursor-pointer items-center justify-center rounded-[10px] bg-[#F1F5F3] px-3.5 text-[12.5px] font-extrabold tracking-wide text-[#111827] transition hover:bg-[#E4ECE7] active:scale-[0.97] sm:h-9 sm:px-4 sm:text-[13px]"
        >
          {unitLabel(unit === "cm" ? "ft" : "cm")}
        </button>
      </div>

      {/* Interactive Height Stage: Lemon + Vertical Ruler */}
      <div className="relative mt-2 flex items-end justify-between gap-2 sm:mt-3">
        {/* Left/Center: Height Readout + Scaling Lemon */}
        <div className="flex min-w-0 flex-1 flex-col items-center">
          {/* Readout Pill Card */}
          <div
            aria-live="polite"
            className="inline-flex items-baseline gap-1 rounded-[14px] border border-[#E6ECE8] bg-white px-4 py-2 shadow-[0_8px_22px_rgba(0,0,0,0.06)] min-[400px]:px-5 min-[400px]:py-2.5"
          >
            {unit === "cm" ? (
              <>
                <span className="text-[22px] leading-none font-extrabold tracking-tight text-[#111827] tabular-nums min-[400px]:text-[25px] sm:text-[28px]">
                  {heightCm}
                </span>
                <span className="text-[13px] font-bold text-[#111827] sm:text-[14.5px]">
                  cm
                </span>
              </>
            ) : (
              <>
                <span className="text-[22px] leading-none font-extrabold tracking-tight text-[#111827] tabular-nums min-[400px]:text-[25px] sm:text-[28px]">
                  {feet}&apos;{inches}&quot;
                </span>
                <span className="text-[13px] font-bold text-[#111827] sm:text-[14.5px]">
                  ft
                </span>
              </>
            )}
          </div>

          {/* Fixed-height Stage for Scaling Lemon (prevents modal jumping) */}
          <div className="relative mt-2 flex h-[156px] w-full flex-col items-center justify-end overflow-visible min-[400px]:h-[178px] sm:h-[200px]">
            <div
              className={`origin-bottom will-change-transform ${
                isDragging
                  ? "transition-transform duration-75 ease-out"
                  : "transition-transform duration-200 ease-out"
              }`}
              style={{ transform: `scale(${lemonScale.toFixed(3)})` }}
            >
              <LemonIllustration className="h-[88px] w-[88px] min-[400px]:h-[100px] min-[400px]:w-[100px] sm:h-[112px] sm:w-[112px]" />
            </div>

            {/* Ground Shadow */}
            <div
              aria-hidden="true"
              className={`-mt-1 h-[10px] w-[88px] rounded-full bg-[#CBD5D0]/55 blur-[2px] min-[400px]:w-[100px] sm:h-[12px] sm:w-[112px] ${
                isDragging
                  ? "transition-transform duration-75 ease-out"
                  : "transition-transform duration-200 ease-out"
              }`}
              style={{ transform: `scaleX(${shadowScale.toFixed(3)})` }}
            />
          </div>
        </div>

        {/* Right: Interactive Vertical Scroll Ruler */}
        <div
          ref={rulerRef}
          role="slider"
          tabIndex={0}
          aria-label="Height ruler"
          aria-orientation="vertical"
          aria-valuemin={MIN_HEIGHT_CM}
          aria-valuemax={MAX_HEIGHT_CM}
          aria-valuenow={heightCm}
          aria-valuetext={
            unit === "cm"
              ? `${heightCm} centimeters`
              : `${feet} feet ${inches} inches`
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
          className={`relative h-[206px] w-[76px] shrink-0 overflow-hidden select-none touch-none focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none min-[400px]:h-[228px] min-[400px]:w-[88px] sm:h-[252px] sm:w-[96px] ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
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
              transform: `translateY(${(heightCm - MIN_HEIGHT_CM) * TICK_SPACING_PX}px)`,
            }}
          >
            {ALL_HEIGHTS.map((cm) => {
              const isMajor = cm % 10 === 0;
              const isMid = cm % 5 === 0 && !isMajor;
              const offsetFromMin = (MIN_HEIGHT_CM - cm) * TICK_SPACING_PX;

              return (
                <div
                  key={cm}
                  style={{
                    top: `calc(50% + ${offsetFromMin}px)`,
                  }}
                  className="pointer-events-none absolute right-0 left-0 flex -translate-y-1/2 items-center justify-end gap-1.5"
                >
                  {isMajor && (
                    <span className="text-[10px] leading-none font-semibold text-[#9CA3AF] tabular-nums sm:text-[11px]">
                      {cm}
                    </span>
                  )}
                  <span
                    className={`block rounded-full ${
                      isMajor
                        ? "h-[2px] w-[36px] bg-[#6B7280] min-[400px]:w-[42px] sm:w-[48px]"
                        : isMid
                          ? "h-[1.5px] w-[22px] bg-[#9CA3AF] min-[400px]:w-[26px] sm:w-[30px]"
                          : "h-[1px] w-[14px] bg-[#D1D5DB] min-[400px]:w-[16px] sm:w-[18px]"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Fixed Active Center Marker */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-0 h-[2.5px] w-[44px] -translate-y-1/2 rounded-full bg-[#006B2E] shadow-[0_0_8px_rgba(0,107,46,0.3)] min-[400px]:w-[50px] sm:w-[56px]"
          />
        </div>
      </div>

      {/* Helper Caption */}
      <p className="mt-2.5 text-center text-[12px] font-semibold text-[#374151] min-[400px]:text-[13px]">
        Scroll the ruler to set your height
      </p>

      {/* Back + Next Row */}
      <div className="mt-5 flex items-center gap-2.5 min-[400px]:mt-6 min-[400px]:gap-3 sm:mt-7">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to age"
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

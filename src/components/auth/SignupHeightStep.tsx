"use client";

import React, { useEffect, useRef, useState } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import type { MeasurementStepInfo } from "@/types/onboarding";
import OnboardingStepShell from "./OnboardingStepShell";

const TICK_SPACING_PX = 15;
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

const UNITS: readonly { key: HeightUnit; name: string }[] = [
  { key: "ft", name: "Feet and inches" },
  { key: "cm", name: "Centimeters" },
];

export function formatCmToFeetInches(cm: number): { feet: number; inches: number } {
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

  // Non-passive wheel listener so scrolling the ruler doesn't scroll the page or warn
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

  // Scale the mascot smoothly with height (anchored at the shoes so it grows taller upward)
  const normalizedHeight =
    (heightCm - MIN_HEIGHT_CM) / (MAX_HEIGHT_CM - MIN_HEIGHT_CM);
  const mascotScale = 0.72 + normalizedHeight * 0.28;
  const { feet, inches } = formatCmToFeetInches(heightCm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <OnboardingStepShell
      title={info.title}
      description={info.description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to age"
      onSubmit={handleSubmit}
      bodyClassName="gap-3 pl-5"
    >
      {/* Unit Tabs */}
      <div
        role="group"
        aria-label="Height unit"
        className="mr-5 flex shrink-0 self-center rounded-[12px] bg-fs-app-mint p-[5px]"
      >
        {UNITS.map(({ key, name }) => {
          const isActive = unit === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              aria-label={name}
              onClick={() => onChangeUnit(key)}
              className={`flex h-10 w-[63px] cursor-pointer items-center justify-center rounded-[9px] text-[16px] font-bold transition focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none ${
                isActive
                  ? "bg-fs-app-green text-white"
                  : "text-[#6F6F76] hover:text-[#0A0A0A]"
              }`}
            >
              {unitLabel(key)}
            </button>
          );
        })}
      </div>

      {/* Mascot + vertical ruler, filling the rest of the screen */}
      <div className="flex min-h-[230px] flex-1 gap-3">
        {/* A size container: the mascot is as large as this area allows. */}
        <div className="@container-size relative min-w-0 flex-1 overflow-hidden [--mascot:min(108cqh,165cqw)]">
          {/* The artwork is square, with a 10% empty margin under the shoes:
              scale from the shoes, and push that margin out of the area. */}
          <div
            className={`absolute bottom-[calc(var(--mascot)*-0.08)] left-[38%] -ml-[calc(var(--mascot)/2)] h-(--mascot) w-(--mascot) origin-[50%_90%] transition-transform ease-out will-change-transform sm:left-[42%] ${
              isDragging ? "duration-75" : "duration-200"
            }`}
            style={{ transform: `scale(${mascotScale.toFixed(3)})` }}
          >
            <div
              aria-hidden="true"
              className="absolute bottom-[8%] left-1/2 h-[3%] w-[44%] -translate-x-1/2 rounded-full bg-[#CBD5D0]/70 blur-[2px]"
            />
            <OnboardingMascot
              variant="height"
              sizes="560px"
              eager
              className="relative h-full w-full max-w-none"
            />
          </div>

          {/* Readout (minimum width: it must not jump when the value changes) */}
          <div
            aria-live="polite"
            className="absolute top-0 right-0 flex min-w-[112px] items-baseline justify-center gap-1.5 rounded-[12px] border-2 border-[#CCCDCF] bg-fs-app-mint px-4 py-2.5 leading-none font-bold text-fs-app-green"
          >
            <span className="text-[24px] tabular-nums">
              {unit === "cm" ? heightCm : `${feet}'${inches}"`}
            </span>
            <span className="text-[18px]">{unit === "cm" ? "cm" : "ft"}</span>
          </div>
        </div>

        {/* Interactive Vertical Scroll Ruler */}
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
          className={`relative w-[100px] shrink-0 touch-none overflow-hidden select-none focus-visible:rounded-xl focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none focus-visible:ring-inset sm:w-[116px] ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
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
            {ALL_HEIGHTS.map((cm) => (
              <span
                key={cm}
                style={{
                  top: `calc(50% + ${(MIN_HEIGHT_CM - cm) * TICK_SPACING_PX}px)`,
                }}
                className={`pointer-events-none absolute right-5 h-0.5 -translate-y-1/2 rounded-full bg-[#B0B0B0] ${
                  cm % 5 === 0 ? "w-[58px]" : "w-[21px]"
                }`}
              />
            ))}
          </div>

          {/* Fixed Active Center Marker */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 h-[3px] w-[84px] -translate-y-1/2 bg-fs-app-green"
          />
        </div>
      </div>
    </OnboardingStepShell>
  );
}

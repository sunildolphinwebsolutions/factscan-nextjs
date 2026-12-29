"use client";

import React, { useEffect, useRef, useState } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import type { MeasurementStepInfo } from "@/types/onboarding";
import OnboardingStepShell from "./OnboardingStepShell";

const TICK_SPACING_PX = 13;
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
  currentStep?: number;
  totalSteps?: number;
}

export default function SignupWeightStep({
  info,
  weightKg,
  onChangeWeightKg,
  onBack,
  onNext,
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

  // Gentle proportional mascot scale feedback across the weight range
  const normalizedWeight =
    (weightKg - MIN_WEIGHT_KG) / (MAX_WEIGHT_KG - MIN_WEIGHT_KG);
  const mascotScale = 0.8 + normalizedWeight * 0.2;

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
      backLabel="Back to height"
      onSubmit={handleSubmit}
      bodyClassName="items-center justify-evenly gap-4"
    >
      {/* The artwork has a 6% empty margin under the shoes: scale from the shoes,
          and lift the shadow up to them. */}
      <div
        className={`relative max-h-[290px] min-h-[110px] w-full flex-1 origin-[50%_94%] transition-transform ease-out will-change-transform sm:max-h-[360px] ${
          isDragging ? "duration-75" : "duration-200"
        }`}
        style={{ transform: `scale(${mascotScale.toFixed(3)})` }}
      >
        <div
          aria-hidden="true"
          className="absolute bottom-[4%] left-1/2 h-[4%] w-[150px] max-w-[45%] -translate-x-1/2 rounded-full bg-[#CBD5D0]/70 blur-[2px]"
        />
        <OnboardingMascot
          variant="weight"
          sizes="360px"
          eager
          className="absolute inset-0 h-full w-full"
        />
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
        className={`relative h-[86px] w-full shrink-0 touch-none overflow-hidden select-none focus-visible:rounded-xl focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none focus-visible:ring-inset sm:h-24 [@media(max-height:720px)]:h-16 ${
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
            transform: `translateX(${(MIN_WEIGHT_KG - weightKg) * TICK_SPACING_PX}px)`,
          }}
        >
          {ALL_WEIGHTS.map((kg) => (
            <span
              key={kg}
              style={{
                left: `calc(50% + ${(kg - MIN_WEIGHT_KG) * TICK_SPACING_PX}px)`,
              }}
              className={`pointer-events-none absolute top-1/2 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B0B0B0] ${
                kg % 5 === 0 ? "h-[70%]" : "h-[28%]"
              }`}
            />
          ))}
        </div>

        {/* Fixed Center Active Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-fs-app-green"
        />
      </div>

      {/* Weight Readout */}
      <div
        aria-live="polite"
        className="flex min-w-[96px] shrink-0 items-baseline justify-center gap-1.5 rounded-[12px] border-2 border-[#CCCDCF] bg-fs-app-mint px-5 py-3 leading-none font-bold text-fs-app-green"
      >
        <span className="text-[24px] tabular-nums">{weightKg}</span>
        <span className="text-[18px]">{unitLabel}</span>
      </div>
    </OnboardingStepShell>
  );
}

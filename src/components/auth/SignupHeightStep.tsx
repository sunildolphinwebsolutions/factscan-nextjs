"use client";

import React from "react";
import HeightWheel from "@/components/onboarding/HeightWheel";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import SlideRuler from "@/components/onboarding/SlideRuler";
import type { MeasurementStepInfo } from "@/types/onboarding";
import OnboardingStepShell from "./OnboardingStepShell";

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
  const unitLabel = (key: HeightUnit) =>
    info.options.find((option) =>
      key === "cm" ? option.key === "cm" : option.key !== "cm"
    )?.label ?? key.toUpperCase();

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
      <div className="flex min-h-[170px] flex-1 gap-3">
        {/* A size container: the mascot is as large as this area allows. */}
        <div className="@container-size relative min-w-0 flex-1 overflow-hidden [--mascot:min(108cqh,165cqw)]">
          {/* The artwork is square, with a 10% empty margin under the shoes:
              scale from the shoes, and push that margin out of the area. */}
          <div
            className="absolute bottom-[calc(var(--mascot)*-0.08)] left-[38%] -ml-[calc(var(--mascot)/2)] h-(--mascot) w-(--mascot) origin-[50%_90%] transition-transform duration-150 ease-out will-change-transform motion-reduce:transition-none sm:left-[42%]"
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
        </div>

        <SlideRuler
          variant="app"
          orientation="vertical"
          value={heightCm}
          min={MIN_HEIGHT_CM}
          max={MAX_HEIGHT_CM}
          label="Height ruler"
          valueText={
            unit === "cm"
              ? `${heightCm} centimeters`
              : `${feet} feet ${inches} inches`
          }
          onChange={onChangeHeightCm}
          className="w-[104px] sm:w-[116px]"
        />
      </div>

      <div className="shrink-0 pr-5">
        <HeightWheel
          variant="app"
          heightCm={heightCm}
          min={MIN_HEIGHT_CM}
          max={MAX_HEIGHT_CM}
          unit={unit}
          onChangeHeightCm={onChangeHeightCm}
        />
      </div>
    </OnboardingStepShell>
  );
}

"use client";

import React from "react";
import NumberWheel from "@/components/onboarding/NumberWheel";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import SlideRuler from "@/components/onboarding/SlideRuler";
import type { MeasurementStepInfo } from "@/types/onboarding";
import OnboardingStepShell from "./OnboardingStepShell";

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
  const unitLabel =
    info.options.find((option) => option.key === "kg")?.label ?? "Kg";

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
        className="relative max-h-[290px] min-h-[110px] w-full flex-1 origin-[50%_94%] transition-transform duration-150 ease-out will-change-transform motion-reduce:transition-none sm:max-h-[360px]"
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

      <SlideRuler
        variant="app"
        orientation="horizontal"
        value={weightKg}
        min={MIN_WEIGHT_KG}
        max={MAX_WEIGHT_KG}
        label="Weight ruler"
        valueText={`${weightKg} kilograms`}
        onChange={onChangeWeightKg}
        className="h-[86px] w-full [@media(max-height:720px)]:h-[78px]"
      />

      <div className="w-full shrink-0 px-5">
        <NumberWheel
          variant="app"
          value={weightKg}
          min={MIN_WEIGHT_KG}
          max={MAX_WEIGHT_KG}
          label="Weight"
          valueText={`${weightKg} kilograms`}
          unit={unitLabel}
          onChange={onChangeWeightKg}
        />
      </div>
    </OnboardingStepShell>
  );
}

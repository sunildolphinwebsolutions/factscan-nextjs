"use client";

import type { FormEvent } from "react";
import OnboardingStepShell from "@/components/auth/OnboardingStepShell";
import {
  formatCmToFeetInches,
  getHeightCmLimits,
  type HeightUnit,
} from "@/components/auth/SignupHeightStep";
import { getWeightKgLimits } from "@/components/auth/SignupWeightStep";
import HeightWheel from "@/components/onboarding/HeightWheel";
import NumberWheel from "@/components/onboarding/NumberWheel";
import SlideRuler from "@/components/onboarding/SlideRuler";
import type { MeasurementStepInfo } from "@/types/onboarding";
import { EditStage, EditStageMascot } from "./EditStage";

const HEIGHT_UNITS: readonly { key: HeightUnit; name: string }[] = [
  { key: "cm", name: "Centimeters" },
  { key: "ft", name: "Feet and inches" },
];

function submit(onSave: () => void) {
  return (e: FormEvent) => {
    e.preventDefault();
    onSave();
  };
}

interface EditHeightStepProps {
  info: MeasurementStepInfo;
  /** Always centimetres; ft is only a display of the same value. */
  heightCm: number;
  unit: HeightUnit;
  onChangeHeightCm: (value: number) => void;
  onChangeUnit: (unit: HeightUnit) => void;
  onSave: () => void;
}

export function EditHeightStep({
  info,
  heightCm,
  unit,
  onChangeHeightCm,
  onChangeUnit,
  onSave,
}: EditHeightStepProps) {
  const { min, max } = getHeightCmLimits(info);
  const { feet, inches } = formatCmToFeetInches(heightCm);
  const isCm = unit === "cm";


  return (
    <OnboardingStepShell onSubmit={submit(onSave)}>
      <div className="flex flex-col gap-[18px] md:flex-row md:items-center lg:gap-9">
        <EditStage className="md:flex-[1.2_1_0%]">
          <div className="flex h-full min-w-0 flex-1 items-end justify-center overflow-hidden">
            <EditStageMascot
              variant="height"
              scale={0.72 + ((heightCm - min) / (max - min)) * 0.28}
            />
          </div>
          <SlideRuler
            variant="edit"
            orientation="vertical"
            value={heightCm}
            min={min}
            max={max}
            label="Height ruler"
            valueText={
              isCm
                ? `${heightCm} centimeters`
                : `${feet} feet ${inches} inches`
            }
            onChange={onChangeHeightCm}
            className="h-full w-24"
          />
        </EditStage>

        <div className="flex min-w-0 flex-col items-center gap-[26px] md:min-w-[300px] md:flex-[1_1_0%]">
          <div
            role="group"
            aria-label="Height unit"
            className="flex gap-1 rounded-[14px] bg-[#DCEBE2] p-1"
          >
            {HEIGHT_UNITS.map(({ key, name }) => (
              <button
                key={key}
                type="button"
                aria-pressed={unit === key}
                aria-label={name}
                onClick={() => onChangeUnit(key)}
                className={`h-11 w-[76px] cursor-pointer rounded-[11px] text-[16px] font-bold transition focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none ${
                  unit === key
                    ? "bg-[#007A37] text-white"
                    : "text-[#40614E] hover:bg-white/60"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
          <div className="w-full">
            <HeightWheel
              variant="edit"
              heightCm={heightCm}
              min={min}
              max={max}
              unit={unit}
              onChangeHeightCm={onChangeHeightCm}
            />
          </div>
        </div>
      </div>
    </OnboardingStepShell>
  );
}

interface EditWeightStepProps {
  info: MeasurementStepInfo;
  weightKg: number;
  onChangeWeightKg: (value: number) => void;
  onSave: () => void;
}

export function EditWeightStep({
  info,
  weightKg,
  onChangeWeightKg,
  onSave,
}: EditWeightStepProps) {
  const { min, max } = getWeightKgLimits(info);

  return (
    <OnboardingStepShell onSubmit={submit(onSave)}>
      <div className="flex flex-col gap-6">
        <div className="flex h-[clamp(300px,28vw,370px)] flex-col overflow-hidden rounded-3xl bg-[#07341D]">
          <div className="flex min-h-0 flex-1 items-end justify-center">
            <EditStageMascot
              variant="weight"
              scale={0.8 + ((weightKg - min) / (max - min)) * 0.2}
            />
          </div>
          <SlideRuler
            variant="edit"
            orientation="horizontal"
            value={weightKg}
            min={min}
            max={max}
            label="Weight ruler"
            valueText={`${weightKg} kilograms`}
            onChange={onChangeWeightKg}
            className="h-[72px] w-full"
          />
        </div>
        <div>
          <NumberWheel
            variant="edit"
            value={weightKg}
            min={min}
            max={max}
            label="Weight"
            valueText={`${weightKg} kilograms`}
            unit="kg"
            onChange={onChangeWeightKg}
          />
        </div>
      </div>
    </OnboardingStepShell>
  );
}

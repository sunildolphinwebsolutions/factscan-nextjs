"use client";

import type { FormEvent } from "react";
import OnboardingStepShell from "@/components/auth/OnboardingStepShell";
import {
  formatCmToFeetInches,
  getHeightCmLimits,
  type HeightUnit,
} from "@/components/auth/SignupHeightStep";
import { getWeightKgLimits } from "@/components/auth/SignupWeightStep";
import type { MeasurementStepInfo } from "@/types/onboarding";
import EditRuler from "./EditRuler";
import { EditStage, EditStageMascot } from "./EditStage";

const CM_PER_INCH = 2.54;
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

  /** One cm, or a whole inch in ft: one cm often would not change the text. */
  const step = (direction: 1 | -1) => {
    const next = isCm
      ? heightCm + direction
      : Math.round(
          (Math.round(heightCm / CM_PER_INCH) + direction) * CM_PER_INCH
        );
    onChangeHeightCm(Math.max(min, Math.min(max, next)));
  };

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
          <EditRuler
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
          <Readout
            name="height"
            value={isCm ? String(heightCm) : `${feet}'${inches}"`}
            unit={unit}
            canDecrease={heightCm > min}
            canIncrease={heightCm < max}
            onStep={step}
          />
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
          <EditRuler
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
        <Readout
          name="weight"
          value={String(weightKg)}
          unit="kg"
          canDecrease={weightKg > min}
          canIncrease={weightKg < max}
          onStep={(direction) => onChangeWeightKg(weightKg + direction)}
        />
      </div>
    </OnboardingStepShell>
  );
}

const STEP_BUTTON =
  "flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-white text-[26px] leading-none font-bold text-[#007A37] transition hover:bg-[#DDF1E5] focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

function Readout({
  name,
  value,
  unit,
  canDecrease,
  canIncrease,
  onStep,
}: {
  name: string;
  value: string;
  unit: string;
  canDecrease: boolean;
  canIncrease: boolean;
  onStep: (direction: 1 | -1) => void;
}) {
  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
      <button
        type="button"
        aria-label={`Decrease ${name}`}
        disabled={!canDecrease}
        onClick={() => onStep(-1)}
        className={STEP_BUTTON}
      >
        −
      </button>
      {/* Minimum width: the buttons must not move when the value changes. */}
      <p
        aria-live="polite"
        className="min-w-[150px] text-center whitespace-nowrap sm:min-w-[168px]"
      >
        <span className="text-[52px] leading-none font-extrabold tracking-[-0.045em] text-[#07341D] tabular-nums sm:text-[60px]">
          {value}
        </span>
        <span className="ml-1.5 text-[20px] font-bold text-[#55695D]">
          {unit}
        </span>
      </p>
      <button
        type="button"
        aria-label={`Increase ${name}`}
        disabled={!canIncrease}
        onClick={() => onStep(1)}
        className={STEP_BUTTON}
      >
        +
      </button>
    </div>
  );
}

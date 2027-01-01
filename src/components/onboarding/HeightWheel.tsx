"use client";

import { useState } from "react";
import {
  formatCmToFeetInches,
  type HeightUnit,
} from "@/components/auth/SignupHeightStep";
import NumberWheel from "./NumberWheel";

const CM_PER_INCH = 2.54;

function formatInches(totalInches: number): string {
  return `${Math.floor(totalInches / 12)}'${totalInches % 12}"`;
}

interface HeightWheelProps {
  variant: "app" | "edit";
  /** Always centimetres. */
  heightCm: number;
  min: number;
  max: number;
  unit: HeightUnit;
  onChangeHeightCm: (value: number) => void;
}

/** Heights in cm, or in whole inches when the unit is ft. */
export default function HeightWheel({
  variant,
  heightCm,
  min,
  max,
  unit,
  onChangeHeightCm,
}: HeightWheelProps) {
  // Each unit has its own wheel: the opening move must not replay on a switch.
  const [firstUnit] = useState(unit);
  const [hasSwitchedUnit, setHasSwitchedUnit] = useState(false);
  if (unit !== firstUnit && !hasSwitchedUnit) setHasSwitchedUnit(true);

  if (unit === "cm") {
    return (
      <NumberWheel
        key="cm"
        variant={variant}
        value={heightCm}
        min={min}
        max={max}
        label="Height"
        valueText={`${heightCm} centimeters`}
        unit="cm"
        hasOpeningMove={!hasSwitchedUnit}
        onChange={onChangeHeightCm}
      />
    );
  }

  const { feet, inches } = formatCmToFeetInches(heightCm);
  return (
    <NumberWheel
      key="ft"
      variant={variant}
      value={feet * 12 + inches}
      min={Math.round(min / CM_PER_INCH)}
      max={Math.round(max / CM_PER_INCH)}
      label="Height"
      valueText={`${feet} feet ${inches} inches`}
      unit="ft"
      hasOpeningMove={!hasSwitchedUnit}
      format={formatInches}
      onChange={(totalInches) =>
        onChangeHeightCm(
          Math.max(min, Math.min(max, Math.round(totalInches * CM_PER_INCH)))
        )
      }
    />
  );
}

"use client";

import React, { useMemo } from "react";
import type { ActivityLevel } from "./SignupActivityStep";
import type { GenderOption } from "./SignupGenderStep";
import type { HealthPriorityOption } from "./SignupHealthPriorityStep";

export interface DailyNutritionTargets {
  energyKcal: number;
  proteinG: number;
  carbsG: number;
  sugarG: number;
  fatG: number;
  saturatedFatG: number;
  sodiumMg: number;
  fiberG: number;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  "lightly-active": 1.375,
  "moderately-active": 1.55,
  "very-active": 1.725,
  "extra-active": 1.9,
};

export function calculateDailyNutritionTargets({
  gender,
  age,
  heightCm,
  weightKg,
  activityLevel,
  healthPriority,
}: {
  gender: GenderOption | null;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel | null;
  healthPriority: HealthPriorityOption | null;
}): DailyNutritionTargets {
  const baseBmr =
    10 * weightKg +
    6.25 * heightCm -
    5 * age +
    (gender === "female" ? -161 : 5);
  const multiplier = activityLevel
    ? ACTIVITY_MULTIPLIERS[activityLevel]
    : 1.375;

  let energyKcal = Math.round(baseBmr * multiplier);

  if (healthPriority === "weight-loss" || healthPriority === "obesity") {
    energyKcal = Math.max(1200, energyKcal - 350);
  } else if (healthPriority === "weight-gain") {
    energyKcal += 350;
  } else if (healthPriority === "muscle-gain") {
    energyKcal += 250;
  }

  const proteinRatio = healthPriority === "muscle-gain" ? 0.22 : 0.16;
  const fatRatio = healthPriority === "diabetes" ? 0.28 : 0.3;

  const proteinG = Math.round((energyKcal * proteinRatio) / 4);
  const fatG = Math.round((energyKcal * fatRatio) / 9);
  const carbsG = Math.max(
    80,
    Math.round((energyKcal - proteinG * 4 - fatG * 9) / 4)
  );
  const sugarG =
    healthPriority === "diabetes"
      ? 15
      : Math.min(30, Math.max(15, Math.round((energyKcal * 0.038) / 4)));
  const saturatedFatG = Math.max(10, Math.round((energyKcal * 0.06) / 9));
  const sodiumMg = healthPriority === "hypertension" ? 1200 : 1800;
  const fiberG = Math.max(25, Math.round((energyKcal / 1000) * 14));

  return {
    energyKcal,
    proteinG,
    carbsG,
    sugarG,
    fatG,
    saturatedFatG,
    sodiumMg,
    fiberG,
  };
}

const PROFILE_USAGE_POINTS = [
  "Personalise your daily nutrition needs",
  "Tailor recommendations to your health profile",
  "Recommend suitable portion sizes",
  "Curate food collections based on your health needs",
  "Help you build healthier eating habits",
];

interface SignupCompleteStepProps {
  gender: GenderOption | null;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel | null;
  healthPriority: HealthPriorityOption | null;
  onStart: (targets: DailyNutritionTargets) => void;
  onClose: () => void;
}

export default function SignupCompleteStep({
  gender,
  age,
  heightCm,
  weightKg,
  activityLevel,
  healthPriority,
  onStart,
  onClose,
}: SignupCompleteStepProps) {
  const targets = useMemo(
    () =>
      calculateDailyNutritionTargets({
        gender,
        age,
        heightCm,
        weightKg,
        activityLevel,
        healthPriority,
      }),
    [gender, age, heightCm, weightKg, activityLevel, healthPriority]
  );

  const metricCards = [
    { label: "Energy", value: `${targets.energyKcal} Kcal` },
    { label: "Protein", value: `${targets.proteinG} g` },
    { label: "Carbs", value: `${targets.carbsG} g` },
    { label: "Sugar", value: `${targets.sugarG} g` },
    { label: "Fat", value: `${targets.fatG} g` },
    { label: "Saturated Fat", value: `${targets.saturatedFatG} g` },
    { label: "Sodium", value: `${targets.sodiumMg} mg` },
    { label: "Fiber", value: `${targets.fiberG} g` },
  ];

  return (
    <div className="relative flex flex-col px-4 pt-6 pb-6 min-[400px]:px-6 min-[400px]:pt-7 min-[400px]:pb-7 sm:px-7 sm:pt-8 sm:pb-7">
      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close signup modal"
        className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none sm:top-4 sm:right-4"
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

      {/* Heading & Subtitle */}
      <div className="text-center">
        <h2 className="pr-7 pl-7 text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[24px] sm:text-[26px]">
          Your health profile is all set!
        </h2>
        <p className="mx-auto mt-2 max-w-[38ch] text-[12.5px] leading-[1.45] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          Here&apos;s your personalised daily nutrition, designed to guide your
          journey.
        </p>
      </div>

      {/* 8 Daily Nutrition Cards */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {metricCards.map((metric) => (
          <div
            key={metric.label}
            className="flex flex-col items-center justify-center rounded-[13px] border border-[#E5EBE7] bg-white px-2.5 py-2.5 text-center shadow-[0_2px_8px_rgba(0,0,0,0.02)] min-[400px]:rounded-[14px] min-[400px]:py-3"
          >
            <span className="text-[11px] font-semibold text-[#374151] min-[400px]:text-[11.5px] sm:text-[12px]">
              {metric.label}
            </span>
            <span className="mt-0.5 text-[14.5px] leading-snug font-extrabold tracking-tight text-[#111827] tabular-nums min-[400px]:text-[15.5px] sm:text-[16.5px]">
              {metric.value}
            </span>
          </div>
        ))}
      </div>

      {/* How we'll use your profile */}
      <div className="mt-4 rounded-[15px] bg-[#F2FBF5] px-4 py-3.5 min-[400px]:rounded-[16px] min-[400px]:px-5 min-[400px]:py-4 sm:mt-5">
        <h3 className="text-[13.5px] font-extrabold text-[#111827] min-[400px]:text-[14.5px]">
          How we&apos;ll use your profile
        </h3>
        <ul className="mt-2.5 space-y-2">
          {PROFILE_USAGE_POINTS.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2.5 text-[12px] leading-[1.4] font-medium text-[#1F2937] min-[400px]:text-[13px] sm:text-[13.5px]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#006B2E"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mt-[2px] shrink-0"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Primary CTA Button */}
      <button
        type="button"
        onClick={() => onStart(targets)}
        className="mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#006B2E] px-4 py-2.5 text-center text-[14px] leading-tight font-bold text-white shadow-[0_4px_12px_rgba(0,107,46,0.2)] transition hover:bg-[#005825] active:scale-[0.99] min-[400px]:min-h-[50px] min-[400px]:rounded-[13px] min-[400px]:text-[15px] sm:min-h-[52px] sm:rounded-[14px] sm:text-[15.5px]"
      >
        Start Smarter Choices with FactsScan
      </button>
    </div>
  );
}

"use client";

import type { FormEvent } from "react";
import {
  Candy,
  Check,
  Droplet,
  Droplets,
  Egg,
  Flame,
  FlaskConical,
  Leaf,
  Salad,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { SavePersonalisationResponse } from "@/types/onboarding";
import OnboardingStepShell from "./OnboardingStepShell";
import RemoteIcon from "./RemoteIcon";

type NutritionItem = SavePersonalisationResponse["nutrition_summary"][number];

interface SignupCompleteStepProps {
  /** The personalisation save response; everything shown comes from it. */
  result: SavePersonalisationResponse;
  onStart: () => void;
}

/** Used when the API's own icon is missing or does not load. */
const FALLBACK_ICONS: Record<string, LucideIcon> = {
  energy: Flame,
  protein: Egg,
  carbs: Wheat,
  fat: Droplet,
  sugar: Candy,
  "saturated fat": Droplets,
  sodium: FlaskConical,
  fiber: Leaf,
};

const MACROS: readonly string[] = ["protein", "carbs", "fat"];

function labelKey(item: NutritionItem): string {
  return item.label.trim().toLowerCase();
}

/** "Your health profile is all set!", built only from the save response. */
export default function SignupCompleteStep({
  result,
  onStart,
}: SignupCompleteStepProps) {
  const disclaimer = result.health_profile_disclaimer;
  const nutrition = result.nutrition_summary ?? [];

  // Energy first, then the macros, then everything else the API sends.
  const energy = nutrition.find((item) => labelKey(item) === "energy");
  const macros = nutrition.filter((item) => MACROS.includes(labelKey(item)));
  const others = nutrition.filter(
    (item) => item !== energy && !macros.includes(item)
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onStart();
  };

  return (
    <OnboardingStepShell
      title={result.title}
      description={result.description}
      onSubmit={handleSubmit}
      submitLabel="Start Smarter Choices with FactsScan"
    >
      <div className="my-auto flex flex-col gap-2.5 sm:gap-3 [@media(max-height:800px)]:gap-2">
        {energy && (
          <div className="flex items-center gap-3.5 rounded-[18px] bg-[#E3F9EB] px-4 py-3.5 text-[#0A3D20] sm:px-5 sm:py-[18px] [@media(max-height:800px)]:py-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white text-[#018A39] sm:h-[52px] sm:w-[52px] [@media(max-height:800px)]:h-10 [@media(max-height:800px)]:w-10">
              <NutritionIcon item={energy} className="h-6 w-6 sm:h-7 sm:w-7" />
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-bold sm:text-[17px]">
              {energy.label}
            </span>
            <span className="text-[26px] leading-[1.1] font-extrabold tracking-tight tabular-nums sm:text-[32px] [@media(max-height:800px)]:text-[26px]">
              {energy.value}
            </span>
          </div>
        )}

        {macros.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 [@media(max-height:800px)]:gap-2">
            {macros.map((item) => (
              <NutritionCard key={item.label} item={item} isMacro />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 [@media(max-height:800px)]:gap-2">
            {others.map((item) => (
              <NutritionCard key={item.label} item={item} />
            ))}
          </div>
        )}

        {/* How we'll use your profile */}
        {disclaimer && disclaimer.items?.length > 0 && (
          <div className="mt-2 sm:mt-3 [@media(max-height:800px)]:mt-1.5">
            {disclaimer.title && (
              <h3 className="mb-2 text-[14px] font-bold text-[#111827] sm:mb-3 sm:text-[16px] [@media(max-height:800px)]:mb-1.5">
                {disclaimer.title}
              </h3>
            )}
            <ul className="flex flex-col gap-1.5 sm:gap-2 [@media(max-height:800px)]:gap-1">
              {disclaimer.items.map((item) => (
                <li
                  key={item.text}
                  className="flex items-start gap-2.5 text-[13px] leading-[1.4] font-medium text-[#374151] sm:text-[14px]"
                >
                  <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-[#01A043]">
                    <RemoteIcon
                      src={item.icon}
                      className="h-[18px] w-[18px] object-contain"
                      fallback={<Check size={17} aria-hidden="true" />}
                    />
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </OnboardingStepShell>
  );
}

function NutritionIcon({
  item,
  className,
}: {
  item: NutritionItem;
  className: string;
}) {
  const Icon = FALLBACK_ICONS[labelKey(item)] ?? Salad;
  return (
    <RemoteIcon
      src={item.image}
      className={`object-contain ${className}`}
      fallback={<Icon className={className} aria-hidden="true" />}
    />
  );
}

/** Macros stack the icon over the text (side by side on low screens). */
function NutritionCard({
  item,
  isMacro = false,
}: {
  item: NutritionItem;
  isMacro?: boolean;
}) {
  return (
    <div
      style={{ backgroundColor: item.bg_color || undefined }}
      className={`flex items-center rounded-[16px] border border-[#E1E9E4] bg-white ${
        isMacro
          ? "flex-col gap-2 px-1.5 py-3 text-center sm:py-4 sm:[@media(max-height:800px)]:flex-row sm:[@media(max-height:800px)]:px-3 sm:[@media(max-height:800px)]:text-left [@media(max-height:800px)]:py-2"
          : "gap-2.5 p-2.5 sm:px-3.5 sm:py-3 [@media(max-height:800px)]:py-2"
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-[12px] bg-[#E3F9EB] text-[#018A39] ${
          isMacro
            ? "h-9 w-9 sm:h-10 sm:w-10 [@media(max-height:800px)]:h-8 [@media(max-height:800px)]:w-8"
            : "h-8 w-8 sm:h-9 sm:w-9 [@media(max-height:800px)]:h-8 [@media(max-height:800px)]:w-8"
        }`}
      >
        <NutritionIcon item={item} className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] leading-[1.3] font-semibold text-[#4B5563]">
          {item.label}
        </span>
        <span
          className={`block leading-[1.25] font-extrabold tracking-tight text-[#111827] tabular-nums ${
            isMacro
              ? "text-[18px] sm:text-[20px] [@media(max-height:800px)]:text-[17px]"
              : "text-[16px] sm:text-[17px]"
          }`}
        >
          {item.value}
        </span>
      </span>
    </div>
  );
}

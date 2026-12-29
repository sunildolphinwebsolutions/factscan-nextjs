"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "lucide-react";
import CustomAllergyPopup from "@/components/auth/CustomAllergyPopup";
import { StepEditContext } from "@/components/auth/OnboardingStepShell";
import SignupActivityStep from "@/components/auth/SignupActivityStep";
import SignupAgeStep from "@/components/auth/SignupAgeStep";
import SignupAllergiesStep from "@/components/auth/SignupAllergiesStep";
import SignupDietStep from "@/components/auth/SignupDietStep";
import SignupGenderStep from "@/components/auth/SignupGenderStep";
import SignupHealthPriorityStep from "@/components/auth/SignupHealthPriorityStep";
import SignupHeightStep, {
  getHeightCmLimits,
  type HeightUnit,
} from "@/components/auth/SignupHeightStep";
import SignupWeightStep, {
  getWeightKgLimits,
} from "@/components/auth/SignupWeightStep";
import type { usePersonalisation } from "@/hooks/usePersonalisation";
import { notify } from "@/lib/notify";
import {
  getCustomAllergyNames,
  getSavedDob,
  type EditField,
} from "@/lib/onboarding/editFields";
import {
  selectedIdString,
  toggleHealthOption,
  type HealthSelection,
} from "@/lib/onboarding/selection";
import type {
  AllergyItem,
  HealthOptionInfo,
  OnboardingInfoResponse,
  PersonalisationChanges,
  PersonalisationSummary,
  PersonalisationSummaryItem,
} from "@/types/onboarding";

const DEFAULT_AGE = 25;
const DEFAULT_HEIGHT_CM = 170;
const DEFAULT_WEIGHT_KG = 59;

interface PersonalisationEditorProps {
  field: EditField;
  info: OnboardingInfoResponse;
  summary: PersonalisationSummary;
  allergies: {
    /** `null` while the list is loading or failed to load. */
    items: AllergyItem[] | null;
    isLoading: boolean;
    error: string | null;
    retry: () => void;
  };
  personalisation: Pick<
    ReturnType<typeof usePersonalisation>,
    "saveChanges" | "saveAllergens" | "isSaving"
  >;
  /** Back to the list. */
  onClose: () => void;
}

function clamp(value: number, limits: { min: number; max: number }): number {
  return Math.max(limits.min, Math.min(limits.max, value));
}

function keyOfSaved(
  saved: PersonalisationSummaryItem[],
  options: readonly HealthOptionInfo[]
): string | null {
  return options.find((option) => option.id === saved[0]?.id)?.key ?? null;
}

function toSummaryItems(
  key: string | null,
  options: readonly HealthOptionInfo[]
): PersonalisationSummaryItem[] {
  return options
    .filter((option) => option.key === key)
    .map(({ id, label }) => ({ id, name: label }));
}

/** One detail: its onboarding step with the saved value and a "Save" button. */
export default function PersonalisationEditor({
  field,
  info,
  summary,
  allergies,
  personalisation,
  onClose,
}: PersonalisationEditorProps) {
  const { saveChanges, saveAllergens, isSaving } = personalisation;
  const conditions = info.health_conditions.options;
  const goals = info.health_goals.options;

  const [gender, setGender] = useState(summary.gender);
  const [age, setAge] = useState(summary.age ?? DEFAULT_AGE);
  const [dob, setDob] = useState(() => getSavedDob(summary));
  const [height, setHeight] = useState(summary.height_cm ?? DEFAULT_HEIGHT_CM);
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [weight, setWeight] = useState(summary.weight_kg ?? DEFAULT_WEIGHT_KG);
  const [activityId, setActivityId] = useState(
    summary.activity_level?.id ?? null
  );
  const [health, setHealth] = useState<HealthSelection>(() => ({
    conditionKey: keyOfSaved(summary.health_conditions, conditions),
    goalKey: keyOfSaved(summary.health_goals, goals),
  }));
  const [diet, setDiet] = useState(summary.diet);
  /** `null` until the user changes it: then the saved ones apply. */
  const [changedAllergyIds, setChangedAllergyIds] = useState<number[] | null>(
    null
  );
  const allergyIds =
    changedAllergyIds ??
    (allergies.items ?? [])
      .filter((item) => item.selected)
      .map((item) => item.id);

  const [changedCustomNames, setChangedCustomNames] = useState<
    string[] | null
  >(null);
  const customNames =
    changedCustomNames ??
    (allergies.items ? getCustomAllergyNames(summary, allergies.items) : []);
  const [showCustomAllergies, setShowCustomAllergies] = useState(false);
  const closeCustomAllergies = useCallback(
    () => setShowCustomAllergies(false),
    []
  );

  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const finish = async (request: Promise<boolean>) => {
    // On failure the error is already shown; stay here to try again.
    if (!(await request)) return;
    notify.success(`${field.label} updated successfully.`, {
      id: "personalisation-saved",
    });
    onClose();
  };

  const save = (
    changes: PersonalisationChanges,
    summaryChanges: Partial<PersonalisationSummary>
  ) => void finish(saveChanges(changes, summaryChanges));

  const renderStep = () => {
    switch (field.key) {
      case "gender":
        return (
          <SignupGenderStep
            info={info.gender}
            gender={gender}
            onChangeGender={setGender}
            onBack={onClose}
            onNext={() => {
              if (!gender) return;
              const option = info.gender.options.find((o) => o.key === gender);
              save({ gender }, { gender, gender_text: option?.label ?? gender });
            }}
          />
        );
      case "age": {
        const value = clamp(age, info.age);
        return (
          <SignupAgeStep
            info={info.age}
            age={value}
            dob={dob}
            onChangeAge={setAge}
            onChangeDob={setDob}
            onBack={onClose}
            onNext={() =>
              save(
                { age: value, ...(dob ? { dob } : {}) },
                { age: value, dob: dob || null }
              )
            }
          />
        );
      }
      case "height": {
        const value = clamp(height, getHeightCmLimits(info.height));
        return (
          <SignupHeightStep
            info={info.height}
            heightCm={value}
            unit={heightUnit}
            onChangeHeightCm={setHeight}
            onChangeUnit={setHeightUnit}
            onBack={onClose}
            onNext={() => save({ height: value }, { height_cm: value })}
          />
        );
      }
      case "weight": {
        const value = clamp(weight, getWeightKgLimits(info.weight));
        return (
          <SignupWeightStep
            info={info.weight}
            weightKg={value}
            onChangeWeightKg={setWeight}
            onBack={onClose}
            onNext={() => save({ weight: value }, { weight_kg: value })}
          />
        );
      }
      case "activity":
        return (
          <SignupActivityStep
            info={info.activity_levels}
            activityLevelId={activityId}
            onChangeActivityLevel={setActivityId}
            onBack={onClose}
            onNext={() => {
              const option = info.activity_levels.options.find(
                (o) => o.id === activityId
              );
              if (!option) return;
              save(
                { activity_level_id: option.id },
                { activity_level: { id: option.id, name: option.label } }
              );
            }}
          />
        );
      case "health-priority":
        return (
          <SignupHealthPriorityStep
            conditions={info.health_conditions}
            goals={info.health_goals}
            description=""
            footnote={summary.future_goal_disclaimer}
            selection={health}
            onToggle={(group, option) =>
              setHealth((current) =>
                toggleHealthOption(current, group, option, [
                  ...conditions,
                  ...goals,
                ])
              )
            }
            onBack={onClose}
            onNext={() =>
              // Both, so switching from a condition to a goal clears the first.
              save(
                {
                  health_condition_ids: selectedIdString(
                    health.conditionKey,
                    conditions
                  ),
                  health_goal_ids: selectedIdString(health.goalKey, goals),
                },
                {
                  health_conditions: toSummaryItems(
                    health.conditionKey,
                    conditions
                  ),
                  health_goals: toSummaryItems(health.goalKey, goals),
                }
              )
            }
          />
        );
      case "diet":
        return (
          <SignupDietStep
            info={info.diet_preferences}
            diet={diet}
            onChangeDiet={setDiet}
            onBack={onClose}
            onNext={() => {
              if (!diet) return;
              const option = info.diet_preferences.options.find(
                (o) => o.key === diet
              );
              save({ diet }, { diet, diet_text: option?.label ?? diet });
            }}
          />
        );
      case "allergens":
        return (
          <SignupAllergiesStep
            info={info.allergies}
            allergies={allergies.items}
            isLoadingAllergies={allergies.isLoading}
            allergiesError={allergies.error}
            onRetryAllergies={allergies.retry}
            selectedIds={allergyIds}
            onToggleAllergy={(id) =>
              setChangedAllergyIds(
                allergyIds.includes(id)
                  ? allergyIds.filter((item) => item !== id)
                  : [...allergyIds, id]
              )
            }
            customNames={customNames}
            onRemoveCustomName={(removed) =>
              setChangedCustomNames(
                customNames.filter((name) => name !== removed)
              )
            }
            onOpenCustomAllergies={() => setShowCustomAllergies(true)}
            onBack={onClose}
            onFinish={() => void finish(saveAllergens(allergyIds, customNames))}
            isSubmitting={isSaving}
            hasSaveError={false}
          />
        );
    }
  };

  return (
    // The steps need a bounded height: they scroll inside it, above "Save".
    <div className="mx-auto flex h-[calc(100dvh-90px)] max-h-[820px] min-h-[480px] w-full max-w-[600px] flex-col pt-4 pb-2 sm:pt-6 sm:pb-8">
      <div className="grid shrink-0 grid-cols-[44px_1fr_44px] items-center gap-2 px-5">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          aria-label="Back to all details"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border-[1.5px] border-fs-app-green bg-white text-[#007A37] transition hover:bg-fs-app-mint focus-visible:ring-3 focus-visible:ring-fs-app-green/35 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-center text-[20px] leading-tight font-extrabold tracking-tight text-balance outline-none sm:text-[24px]"
        >
          {field.title}
        </h1>
      </div>

      {field.key === "health-priority" && summary.condition_goal_disclaimer && (
        <p className="mt-3 shrink-0 px-5 text-center text-[13px] leading-snug font-medium text-pretty text-[#5F6E65] sm:text-[14px]">
          {summary.condition_goal_disclaimer}
        </p>
      )}

      <StepEditContext.Provider value={{ isSaving }}>
        {renderStep()}
      </StepEditContext.Provider>

      {showCustomAllergies &&
        createPortal(
          <CustomAllergyPopup
            initialNames={customNames}
            listedNames={(allergies.items ?? []).map((item) => item.name)}
            onSubmit={(names) => {
              setChangedCustomNames(names);
              closeCustomAllergies();
            }}
            onDismiss={closeCustomAllergies}
          />,
          document.body
        )}
    </div>
  );
}

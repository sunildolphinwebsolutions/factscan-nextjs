"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import CustomAllergyPopup from "@/components/auth/CustomAllergyPopup";
import { StepEditContext } from "@/components/auth/OnboardingStepShell";
import SignupAgeStep from "@/components/auth/SignupAgeStep";
import {
  getHeightCmLimits,
  type HeightUnit,
} from "@/components/auth/SignupHeightStep";
import { getWeightKgLimits } from "@/components/auth/SignupWeightStep";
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
import { EditHeightStep, EditWeightStep } from "./EditMeasurementStep";
import {
  EditActivityStep,
  EditAllergensStep,
  EditDietStep,
  EditGenderStep,
  EditHealthPriorityStep,
} from "./EditOptionSteps";
import EditorLayout from "./EditorLayout";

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
  /** The other details, shown next to this one on wide screens. */
  nav: ReactNode;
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
  nav,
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
          <EditGenderStep
            info={info.gender}
            gender={gender}
            onChange={setGender}
            onSave={() => {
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
          <EditHeightStep
            info={info.height}
            heightCm={value}
            unit={heightUnit}
            onChangeHeightCm={setHeight}
            onChangeUnit={setHeightUnit}
            onSave={() => save({ height: value }, { height_cm: value })}
          />
        );
      }
      case "weight": {
        const value = clamp(weight, getWeightKgLimits(info.weight));
        return (
          <EditWeightStep
            info={info.weight}
            weightKg={value}
            onChangeWeightKg={setWeight}
            onSave={() => save({ weight: value }, { weight_kg: value })}
          />
        );
      }
      case "activity":
        return (
          <EditActivityStep
            info={info.activity_levels}
            activityLevelId={activityId}
            onChange={setActivityId}
            onSave={() => {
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
          <EditHealthPriorityStep
            conditions={info.health_conditions}
            goals={info.health_goals}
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
            onSave={() =>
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
          <EditDietStep
            info={info.diet_preferences}
            diet={diet}
            onChange={setDiet}
            onSave={() => {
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
          <EditAllergensStep
            allergies={allergies}
            selectedIds={allergyIds}
            onToggle={(id) =>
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
            onSave={() => void finish(saveAllergens(allergyIds, customNames))}
            isSaving={isSaving}
          />
        );
    }
  };

  return (
    <EditorLayout
      field={field}
      nav={nav}
      disclaimer={
        field.key === "health-priority" && summary.condition_goal_disclaimer
      }
      headingRef={headingRef}
      isBackDisabled={isSaving}
      onClose={onClose}
    >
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
    </EditorLayout>
  );
}

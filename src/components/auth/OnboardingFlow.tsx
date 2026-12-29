"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { useOnboarding } from "@/hooks/useOnboarding";
import { ageFromDob, parseDob } from "@/lib/onboarding/dob";
import {
  clearOnboardingDraft,
  saveOnboardingDraft,
  type OnboardingDraft,
} from "@/lib/onboarding/draft";
import {
  EMPTY_HEALTH_SELECTION,
  selectedIdString,
  toggleHealthOption,
  type HealthSelection,
} from "@/lib/onboarding/selection";
import type { OnboardingStep } from "@/lib/onboarding/steps";
import { normalizeProfileName } from "@/lib/auth/validation";
import { notify } from "@/lib/notify";
import type {
  HealthOptionInfo,
  OnboardingInfoResponse,
  SavePersonalisationRequest,
  SavePersonalisationResponse,
} from "@/types/onboarding";
import CustomAllergyPopup from "./CustomAllergyPopup";
import LocationPermissionPopup, {
  type LocationPermissionResult,
} from "./LocationPermissionPopup";
import ReferralCodePopup from "./ReferralCodePopup";
import SignupActivityStep from "./SignupActivityStep";
import SignupAgeStep from "./SignupAgeStep";
import SignupAllergiesStep from "./SignupAllergiesStep";
import SignupCompleteStep from "./SignupCompleteStep";
import SignupDietStep from "./SignupDietStep";
import SignupGenderStep from "./SignupGenderStep";
import SignupHealthPriorityStep from "./SignupHealthPriorityStep";
import SignupHeightStep, {
  getHeightCmLimits,
  type HeightUnit,
} from "./SignupHeightStep";
import SignupNameStep from "./SignupNameStep";
import SignupStateStep from "./SignupStateStep";
import SignupWeightStep, { getWeightKgLimits } from "./SignupWeightStep";

/** Steps shown with the 8-segment progress bar, in order. */
const PROGRESS_STEPS: readonly OnboardingStep[] = [
  "gender",
  "age",
  "height",
  "weight",
  "activity",
  "health-priority",
  "diet",
  "allergies",
];
const TOTAL_PROGRESS_STEPS = PROGRESS_STEPS.length;

const DEFAULT_AGE = 25;
const DEFAULT_HEIGHT_CM = 170;
const DEFAULT_WEIGHT_KG = 59;

/** Location answer: coordinates when allowed, otherwise the state is required. */
type LocationAnswer =
  | { status: "unknown" }
  | { status: "granted"; latitude: number; longitude: number }
  | { status: "denied" };

interface OnboardingFlowProps {
  step: OnboardingStep;
  onStepChange: (step: OnboardingStep) => void;
  /** Owner of the draft; `null` = unknown, so no draft is kept. */
  customerId: number | null;
  /** Pre-fills the name step (the customer's current name, if any). */
  initialName: string;
  /** Answers from before a page refresh. */
  draft: OnboardingDraft | null;
  /** Everything is saved and the user left the complete screen. */
  onFinished: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function progressIndex(step: OnboardingStep): number {
  return PROGRESS_STEPS.indexOf(step) + 1;
}

/** Shared scroll wrapper for the steps that do not manage their own scrolling. */
function Scroll({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
  );
}

/**
 * The mandatory onboarding after login (rendered by `/onboarding`):
 *
 *   name (edit/profile) → gender → age → height → weight → activity →
 *   health priority → diet → allergies → location popup
 *     allowed → save with latitude / longitude
 *     denied  → "Select Your State" (required) → save with state
 *   → complete (from the save response) → referral popup (static) → done
 *
 * Step texts, options and limits come from `onboardinginfo`. The answers are
 * kept here (and in the tab's draft, see `draft.ts`) until the final save.
 */
export default function OnboardingFlow({
  step,
  onStepChange,
  customerId,
  initialName,
  draft,
  onFinished,
}: OnboardingFlowProps) {
  const onboarding = useOnboarding({ enabled: true });
  const { info } = onboarding;

  const [name, setName] = useState(draft?.name ?? initialName);
  const [gender, setGender] = useState<string | null>(draft?.gender ?? null);
  const [age, setAge] = useState(draft?.age ?? DEFAULT_AGE);
  const [dob, setDob] = useState(draft?.dob ?? "");
  const [heightCm, setHeightCm] = useState(draft?.heightCm ?? DEFAULT_HEIGHT_CM);
  const [heightUnit, setHeightUnit] = useState<HeightUnit>(draft?.heightUnit ?? "cm");
  const [weightKg, setWeightKg] = useState(draft?.weightKg ?? DEFAULT_WEIGHT_KG);
  const [activityLevelId, setActivityLevelId] = useState<number | null>(draft?.activityLevelId ?? null);
  const [health, setHealth] = useState<HealthSelection>(draft?.health ?? EMPTY_HEALTH_SELECTION);
  const [diet, setDiet] = useState<string | null>(draft?.diet ?? null);
  /** `null` until the user changes it: then the API's `selected` ones apply. */
  const [allergyIds, setAllergyIds] = useState<number[] | null>(draft?.allergyIds ?? null);
  const [customAllergies, setCustomAllergies] = useState<string[]>(draft?.customAllergies ?? []);
  const [location, setLocation] = useState<LocationAnswer>({ status: "unknown" });
  const [stateLabel, setStateLabel] = useState<string | null>(draft?.stateLabel ?? null);
  const [saveResult, setSaveResult] =
    useState<SavePersonalisationResponse | null>(null);
  const [hasSaveError, setHasSaveError] = useState(false);
  const [showLocationPopup, setShowLocationPopup] = useState(false);
  const [showCustomAllergies, setShowCustomAllergies] = useState(false);
  const [showReferral, setShowReferral] = useState(false);

  const apiSelectedIds =
    onboarding.allergies
      ?.filter((item) => item.selected)
      .map((item) => item.id) ?? [];
  const selectedAllergyIds = allergyIds ?? apiSelectedIds;

  const isSaved = saveResult?.onboarding_completed === true;
  useEffect(() => {
    if (isSaved) {
      clearOnboardingDraft();
    } else if (customerId !== null && step !== "complete") {
      saveOnboardingDraft(customerId, {
        step,
        name,
        gender,
        age,
        dob,
        heightCm,
        heightUnit,
        weightKg,
        activityLevelId,
        health,
        diet,
        allergyIds,
        customAllergies,
        stateLabel,
      });
    }
  }, [
    isSaved,
    customerId,
    step,
    name,
    gender,
    age,
    dob,
    heightCm,
    heightUnit,
    weightKg,
    activityLevelId,
    health,
    diet,
    allergyIds,
    customAllergies,
    stateLabel,
  ]);

  const progress = (s: OnboardingStep) => ({
    currentStep: progressIndex(s),
    totalSteps: TOTAL_PROGRESS_STEPS,
  });

  // ---------------------------------------------------------------- name ---

  const handleNameSubmit = async () => {
    const trimmed = normalizeProfileName(name);
    if (!trimmed) return;
    if (await onboarding.saveName(trimmed)) {
      setName(trimmed);
      onStepChange("gender");
    }
  };

  // ------------------------------------------------------------ allergies ---

  const handleToggleAllergy = (id: number) => {
    setHasSaveError(false);
    setAllergyIds(
      selectedAllergyIds.includes(id)
        ? selectedAllergyIds.filter((item) => item !== id)
        : [...selectedAllergyIds, id]
    );
  };

  /** Typed names that match a listed allergen select that allergen instead. */
  const handleCustomAllergiesSubmit = (names: string[]) => {
    const list = onboarding.allergies ?? [];
    const matchedIds: number[] = [];
    const remaining: string[] = [];
    for (const typed of names) {
      const match = list.find(
        (item) => item.name.toLowerCase() === typed.toLowerCase()
      );
      if (match) matchedIds.push(match.id);
      else remaining.push(typed);
    }
    if (matchedIds.length > 0) {
      setAllergyIds([...new Set([...selectedAllergyIds, ...matchedIds])]);
      notify.info("Allergies already in the list were selected for you.", {
        id: "custom-allergy-matched",
      });
    }
    setHasSaveError(false);
    setCustomAllergies(remaining);
    setShowCustomAllergies(false);
  };

  // ----------------------------------------------------------------- save ---

  const buildProfile = (
    data: OnboardingInfoResponse,
    place:
      | { latitude: number; longitude: number }
      | { state: string }
  ): SavePersonalisationRequest | null => {
    if (!gender || activityLevelId === null || !diet) return null;
    const heightLimits = getHeightCmLimits(data.height);
    const weightLimits = getWeightKgLimits(data.weight);
    const parsedDob = dob ? parseDob(dob) : null;
    const finalAge = parsedDob
      ? ageFromDob(parsedDob)
      : clamp(age, data.age.min, data.age.max);
    const conditions = data.health_conditions.options;
    const goals = data.health_goals.options;

    return {
      action: "create",
      gender,
      age: finalAge,
      ...(parsedDob ? { dob } : {}),
      height: clamp(heightCm, heightLimits.min, heightLimits.max),
      weight: clamp(weightKg, weightLimits.min, weightLimits.max),
      activity_level_id: activityLevelId,
      health_condition_ids: selectedIdString(health.conditionKey, conditions),
      health_goal_ids: selectedIdString(health.goalKey, goals),
      diet,
      ...("state" in place
        ? { state: place.state }
        : {
            latitude: place.latitude.toFixed(6),
            longitude: place.longitude.toFixed(6),
          }),
    };
  };

  const save = async (
    place: { latitude: number; longitude: number } | { state: string }
  ) => {
    if (!info || onboarding.isSavingProfile) return;
    const profile = buildProfile(info, place);
    if (!profile) {
      // Should not happen (each step requires its answer); send the user back.
      notify.warning("Please complete all the steps.", { id: "onboarding-incomplete" });
      onStepChange(!gender ? "gender" : activityLevelId === null ? "activity" : "diet");
      return;
    }
    setHasSaveError(false);
    const result = await onboarding.saveProfile(
      {
        SelectedAllergyIDs: selectedAllergyIds,
        NewAllergyNames: customAllergies,
      },
      profile
    );
    if (!result) {
      setHasSaveError(true);
      return;
    }
    setSaveResult(result);
    onStepChange("complete");
  };

  /** Finish on the allergies step: location first (it decides lat/long vs state). */
  const handleAllergiesFinish = () => {
    if (location.status === "granted") {
      void save({ latitude: location.latitude, longitude: location.longitude });
    } else if (location.status === "denied") {
      onStepChange("state");
    } else {
      setShowLocationPopup(true);
    }
  };

  const handleLocationSelect = (result: LocationPermissionResult) => {
    setShowLocationPopup(false);
    if (result.coords) {
      const { latitude, longitude } = result.coords;
      setLocation({ status: "granted", latitude, longitude });
      void save({ latitude, longitude });
    } else {
      // Not allowed, failed or unsupported: the state becomes required.
      setLocation({ status: "denied" });
      onStepChange("state");
    }
  };

  const handleStateContinue = () => {
    if (!stateLabel) return;
    void save({ state: stateLabel });
  };

  // --------------------------------------------------------------- render ---

  const renderInfoFallback = () => (
    <Scroll>
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        {onboarding.infoError && !onboarding.isLoadingInfo ? (
          <>
            <p role="alert" className="text-[14px] font-semibold text-[#B91C1C]">
              {onboarding.infoError}
            </p>
            <button
              type="button"
              onClick={() => void onboarding.retryInfo()}
              className="cursor-pointer rounded-[10px] border border-[#006B2E] px-4 py-2 text-[13.5px] font-bold text-[#006B2E] transition hover:bg-[#F2FBF5]"
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <Loader2 size={26} className="animate-spin text-[#006B2E]" aria-hidden="true" />
            <p className="text-[13.5px] font-semibold text-[#374151]">
              Loading your personalisation…
            </p>
          </>
        )}
      </div>
    </Scroll>
  );

  const renderStep = () => {
    if (step === "name") {
      return (
        <Scroll>
          <SignupNameStep
            name={name}
            onChangeName={setName}
            onSubmit={() => void handleNameSubmit()}
            isSubmitting={onboarding.isSavingName}
          />
        </Scroll>
      );
    }

    if (step === "complete") {
      return saveResult ? (
        <Scroll>
          <SignupCompleteStep
            result={saveResult}
            onStart={() => setShowReferral(true)}
            onClose={onFinished}
          />
        </Scroll>
      ) : null;
    }

    if (!info) return renderInfoFallback();

    switch (step) {
      case "gender":
        return (
          <Scroll>
            <SignupGenderStep
              info={info.gender}
              gender={gender}
              onChangeGender={setGender}
              onBack={() => onStepChange("name")}
              onNext={() => gender && onStepChange("age")}
              {...progress("gender")}
            />
          </Scroll>
        );
      case "age":
        return (
          <Scroll>
            <SignupAgeStep
              info={info.age}
              age={clamp(age, info.age.min, info.age.max)}
              dob={dob}
              onChangeAge={setAge}
              onChangeDob={setDob}
              onBack={() => onStepChange("gender")}
              onNext={() => onStepChange("height")}
              {...progress("age")}
            />
          </Scroll>
        );
      case "height": {
        const limits = getHeightCmLimits(info.height);
        return (
          <Scroll>
            <SignupHeightStep
              info={info.height}
              heightCm={clamp(heightCm, limits.min, limits.max)}
              unit={heightUnit}
              onChangeHeightCm={setHeightCm}
              onChangeUnit={setHeightUnit}
              onBack={() => onStepChange("age")}
              onNext={() => onStepChange("weight")}
              {...progress("height")}
            />
          </Scroll>
        );
      }
      case "weight": {
        const limits = getWeightKgLimits(info.weight);
        return (
          <Scroll>
            <SignupWeightStep
              info={info.weight}
              weightKg={clamp(weightKg, limits.min, limits.max)}
              onChangeWeightKg={setWeightKg}
              onBack={() => onStepChange("height")}
              onNext={() => onStepChange("activity")}
              {...progress("weight")}
            />
          </Scroll>
        );
      }
      case "activity":
        return (
          <Scroll>
            <SignupActivityStep
              info={info.activity_levels}
              activityLevelId={activityLevelId}
              onChangeActivityLevel={setActivityLevelId}
              onBack={() => onStepChange("weight")}
              onNext={() => activityLevelId !== null && onStepChange("health-priority")}
              {...progress("activity")}
            />
          </Scroll>
        );
      case "health-priority": {
        const allHealthOptions: HealthOptionInfo[] = [
          ...info.health_conditions.options,
          ...info.health_goals.options,
        ];
        return (
          <Scroll>
            <SignupHealthPriorityStep
              conditions={info.health_conditions}
              goals={info.health_goals}
              description={
                info.condition_goal_disclaimer || info.health_conditions.description
              }
              footnote={info.future_goal_disclaimer}
              selection={health}
              onToggle={(group, option) =>
                setHealth((current) =>
                  toggleHealthOption(current, group, option, allHealthOptions)
                )
              }
              onBack={() => onStepChange("activity")}
              onNext={() => onStepChange("diet")}
              {...progress("health-priority")}
            />
          </Scroll>
        );
      }
      case "diet":
        return (
          <Scroll>
            <SignupDietStep
              info={info.diet_preferences}
              diet={diet}
              onChangeDiet={setDiet}
              onBack={() => onStepChange("health-priority")}
              onNext={() => diet && onStepChange("allergies")}
              {...progress("diet")}
            />
          </Scroll>
        );
      case "allergies":
        return (
          <SignupAllergiesStep
            info={info.allergies}
            allergies={onboarding.allergies}
            isLoadingAllergies={onboarding.isLoadingAllergies}
            allergiesError={onboarding.allergiesError}
            onRetryAllergies={() => void onboarding.retryAllergies()}
            selectedIds={selectedAllergyIds}
            onToggleAllergy={handleToggleAllergy}
            customNames={customAllergies}
            onRemoveCustomName={(removed) => {
              setHasSaveError(false);
              setCustomAllergies((names) => names.filter((n) => n !== removed));
            }}
            onOpenCustomAllergies={() => setShowCustomAllergies(true)}
            onBack={() => onStepChange("diet")}
            onFinish={handleAllergiesFinish}
            isSubmitting={onboarding.isSavingProfile}
            hasSaveError={hasSaveError}
            {...progress("allergies")}
          />
        );
      case "state":
        return (
          <Scroll>
            <SignupStateStep
              info={info.state}
              state={stateLabel}
              onChangeState={(label) => {
                setHasSaveError(false);
                setStateLabel(label);
              }}
              onBack={() => onStepChange("allergies")}
              onContinue={handleStateContinue}
              isSubmitting={onboarding.isSavingProfile}
              hasSaveError={hasSaveError}
              currentStep={TOTAL_PROGRESS_STEPS}
              totalSteps={TOTAL_PROGRESS_STEPS}
            />
          </Scroll>
        );
      default:
        return null;
    }
  };

  // Popups cover the whole page, so they are portalled to <body>.
  const canPortal = typeof document !== "undefined";

  return (
    <>
      {renderStep()}

      {canPortal &&
        showLocationPopup &&
        createPortal(
          <LocationPermissionPopup
            onSelect={handleLocationSelect}
            onDismiss={() => setShowLocationPopup(false)}
          />,
          document.body
        )}

      {canPortal &&
        showCustomAllergies &&
        createPortal(
          <CustomAllergyPopup
            initialNames={customAllergies}
            onSubmit={handleCustomAllergiesSubmit}
            onDismiss={() => setShowCustomAllergies(false)}
          />,
          document.body
        )}

      {canPortal &&
        showReferral &&
        createPortal(
          // TEMPORARY: the referral code is not sent anywhere yet (static UI).
          <ReferralCodePopup onSubmit={onFinished} onSkip={onFinished} />,
          document.body
        )}
    </>
  );
}

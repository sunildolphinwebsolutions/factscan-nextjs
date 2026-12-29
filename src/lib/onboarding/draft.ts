import type { HeightUnit } from "@/components/auth/SignupHeightStep";
import type { HealthSelection } from "./selection";
import { ONBOARDING_STEPS, type OnboardingStep } from "./steps";

/**
 * Unsaved onboarding answers, so a page refresh continues where the user
 * was. They include health details, so they live in `sessionStorage` (this
 * tab only) and are removed after the save and on logout. The location is
 * left out on purpose: it is asked again.
 */
export interface OnboardingDraft {
  step: Exclude<OnboardingStep, "complete">;
  name: string;
  gender: string | null;
  age: number;
  dob: string;
  heightCm: number;
  heightUnit: HeightUnit;
  weightKg: number;
  activityLevelId: number | null;
  health: HealthSelection;
  diet: string | null;
  allergyIds: number[] | null;
  customAllergies: string[];
  stateLabel: string | null;
}

interface StoredDraft {
  /** Another customer using the same tab must never see these answers. */
  customerId: number;
  draft: OnboardingDraft;
}

const STORAGE_KEY = "factscan_onboarding_draft";

const isString = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => Number.isFinite(value);
const isNullOr = <T>(value: unknown, check: (v: unknown) => v is T) =>
  value === null || check(value);

function isDraft(value: unknown): value is OnboardingDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Partial<OnboardingDraft>;
  return (
    isString(draft.step) &&
    ONBOARDING_STEPS.includes(draft.step) &&
    (draft.step as OnboardingStep) !== "complete" &&
    isString(draft.name) &&
    isNullOr(draft.gender, isString) &&
    isNumber(draft.age) &&
    isString(draft.dob) &&
    isNumber(draft.heightCm) &&
    (draft.heightUnit === "cm" || draft.heightUnit === "ft") &&
    isNumber(draft.weightKg) &&
    isNullOr(draft.activityLevelId, isNumber) &&
    Boolean(draft.health) &&
    isNullOr(draft.health?.conditionKey, isString) &&
    isNullOr(draft.health?.goalKey, isString) &&
    isNullOr(draft.diet, isString) &&
    (draft.allergyIds === null ||
      (Array.isArray(draft.allergyIds) && draft.allergyIds.every(isNumber))) &&
    Array.isArray(draft.customAllergies) &&
    draft.customAllergies.every(isString) &&
    isNullOr(draft.stateLabel, isString)
  );
}

/** This customer's draft in this tab; `null` if there is none or it is unreadable. */
export function loadOnboardingDraft(customerId: number): OnboardingDraft | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<StoredDraft> | null;
    return stored?.customerId === customerId && isDraft(stored.draft)
      ? stored.draft
      : null;
  } catch {
    return null;
  }
}

export function saveOnboardingDraft(
  customerId: number,
  draft: OnboardingDraft
): void {
  try {
    const stored: StoredDraft = { customerId, draft };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage full or unavailable: a refresh simply starts again.
  }
}

export function clearOnboardingDraft(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable: nothing was stored.
  }
}

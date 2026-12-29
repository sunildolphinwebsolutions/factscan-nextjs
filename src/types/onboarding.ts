/**
 * Onboarding (personalisation) API contracts. Every backend response is
 * wrapped in the global `ApiResponse<T>` envelope (`{ status, message, data }`,
 * see `@/types/api`); the `*Response` types below describe its `data` field.
 */

// ---------------------------------------------------------------------------
// GET /api/web/customer/personalisation/onboardinginfo
// ---------------------------------------------------------------------------

/** Title + description shown at the top of a step. */
export interface OnboardingStepText {
  title: string;
  description: string;
}

export interface GenderOptionInfo {
  /** e.g. `male`, `female`; sent as `gender` on save. */
  key: string;
  label: string;
}

export interface GenderStepInfo extends OnboardingStepText {
  options: GenderOptionInfo[];
}

export interface AgeStepInfo extends OnboardingStepText {
  min: number;
  max: number;
  /** Label above the birthdate input, e.g. "Enter Birthdate". */
  dob_text: string;
}

/** A unit option for height / weight. `key` is e.g. `cm`, `ft_in`, `kg`. */
export interface MeasurementOptionInfo {
  key: string;
  label: string;
  min: number;
  max: number;
  unit: string;
}

export interface MeasurementStepInfo extends OnboardingStepText {
  options: MeasurementOptionInfo[];
}

export interface ActivityLevelOptionInfo {
  /** Sent as `activity_level_id` on save. */
  id: number;
  key: string;
  label: string;
  labelinfo: string;
  image: string;
  bg_color: string;
  border_color: string;
}

export interface ActivityStepInfo extends OnboardingStepText {
  options: ActivityLevelOptionInfo[];
}

/**
 * A health condition or health goal. `incompatible` lists the keys (from
 * either list) that cannot be selected together with this one.
 */
export interface HealthOptionInfo {
  id: number;
  key: string;
  label: string;
  image: string;
  compatible: string[];
  incompatible: string[];
}

export interface HealthStepInfo extends OnboardingStepText {
  options: HealthOptionInfo[];
}

export interface DietOptionInfo {
  /** e.g. `vg`, `nvg`; sent as `diet` on save. */
  key: string;
  label: string;
  image: string;
  compatible: string[];
  incompatible: string[];
}

export interface DietStepInfo extends OnboardingStepText {
  options: DietOptionInfo[];
}

export interface OnboardingInfoResponse {
  general_disclaimer: string;
  /** Shown under the health priority title. */
  condition_goal_disclaimer: string;
  /** Shown at the bottom of the health priority step. */
  future_goal_disclaimer: string;
  gender: GenderStepInfo;
  age: AgeStepInfo;
  height: MeasurementStepInfo;
  weight: MeasurementStepInfo;
  activity_levels: ActivityStepInfo;
  health_conditions: HealthStepInfo;
  health_goals: HealthStepInfo;
  diet_preferences: DietStepInfo;
  allergies: OnboardingStepText;
  state: OnboardingStepText;
}

// ---------------------------------------------------------------------------
// GET / POST /api/web/customer/allergies
// ---------------------------------------------------------------------------

export interface AllergyItem {
  id: number;
  name: string;
  icon: string | null;
  /** Already saved for this customer. */
  selected: boolean;
  detail: string | null;
  raw_name: string;
}

export type AllergiesResponse = AllergyItem[];

/** JSON body. Both lists are always sent, empty when nothing is chosen. */
export interface SaveAllergiesRequest {
  SelectedAllergyIDs: number[];
  NewAllergyNames: string[];
}

// ---------------------------------------------------------------------------
// POST /api/web/customer/edit/profile
// ---------------------------------------------------------------------------

export interface EditProfileRequest {
  name: string;
}

export interface EditProfileResponse {
  id: number;
  name: string;
}

// ---------------------------------------------------------------------------
// POST /api/web/customer/personalisation/save
// ---------------------------------------------------------------------------

/**
 * JSON body. Location rule: either `latitude` + `longitude` (location
 * allowed) or `state` (location denied), never both. `sub_diet` and
 * `location` are not sent. Condition / goal ids are comma-separated strings,
 * `""` when skipped.
 */
export interface SavePersonalisationRequest {
  action: "create";
  gender: string;
  age: number;
  /** `DD/MM/YYYY`, only when the user entered a birthdate. */
  dob?: string;
  /** Always centimetres. */
  height: number;
  /** Always kilograms. */
  weight: number;
  activity_level_id: number;
  health_condition_ids: string;
  health_goal_ids: string;
  diet: string;
  state?: string;
  latitude?: string;
  longitude?: string;
}

/** The profile fields that can be changed after onboarding (not the location). */
export type PersonalisationChanges = Partial<
  Pick<
    SavePersonalisationRequest,
    | "gender"
    | "age"
    | "dob"
    | "height"
    | "weight"
    | "activity_level_id"
    | "health_condition_ids"
    | "health_goal_ids"
    | "diet"
  >
>;

/** JSON body of an edit: only the changed fields, the backend keeps the rest. */
export interface UpdatePersonalisationRequest extends PersonalisationChanges {
  action: "update";
}

export interface NutritionSummaryItem {
  label: string;
  value: string;
  bg_color: string;
  image: string;
}

export interface HealthProfileDisclaimerItem {
  text: string;
  icon: string;
}

export interface SavePersonalisationResponse {
  onboarding_completed: boolean;
  title: string;
  description: string;
  nutrition_summary: NutritionSummaryItem[];
  health_profile_disclaimer: {
    title: string;
    items: HealthProfileDisclaimerItem[];
  };
}

// ---------------------------------------------------------------------------
// GET /api/web/customer/personalisation/summary
// ---------------------------------------------------------------------------

export interface PersonalisationSummaryItem {
  id: number;
  name: string;
}

/** The saved health profile. The location fields are left out: not used here. */
export interface PersonalisationSummary {
  general_disclaimer: string;
  condition_goal_disclaimer: string;
  future_goal_disclaimer: string;
  gender: string | null;
  gender_text: string | null;
  age: number | null;
  dob: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_level: PersonalisationSummaryItem | null;
  health_conditions: PersonalisationSummaryItem[];
  health_goals: PersonalisationSummaryItem[];
  /** e.g. `vg`. */
  diet: string | null;
  diet_text: string | null;
  /** Names only, including the ones the user typed in. */
  allergens: string[];
}

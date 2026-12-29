import type {
  AllergyItem,
  PersonalisationSummary,
} from "@/types/onboarding";
import { findSameAllergy } from "./allergyName";
import { ageFromDob, isoToDob, parseDob } from "./dob";

/** The details the user can change after onboarding, in display order. */
export const EDIT_FIELDS = [
  { key: "gender", label: "Gender", title: "Update Gender" },
  { key: "age", label: "Age", title: "Update Age" },
  { key: "height", label: "Height", title: "Update Height" },
  { key: "weight", label: "Weight", title: "Update Weight" },
  { key: "activity", label: "Daily Activity", title: "Update Daily Activity" },
  {
    key: "health-priority",
    label: "Health Priority",
    title: "Update Health Priority",
  },
  { key: "diet", label: "Diet Preference", title: "Update Diet Preference" },
  { key: "allergens", label: "Allergens", title: "Update Allergens" },
] as const;

export type EditField = (typeof EDIT_FIELDS)[number];
export type EditFieldKey = EditField["key"];

const NOT_SET = "Not set";
const NONE = "None";

/**
 * The saved allergies the user typed in. The summary has only names, so these
 * are the ones that are not a selected allergy of the list.
 */
export function getCustomAllergyNames(
  summary: PersonalisationSummary,
  allergies: AllergyItem[]
): string[] {
  const selectedNames = allergies
    .filter((item) => item.selected)
    .flatMap((item) => [item.name, item.raw_name ?? item.name]);
  return (summary.allergens ?? []).filter(
    (name) => !findSameAllergy(name, selectedNames)
  );
}

/** The value shown next to a field in the list. */
export function getFieldValue(
  key: EditFieldKey,
  summary: PersonalisationSummary,
  /** `null` while the allergy list is not loaded. */
  allergies: AllergyItem[] | null
): string {
  switch (key) {
    case "gender":
      return summary.gender_text || summary.gender || NOT_SET;
    case "age":
      return summary.age === null ? NOT_SET : `${summary.age} yrs`;
    case "height":
      return summary.height_cm === null ? NOT_SET : `${summary.height_cm} cm`;
    case "weight":
      return summary.weight_kg === null ? NOT_SET : `${summary.weight_kg} kg`;
    case "activity":
      return summary.activity_level?.name || NOT_SET;
    case "health-priority":
      return (
        [...summary.health_conditions, ...summary.health_goals]
          .map((item) => item.name)
          .join(", ") || NONE
      );
    case "diet":
      return summary.diet_text || summary.diet || NOT_SET;
    case "allergens":
      if (!allergies) return "…";
      return (
        [
          ...allergies.filter((item) => item.selected).map((item) => item.name),
          ...getCustomAllergyNames(summary, allergies),
        ].join(", ") || NONE
      );
  }
}

/** The saved birthdate as `DD/MM/YYYY`, or `""` when there is no usable one. */
export function getSavedDob(summary: PersonalisationSummary): string {
  if (!summary.dob) return "";
  const dob = parseDob(summary.dob)
    ? summary.dob
    : isoToDob(summary.dob.slice(0, 10));
  const parsed = parseDob(dob);
  // Ignore it when the age was changed on its own afterwards.
  return parsed && ageFromDob(parsed) === summary.age ? dob : "";
}

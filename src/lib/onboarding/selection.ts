import type { HealthOptionInfo } from "@/types/onboarding";

/**
 * Health priority selection: at most one health condition and one health
 * goal, and never two options the API marks as incompatible (an option's
 * `incompatible` lists keys from either list). With the current API data
 * every option is incompatible with every other one, so only one can be
 * picked in total.
 */
export interface HealthSelection {
  conditionKey: string | null;
  goalKey: string | null;
}

export const EMPTY_HEALTH_SELECTION: HealthSelection = {
  conditionKey: null,
  goalKey: null,
};

function areIncompatible(a: HealthOptionInfo, b: HealthOptionInfo): boolean {
  return a.incompatible.includes(b.key) || b.incompatible.includes(a.key);
}

/**
 * Ticks or unticks `option`. Ticking replaces the other option of the same
 * group and clears the other group's option when the two are incompatible.
 */
export function toggleHealthOption(
  selection: HealthSelection,
  group: "condition" | "goal",
  option: HealthOptionInfo,
  allOptions: readonly HealthOptionInfo[]
): HealthSelection {
  const isCondition = group === "condition";
  const current = isCondition ? selection.conditionKey : selection.goalKey;
  const otherKey = isCondition ? selection.goalKey : selection.conditionKey;

  if (current === option.key) {
    return isCondition
      ? { ...selection, conditionKey: null }
      : { ...selection, goalKey: null };
  }

  const other = allOptions.find((item) => item.key === otherKey);
  const keptOther = other && !areIncompatible(option, other) ? otherKey : null;

  return isCondition
    ? { conditionKey: option.key, goalKey: keptOther }
    : { conditionKey: keptOther, goalKey: option.key };
}

/** The selected option's id as the API string (`""` when nothing is selected). */
export function selectedIdString(
  key: string | null,
  options: readonly HealthOptionInfo[]
): string {
  if (!key) return "";
  const option = options.find((item) => item.key === key);
  return option ? String(option.id) : "";
}

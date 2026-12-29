export const ONBOARDING_STEPS = [
  "name",
  "gender",
  "age",
  "height",
  "weight",
  "activity",
  "health-priority",
  "diet",
  "allergies",
  "state",
  "complete",
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

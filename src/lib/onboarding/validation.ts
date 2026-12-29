import type {
  AllergiesResponse,
  OnboardingInfoResponse,
  SavePersonalisationRequest,
  SavePersonalisationResponse,
} from "@/types/onboarding";
import { ageFromDob, parseDob } from "./dob";
import { isKnownStateLabel } from "./states";

// ---------------------------------------------------------------------------
// Response guards (used as `validate` in apiGet / apiPost)
// ---------------------------------------------------------------------------

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function hasOptions(value: unknown): boolean {
  return isObject(value) && Array.isArray(value.options);
}

export function isOnboardingInfoResponse(
  data: unknown
): data is OnboardingInfoResponse {
  if (!isObject(data)) return false;
  return (
    hasOptions(data.gender) &&
    isObject(data.age) &&
    hasOptions(data.height) &&
    hasOptions(data.weight) &&
    hasOptions(data.activity_levels) &&
    hasOptions(data.health_conditions) &&
    hasOptions(data.health_goals) &&
    hasOptions(data.diet_preferences)
  );
}

export function isAllergiesResponse(data: unknown): data is AllergiesResponse {
  return (
    Array.isArray(data) &&
    data.every(
      (item) =>
        isObject(item) &&
        typeof item.id === "number" &&
        typeof item.name === "string"
    )
  );
}

export function isSavePersonalisationResponse(
  data: unknown
): data is SavePersonalisationResponse {
  return isObject(data) && typeof data.onboarding_completed === "boolean";
}

// ---------------------------------------------------------------------------
// Personalisation save payload (checked again by `/api/onboarding/save`)
// ---------------------------------------------------------------------------

/** Generic sanity limits; the step UI applies the API's own min / max. */
const AGE_LIMITS = { min: 1, max: 150 } as const;
const HEIGHT_CM_LIMITS = { min: 30, max: 300 } as const;
const WEIGHT_KG_LIMITS = { min: 1, max: 500 } as const;

const ID_LIST_PATTERN = /^(\d+(,\d+)*)?$/;
const COORDINATE_PATTERN = /^-?\d{1,3}(\.\d+)?$/;

function isNumberInRange(
  value: unknown,
  limits: { min: number; max: number }
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= limits.min &&
    value <= limits.max
  );
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isCoordinate(value: unknown, maxAbs: number): value is string {
  return (
    typeof value === "string" &&
    COORDINATE_PATTERN.test(value) &&
    Math.abs(Number(value)) <= maxAbs
  );
}

export type SavePayloadCheck =
  | { ok: true; payload: SavePersonalisationRequest }
  | { ok: false; message: string };

/**
 * Validates a personalisation save body and returns a clean copy with only
 * the fields the backend accepts. Location rule: either latitude + longitude
 * or a state, never both and never neither.
 */
export function checkSavePersonalisationPayload(
  body: unknown
): SavePayloadCheck {
  if (!isObject(body)) return { ok: false, message: "Invalid request body." };

  const fail = (message: string): SavePayloadCheck => ({ ok: false, message });

  if (body.action !== "create") return fail("Invalid action.");
  if (!isNonEmptyString(body.gender)) return fail("Please select your gender.");
  if (!isNumberInRange(body.age, AGE_LIMITS) || !Number.isInteger(body.age)) {
    return fail("Please enter your age or birthdate.");
  }

  let dob: string | undefined;
  if (body.dob !== undefined) {
    const parsed = typeof body.dob === "string" ? parseDob(body.dob) : null;
    if (!parsed || ageFromDob(parsed) !== body.age) {
      return fail("Please enter a valid birthdate (DD/MM/YYYY).");
    }
    dob = body.dob as string;
  }

  if (!isNumberInRange(body.height, HEIGHT_CM_LIMITS)) {
    return fail("Please select your height.");
  }
  if (!isNumberInRange(body.weight, WEIGHT_KG_LIMITS)) {
    return fail("Please select your weight.");
  }
  if (
    typeof body.activity_level_id !== "number" ||
    !Number.isInteger(body.activity_level_id) ||
    body.activity_level_id <= 0
  ) {
    return fail("Please select your activity level.");
  }
  if (
    typeof body.health_condition_ids !== "string" ||
    !ID_LIST_PATTERN.test(body.health_condition_ids) ||
    typeof body.health_goal_ids !== "string" ||
    !ID_LIST_PATTERN.test(body.health_goal_ids)
  ) {
    return fail("Invalid health priority.");
  }
  if (!isNonEmptyString(body.diet)) {
    return fail("Please select your diet preference.");
  }

  const hasCoordinates =
    body.latitude !== undefined || body.longitude !== undefined;
  const hasState = body.state !== undefined;

  const payload: SavePersonalisationRequest = {
    action: "create",
    gender: body.gender,
    age: body.age,
    ...(dob ? { dob } : {}),
    height: body.height,
    weight: body.weight,
    activity_level_id: body.activity_level_id,
    health_condition_ids: body.health_condition_ids,
    health_goal_ids: body.health_goal_ids,
    diet: body.diet,
  };

  if (hasCoordinates && hasState) {
    return fail("Send either your location or your state, not both.");
  }
  if (hasCoordinates) {
    if (
      !isCoordinate(body.latitude, 90) ||
      !isCoordinate(body.longitude, 180)
    ) {
      return fail("Invalid location.");
    }
    return {
      ok: true,
      payload: { ...payload, latitude: body.latitude, longitude: body.longitude },
    };
  }
  if (!isKnownStateLabel(body.state)) {
    return fail("Please select your state.");
  }
  return { ok: true, payload: { ...payload, state: body.state } };
}

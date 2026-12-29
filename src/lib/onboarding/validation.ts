import type {
  AllergiesResponse,
  OnboardingInfoResponse,
  PersonalisationChanges,
  PersonalisationSummary,
  SavePersonalisationRequest,
  SavePersonalisationResponse,
  UpdatePersonalisationRequest,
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

export function isPersonalisationSummary(
  data: unknown
): data is PersonalisationSummary {
  return (
    isObject(data) &&
    "gender" in data &&
    Array.isArray(data.health_conditions) &&
    Array.isArray(data.health_goals)
  );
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

type PayloadCheck<T> =
  | { ok: true; payload: T }
  | { ok: false; message: string };

export type SavePayloadCheck = PayloadCheck<SavePersonalisationRequest>;
export type UpdatePayloadCheck = PayloadCheck<UpdatePersonalisationRequest>;

const isIdList = (value: unknown) =>
  typeof value === "string" && ID_LIST_PATTERN.test(value);

/** Every profile field: whether a value is valid, and the message if not. */
const PROFILE_FIELDS: readonly {
  key: Exclude<keyof PersonalisationChanges, "dob">;
  isValid: (value: unknown) => boolean;
  message: string;
}[] = [
  {
    key: "gender",
    isValid: isNonEmptyString,
    message: "Please select your gender.",
  },
  {
    key: "age",
    isValid: (value) =>
      isNumberInRange(value, AGE_LIMITS) && Number.isInteger(value),
    message: "Please enter your age or birthdate.",
  },
  {
    key: "height",
    isValid: (value) => isNumberInRange(value, HEIGHT_CM_LIMITS),
    message: "Please select your height.",
  },
  {
    key: "weight",
    isValid: (value) => isNumberInRange(value, WEIGHT_KG_LIMITS),
    message: "Please select your weight.",
  },
  {
    key: "activity_level_id",
    isValid: (value) => Number.isInteger(value) && Number(value) > 0,
    message: "Please select your activity level.",
  },
  {
    key: "health_condition_ids",
    isValid: isIdList,
    message: "Invalid health priority.",
  },
  {
    key: "health_goal_ids",
    isValid: isIdList,
    message: "Invalid health priority.",
  },
  {
    key: "diet",
    isValid: isNonEmptyString,
    message: "Please select your diet preference.",
  },
];

/**
 * Checks the profile fields and returns a copy with only those. With
 * `isPartial`, fields that are left out are skipped instead of refused.
 */
function checkProfileFields(
  body: Record<string, unknown>,
  isPartial: boolean
): PayloadCheck<PersonalisationChanges> {
  const fields: Record<string, unknown> = {};
  for (const { key, isValid, message } of PROFILE_FIELDS) {
    if (isPartial && body[key] === undefined) continue;
    if (!isValid(body[key])) return { ok: false, message };
    fields[key] = body[key];
  }
  if (body.dob !== undefined) {
    const parsed = typeof body.dob === "string" ? parseDob(body.dob) : null;
    if (!parsed || ageFromDob(parsed) !== body.age) {
      return {
        ok: false,
        message: "Please enter a valid birthdate (DD/MM/YYYY).",
      };
    }
    fields.dob = body.dob;
  }
  return { ok: true, payload: fields as PersonalisationChanges };
}

/** Validates an edit: at least one profile field, and nothing else is kept. */
export function checkUpdatePersonalisationPayload(
  body: unknown
): UpdatePayloadCheck {
  if (!isObject(body) || body.action !== "update") {
    return { ok: false, message: "Invalid request body." };
  }
  const check = checkProfileFields(body, true);
  if (!check.ok) return check;
  if (Object.keys(check.payload).length === 0) {
    return { ok: false, message: "There is nothing to update." };
  }
  return { ok: true, payload: { action: "update", ...check.payload } };
}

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
  const check = checkProfileFields(body, false);
  if (!check.ok) return check;

  const hasCoordinates =
    body.latitude !== undefined || body.longitude !== undefined;
  const hasState = body.state !== undefined;

  const payload = {
    action: "create",
    ...(check.payload as Required<PersonalisationChanges>),
  } as const;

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

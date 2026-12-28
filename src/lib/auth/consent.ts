import type {
  AdditionalConsentItem,
  ConsentItem,
  ConsentSettings,
  ConsentsResponse,
} from "@/types/auth";

/** Ticked state of the dialog's checkboxes, keyed by `AdditionalConsentItem.key`. */
export type ConsentChecks = Readonly<Record<string, boolean>>;

const bySortOrder = (a: { sortOrder: number }, b: { sortOrder: number }) =>
  a.sortOrder - b.sortOrder;

function isConsentItem(value: unknown): value is ConsentItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<ConsentItem>;
  return typeof item.key === "string" && typeof item.title === "string";
}

function isAdditionalConsentItem(
  value: unknown
): value is AdditionalConsentItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<AdditionalConsentItem>;
  return typeof item.key === "string" && typeof item.label === "string";
}

/** Runtime guard for the consents API `data`. */
export function isConsentsResponse(data: unknown): data is ConsentsResponse {
  if (!data || typeof data !== "object") return false;
  const response = data as Partial<ConsentsResponse>;
  return (
    typeof response.isvisibleconsentpopup === "boolean" &&
    Boolean(response.consent_settings) &&
    typeof response.consent_settings === "object"
  );
}

/**
 * Drops malformed entries, fills optional fields and sorts both lists by
 * `sortOrder`, so the dialog can render the backend data as-is.
 */
export function normalizeConsentSettings(
  settings: ConsentSettings
): ConsentSettings {
  const consents = (Array.isArray(settings.consents) ? settings.consents : [])
    .filter(isConsentItem)
    .map((item) => ({
      ...item,
      subtitle: item.subtitle ?? "",
      icon: item.icon ?? "",
      dataIncludes: Array.isArray(item.dataIncludes) ? item.dataIncludes : [],
      required: item.required !== false,
      sortOrder: Number(item.sortOrder) || 0,
    }))
    .sort(bySortOrder);

  const additionalConsents = (
    Array.isArray(settings.additionalConsents)
      ? settings.additionalConsents
      : []
  )
    .filter(isAdditionalConsentItem)
    .map((item) => ({
      ...item,
      icon: item.icon ?? "",
      required: item.required !== false,
      sortOrder: Number(item.sortOrder) || 0,
    }))
    .sort(bySortOrder);

  return {
    mainTitle: settings.mainTitle || "Consent Required",
    mainSubtitle: settings.mainSubtitle ?? "",
    mainIcon: settings.mainIcon ?? "",
    consents,
    additionalConsents,
  };
}

/**
 * True when every required checkbox is ticked. The dialog's Continue button
 * and the OTP request both check this, so the OTP cannot be requested without
 * the user ticking the boxes.
 */
export function areRequiredConsentsAccepted(
  settings: ConsentSettings,
  checks: ConsentChecks
): boolean {
  return settings.additionalConsents.every(
    (item) => !item.required || checks[item.key] === true
  );
}

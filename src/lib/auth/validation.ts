import { MOBILE_LENGTH, OTP_LENGTH } from "@/types/auth";

const MOBILE_PATTERN = new RegExp(`^\\d{${MOBILE_LENGTH}}$`);
const OTP_PATTERN = new RegExp(`^\\d{${OTP_LENGTH}}$`);

/** 10-digit Indian mobile number, digits only (no +91). */
export function isValidMobile(value: unknown): value is string {
  return typeof value === "string" && MOBILE_PATTERN.test(value);
}

/** The 4-digit OTP as a number (leading zeros are lost, so check the range). */
export function isValidOtp(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < 10 ** OTP_LENGTH
  );
}

/** Joins the OTP boxes into the number the API expects, or `null` if incomplete. */
export function otpDigitsToNumber(digits: string[]): number | null {
  const joined = digits.join("");
  return OTP_PATTERN.test(joined) ? Number(joined) : null;
}

/** "9157779976" → "+91 91577 79976" */
export function formatMobileForDisplay(mobile: string): string {
  const clean = mobile.replace(/\D/g, "").slice(-MOBILE_LENGTH);
  if (clean.length < MOBILE_LENGTH) return clean;
  return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export const PROFILE_NAME_MIN_LENGTH = 2;
export const PROFILE_NAME_MAX_LENGTH = 60;

/** Trimmed name (inner spaces collapsed) if 2–60 characters, otherwise `null`. */
export function normalizeProfileName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  return name.length >= PROFILE_NAME_MIN_LENGTH &&
    name.length <= PROFILE_NAME_MAX_LENGTH
    ? name
    : null;
}

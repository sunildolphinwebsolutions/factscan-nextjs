/**
 * Birthdate helpers. The user types `DD/MM/YYYY`, which is also the format
 * the backend expects for `dob` on personalisation save.
 */

export const DOB_SEPARATOR = "/";
export const DOB_PLACEHOLDER = "DD/MM/YYYY";
const DOB_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** Formats raw typing as `DD/MM/YYYY` (digits only, separators added). */
export function maskDob(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}${DOB_SEPARATOR}${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}${DOB_SEPARATOR}${digits.slice(2, 4)}${DOB_SEPARATOR}${digits.slice(4)}`;
}

/** A real calendar date from `DD/MM/YYYY`, or `null`. */
export function parseDob(value: string): Date | null {
  const match = DOB_PATTERN.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatDob(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}${DOB_SEPARATOR}${month}${DOB_SEPARATOR}${date.getFullYear()}`;
}

/** `DD/MM/YYYY` → `YYYY-MM-DD` for `<input type="date">` (empty if invalid). */
export function dobToIso(value: string): string {
  const date = parseDob(value);
  if (!date) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** `YYYY-MM-DD` → `DD/MM/YYYY` (empty if invalid). */
export function isoToDob(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return "";
  return `${match[3]}${DOB_SEPARATOR}${match[2]}${DOB_SEPARATOR}${match[1]}`;
}

/** Full years between the birthdate and `today`. */
export function ageFromDob(birthDate: Date, today = new Date()): number {
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }
  return age;
}

/** Moves the birth year so the birthdate matches `targetAge` (keeps day/month). */
export function shiftDobToAge(value: string, targetAge: number): string {
  const parsed = parseDob(value);
  if (!parsed) return value;
  const today = new Date();
  const hadBirthdayThisYear =
    today.getMonth() > parsed.getMonth() ||
    (today.getMonth() === parsed.getMonth() &&
      today.getDate() >= parsed.getDate());
  const targetYear =
    today.getFullYear() - targetAge - (hadBirthdayThisYear ? 0 : 1);
  const month = parsed.getMonth();
  const maxDayInMonth = new Date(targetYear, month + 1, 0).getDate();
  return formatDob(
    new Date(targetYear, month, Math.min(parsed.getDate(), maxDayInMonth))
  );
}

/** `YYYY-MM-DD` of the date `years` before today (for the date picker limits). */
export function isoYearsAgo(years: number): string {
  const today = new Date();
  const date = new Date(
    today.getFullYear() - years,
    today.getMonth(),
    today.getDate()
  );
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

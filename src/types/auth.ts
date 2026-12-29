/**
 * Auth API contracts. Every backend response is wrapped in the global
 * `ApiResponse<T>` envelope (`{ status, message, data }`, see `@/types/api`);
 * the `*Response` types below describe its `data` field.
 */

/** The login and register OTP share one type on the backend. */
export const OTP_TYPE = "loginOrCreate" as const;
export type OtpType = typeof OTP_TYPE;

export const OTP_LENGTH = 4;
export const MOBILE_LENGTH = 10;

// ---------------------------------------------------------------------------
// POST /api/web/customer/consents
// ---------------------------------------------------------------------------

export interface ConsentsRequest {
  mobile: string;
}

/** One expandable consent card in the dialog. */
export interface ConsentItem {
  key: string;
  title: string;
  subtitle: string;
  /** Icon name, mapped to a lucide icon on the frontend. */
  icon: string;
  dataIncludes: string[];
  required: boolean;
  sortOrder: number;
}

/** One checkbox at the bottom of the dialog. */
export interface AdditionalConsentItem {
  /** e.g. `data_usage_consent`, `consent_18_plus`. */
  key: string;
  icon: string;
  label: string;
  required: boolean;
  sortOrder: number;
}

export interface ConsentSettings {
  mainTitle: string;
  mainSubtitle: string;
  mainIcon: string;
  consents: ConsentItem[];
  additionalConsents: AdditionalConsentItem[];
}

export interface ConsentsResponse {
  consent_settings: ConsentSettings;
  /** The customer's previous answer. Not used: checkboxes always start unticked. */
  data_usage_consent: boolean;
  /** The customer's previous answer. Not used: checkboxes always start unticked. */
  consent_18_plus: boolean;
  /** `true` → show the consent dialog before sending the OTP. */
  isvisibleconsentpopup: boolean;
}

// ---------------------------------------------------------------------------
// POST /api/web/auth/register (sends the OTP, for login and signup)
// ---------------------------------------------------------------------------

export interface RegisterRequest {
  mobile: string;
  privacy_policy: "yes";
  otp_type: OtpType;
}

export interface RegisterResponse {
  mobile: string;
  otp_type: OtpType;
}

// ---------------------------------------------------------------------------
// POST /api/web/auth/verify-otp
// ---------------------------------------------------------------------------

export interface VerifyOtpRequest {
  mobile: string;
  otp: number;
  otp_type: OtpType;
  is_notification: "1";
}

export interface Customer {
  id: number;
  device_token: string | null;
  name: string | null;
  mobile: string;
  email: string | null;
  diet: string | null;
  image: string | null;
  referral_code: string | null;
  referred_by: number | null;
  status: string;
  gender: string | null;
  age: number | null;
  dob: string | null;
  height_cm: string | null;
  weight_kg: string | null;
  activity_level_id: number | null;
  health_goal_ids: number[];
  latitude: string | null;
  longitude: string | null;
  customer_type: string | null;
  isPremium: boolean;
}

/** The backend's verify-otp `data`. Only the Next.js server ever sees `token`. */
export interface VerifyOtpResponse {
  token: string;
  isNewUser: boolean;
  onboarding_completed: boolean;
  customer: Customer;
}

// ---------------------------------------------------------------------------
// This site's own auth routes (/api/auth/*)
// ---------------------------------------------------------------------------

/** Body the browser sends to `/api/auth/verify-otp`. */
export interface VerifyOtpFormRequest {
  mobile: string;
  otp: number;
}

/**
 * The small, display-only part of the customer kept in an httpOnly cookie so
 * the header survives a reload. Never trust it for access decisions.
 */
export interface SessionCustomer {
  id: number;
  name: string | null;
  mobile: string;
  image: string | null;
  isPremium: boolean;
}

/** What `/api/auth/verify-otp` returns to the browser: the token is removed. */
export interface VerifyOtpResult {
  isNewUser: boolean;
  onboarding_completed: boolean;
  customer: SessionCustomer;
}

/** What `/api/auth/profile` returns after saving the name. */
export interface UpdateProfileResult {
  /** The updated display customer, or `null` if the cookie was missing. */
  customer: SessionCustomer | null;
}

/** `/api/auth/session` */
export interface AuthSession {
  isAuthenticated: boolean;
  customer: SessionCustomer | null;
  /**
   * `false` while a logged-in customer still has to finish onboarding (every
   * page then redirects to `/onboarding`). Always `true` when logged out.
   */
  onboardingCompleted: boolean;
}

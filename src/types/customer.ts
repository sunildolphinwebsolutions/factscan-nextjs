import type { Customer } from "./auth";

// ---------------------------------------------------------------------------
// GET /api/web/customer/profile
// ---------------------------------------------------------------------------

/**
 * The logged-in customer. Unlike the login response it has no `isPremium`,
 * `email` or `onboarding_completed`. Only `id` and `mobile` are checked at
 * runtime, so treat every other field as possibly empty.
 */
export interface CustomerProfile
  extends Pick<
    Customer,
    | "id"
    | "name"
    | "mobile"
    | "diet"
    | "image"
    | "referred_by"
    | "status"
    | "gender"
    | "age"
    | "dob"
    | "height_cm"
    | "weight_kg"
    | "activity_level_id"
    | "health_goal_ids"
    | "latitude"
    | "longitude"
    | "customer_type"
  > {
  is_notification: number;
  /** e.g. `app`. */
  registered_from: string | null;
}

export interface CustomerProfileResponse {
  customer: CustomerProfile;
}

export type { ApiResponse } from "./api";

export interface SubscriptionPlan {
  planId: number;
  planKey: string;
  title: string;
  actualTitle: string;
  strikePrice: string | null;
  price: string;
  discountLabel: string | null;
  badge: string | null;
  durationDays: number;
  displayOrder: number;
  isPopular: boolean;
  months: number;
  pricePerMonthLabel: string | null;
  savingsAmount: number | null;
}

export interface ProHeroContent {
  badge: string | null;
  title: string;
  subtitle: string;
  chips: string[];
}

export interface ChoosePlanContent {
  title: string;
  subtitle: string;
}

export interface SummaryContent {
  label: string;
  plan_prefix: string;
  price_label: string;
  discount_label: string;
  total_label: string;
  cta: string;
  trust_text: string | null;
}

export interface ProHighlightItem {
  title: string;
  description: string;
}

export interface ProHighlightsContent {
  title: string;
  items: ProHighlightItem[];
}

export type BenefitCellIconValue = "check" | "cross";

export interface BenefitCell {
  type: "icon" | "text";
  text: string | null;
  value: BenefitCellIconValue | string | null;
}

export interface BenefitHeader {
  key: string;
  label: string;
}

export interface BenefitRow {
  feature: string;
  free: BenefitCell;
  pro: BenefitCell;
}

export interface BenefitsContent {
  title: string;
  headers: BenefitHeader[];
  rows: BenefitRow[];
}

export interface ProContent {
  hero: ProHeroContent;
  choose_plan: ChoosePlanContent;
  summary: SummaryContent;
  highlights: ProHighlightsContent;
  benefits: BenefitsContent;
}

export interface CheckoutRequestPayload {
  plan_id: number;
}

/**
 * Razorpay Checkout options for a subscription, exactly as the backend returns
 * them. Pass to Razorpay unchanged; never edit `key` or `subscription_id`.
 */
export interface RazorpaySubscriptionCheckout {
  key: string;
  subscription_id: string;
  name: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
}

export interface CheckoutSession {
  /** `true` when an unpaid checkout for the same plan was returned again. */
  reused: boolean;
  expiresAt: string;
  plan: SubscriptionPlan;
  checkout: RazorpaySubscriptionCheckout;
}

/** The 3 values Razorpay's success handler returns, sent to verify-payment unchanged. */
export interface VerifyPaymentPayload {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}

export interface SubscriptionStatus {
  isPremium: boolean;
  status: string;
  platform: string;
  purchaseDate: string;
  expiryDate: string;
  autoRenewing: boolean;
  plan: {
    title: string;
    badge: string | null;
    durationDays: number;
  };
}

// GET /api/web/subscription/current-plan (see website-current-plan-api.md) and
// the `current_plan` of GET /api/web/subscription/history.
// Dates are display text from the backend, e.g. "14 Jul 2026 01:22 PM".

export interface CurrentPlan {
  /** Has Pro access, which is not always a paid plan. */
  is_premium: boolean;
  /** Can be `null` for a premium customer whose payment failed. */
  premium_source: "subscription" | "free_coupon" | "campaign" | "admin" | null;
  /**
   * "active", "cancelled", "grace_period", "halted", "on_hold", "paused",
   * "pending", "revoked", "expired" or "never_subscribed".
   */
  state: string;
  message: string | null;
  /** "web", "android" or "ios"; `null` when there is no order. */
  platform: string | null;
  /** `null` for admin accounts, even though they are premium. */
  plan: {
    title: string;
    /** "FREE" for a trial, coupon or campaign. */
    price: string | null;
    duration_days: number | null;
    badge: string | null;
    is_free: boolean;
    is_free_trial: boolean;
  } | null;
  purchase_date: string | null;
  expiry_date: string | null;
  /**
   * `expiry_date` for calculations, e.g. "2027-01-30T10:15:00+05:30". Missing
   * until the backend has deployed it.
   */
  expiry_date_iso?: string | null;
  next_billing_date: string | null;
  auto_renewing: boolean;
  /** Other platforms with an active plan, e.g. ["android"]. */
  other_active_platforms: string[];
  actions: {
    show_cancel_button: boolean;
    /** Can be `true` for a premium customer (campaign). */
    show_buy_button: boolean;
  };
}

// GET /api/web/subscription/history

export interface PaymentOrder {
  plan_title: string;
  platform: string;
  status: string;
  /** "Purchased On" or "Renewed On"; belongs to `purchase_date`. */
  status_text: string;
  purchase_date: string;
  expiry_date: string | null;
  price: string;
  is_free: boolean;
  is_free_trial: boolean;
  payment_id: string | null;
}

export interface PaymentYear {
  year: number;
  payment_count: number;
  orders: PaymentOrder[];
}

export interface SubscriptionHistory {
  current_plan: CurrentPlan | null;
  payment_history: PaymentYear[];
}

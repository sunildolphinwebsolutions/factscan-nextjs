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

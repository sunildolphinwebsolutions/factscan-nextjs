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

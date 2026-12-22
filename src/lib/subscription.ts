import type { SubscriptionPlan } from "@/types/subscription";

export function sortPlansByDisplayOrder(
  plans: SubscriptionPlan[]
): SubscriptionPlan[] {
  return [...plans].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function getDefaultPlanId(plans: SubscriptionPlan[]): number | null {
  if (plans.length === 0) return null;
  const popularPlan = plans.find((plan) => plan.isPopular);
  return (popularPlan ?? plans[0]).planId;
}

export function formatCurrencyAmount(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

export function formatDisplayPrice(value: string | number | null): string | null {
  if (value === null || value === undefined) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) ? formatCurrencyAmount(value) : null;
  }

  const trimmed = value.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/^([^\d\-+]*)\s*([\-+]?\d+(?:,\d{2,3})*(?:\.\d+)?)$/);
  if (!match) return trimmed;

  const symbol = match[1].trim() || "₹";
  const numericValue = Number(match[2].replace(/,/g, ""));
  if (!Number.isFinite(numericValue)) return trimmed;

  return `${symbol}${numericValue.toFixed(2)}`;
}

export function buildCtaText(
  template: string | null | undefined,
  plan: SubscriptionPlan
): string {
  const durationText = plan.title?.trim() || plan.actualTitle?.trim() || "";
  const rawPrice = (plan.price ?? "").trim();

  if (!template || !template.trim()) {
    return `Continue with ${durationText} — ${rawPrice}`;
  }

  const hasCurrencyBeforePricePlaceholder = /₹\s*\{price\}/.test(template);
  const priceValue = hasCurrencyBeforePricePlaceholder
    ? rawPrice.replace(/^₹\s*/, "")
    : rawPrice;

  return template
    .replaceAll("{duration}", durationText)
    .replaceAll("{price}", priceValue);
}

export function buildCheckoutPayload(planId: number): { plan_id: number } {
  return { plan_id: planId };
}

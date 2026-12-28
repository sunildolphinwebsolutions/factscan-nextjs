"use client";

import { StoreProduct } from "./types";

interface HealthScoreBreakdownProps {
  product: StoreProduct;
}

type TrafficLevel = "green" | "amber" | "red";

interface NutrientMetric {
  label: string;
  valueText: string;
  percent: number;
  level: TrafficLevel;
  hint: string;
}

const LEVEL_STYLES: Record<
  TrafficLevel,
  { dot: string; bar: string; badge: string; text: string }
> = {
  green: {
    dot: "bg-[#00843A]",
    bar: "bg-[#00843A]",
    badge: "bg-[#E8F5EC] text-[#0D5E33]",
    text: "Optimal",
  },
  amber: {
    dot: "bg-[#D97706]",
    bar: "bg-[#F59E0B]",
    badge: "bg-[#FEF3C7] text-[#92400E]",
    text: "Moderate",
  },
  red: {
    dot: "bg-[#DC2626]",
    bar: "bg-[#EF4444]",
    badge: "bg-[#FEE2E2] text-[#991B1B]",
    text: "High / Low",
  },
};

function clampPercent(value: number, max: number): number {
  return Math.max(6, Math.min(100, Math.round((value / max) * 100)));
}

export default function HealthScoreBreakdown({
  product,
}: HealthScoreBreakdownProps) {
  const { sugarG, sodiumMg, satFatG, proteinG, fibreG } =
    product.nutritionPer100g;

  const metrics: NutrientMetric[] = [
    {
      label: "Sugar",
      valueText: `${sugarG}g / 100g`,
      percent: clampPercent(sugarG, 30),
      level: sugarG <= 5 ? "green" : sugarG <= 15 ? "amber" : "red",
      hint: sugarG <= 5 ? "Low sugar (≤5g)" : sugarG <= 15 ? "Moderate (≤15g)" : "High sugar (>15g)",
    },
    {
      label: "Sodium",
      valueText: `${sodiumMg}mg / 100g`,
      percent: clampPercent(sodiumMg, 800),
      level: sodiumMg <= 140 ? "green" : sodiumMg <= 400 ? "amber" : "red",
      hint: sodiumMg <= 140 ? "Low sodium (≤140mg)" : sodiumMg <= 400 ? "Moderate (≤400mg)" : "High sodium (>400mg)",
    },
    {
      label: "Saturated Fat",
      valueText: `${satFatG}g / 100g`,
      percent: clampPercent(satFatG, 15),
      level: satFatG <= 3 ? "green" : satFatG <= 8 ? "amber" : "red",
      hint: satFatG <= 3 ? "Low sat. fat (≤3g)" : satFatG <= 8 ? "Moderate (≤8g)" : "High sat. fat (>8g)",
    },
    {
      label: "Protein",
      valueText: `${proteinG}g / 100g`,
      percent: clampPercent(proteinG, 25),
      level: proteinG >= 10 ? "green" : proteinG >= 5 ? "amber" : "red",
      hint: proteinG >= 10 ? "High protein (≥10g)" : proteinG >= 5 ? "Moderate (≥5g)" : "Low protein (<5g)",
    },
    {
      label: "Fibre",
      valueText: `${fibreG}g / 100g`,
      percent: clampPercent(fibreG, 12),
      level: fibreG >= 5 ? "green" : fibreG >= 2 ? "amber" : "red",
      hint: fibreG >= 5 ? "High fibre (≥5g)" : fibreG >= 2 ? "Moderate (≥2g)" : "Low fibre (<2g)",
    },
  ];

  return (
    <section
      className="mx-auto mt-8 max-w-[1248px] px-4 sm:px-6"
      aria-labelledby="health-score-breakdown-heading"
    >
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:rounded-[24px] sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b border-[#E5E7EB] pb-4 sm:items-center">
          <div className="min-w-0 flex-1 basis-[260px]">
            <h2
              id="health-score-breakdown-heading"
              className="text-lg font-black text-[#14261B] sm:text-xl"
            >
              Why it got Grade {product.grade}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#4A5E52] sm:text-sm">
              Per-100g traffic-light breakdown of key nutrients and ingredient
              flags
            </p>
          </div>
          <div className="inline-flex flex-none items-center gap-2 whitespace-nowrap rounded-full bg-[#E8F5EC] px-3.5 py-1.5 text-xs font-extrabold text-[#0D5E33]">
            <span>Score {product.score}/100</span>
            <span aria-hidden="true">·</span>
            <span>{product.verdict}</span>
          </div>
        </div>

        {/* Nutrient Traffic-Light Bars */}
        {/* 1 column on phones, 2 from sm, 3 + 2 from lg (6-track grid), and
            the odd card out spans the full row, so there is never a lone
            half-width card or an empty gap. */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6">
          {metrics.map((metric, index) => {
            const style = LEVEL_STYLES[metric.level];
            const isLastOdd =
              metrics.length % 2 === 1 && index === metrics.length - 1;
            const inShortLgRow =
              metrics.length % 3 === 2 && index >= metrics.length - 2;
            return (
              <div
                key={metric.label}
                className={`min-w-0 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-3.5 ${
                  isLastOdd ? "sm:col-span-2" : ""
                } ${inShortLgRow ? "lg:col-span-3" : "lg:col-span-2"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 flex-none rounded-full ${style.dot}`}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-extrabold text-[#14261B]">
                      {metric.label}
                    </span>
                  </div>
                  <span
                    className={`flex-none whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-extrabold ${style.badge}`}
                  >
                    {metric.valueText}
                  </span>
                </div>

                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                  <div
                    className={`h-full rounded-full transition-all ${style.bar}`}
                    style={{ width: `${metric.percent}%` }}
                  />
                </div>

                <p className="mt-1.5 text-[11.5px] font-semibold text-[#4A5E52]">
                  {metric.hint}
                </p>
              </div>
            );
          })}
        </div>

        {/* Additives, Warnings & Positives */}
        {(product.positives.length > 0 || product.warnings.length > 0) && (
          <div
            className={`mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[#E5E7EB] pt-4 ${
              product.positives.length > 0 && product.warnings.length > 0
                ? "md:grid-cols-2"
                : ""
            }`}
          >
            {product.positives.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-[#0D5E33]">
                  Positives
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.positives.map((item) => (
                    <span
                      key={item}
                      className="inline-flex max-w-full items-start gap-1 rounded-full bg-[#E8F5EC] px-2.5 py-1 text-xs font-bold text-[#0D5E33] leading-snug"
                    >
                      <span aria-hidden="true">✓</span>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.warnings.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-[#991B1B]">
                  Additives &amp; Warnings
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.warnings.map((item) => (
                    <span
                      key={item}
                      className="inline-flex max-w-full items-start gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-1 text-xs font-bold text-[#991B1B] leading-snug"
                    >
                      <span aria-hidden="true">!</span>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}


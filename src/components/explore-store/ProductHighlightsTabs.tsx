"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { StoreProduct } from "./types";

interface ProductHighlightsTabsProps {
  product: StoreProduct;
}

export function ProductHighlightsTabs({ product }: ProductHighlightsTabsProps) {
  const [activeTab, setActiveTab] = useState<"highlights" | "faq">(
    "highlights",
  );
  const [negPosTab, setNegPosTab] = useState<"negatives" | "positives">(
    "negatives",
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showUpfInfo, setShowUpfInfo] = useState(false);

  const np = product.nutritionPer100g;
  const isPremium = Boolean(product.isPremium);
  const apiHighlights = product.highlights;

  const nutritionRows =
    isPremium && apiHighlights?.nutrition?.items?.length
      ? apiHighlights.nutrition.items.map((item) => ({
          label: item.unit
            ? `${item.formatted_name || item.name} (${item.unit})`
            : item.formatted_name || item.name,
          value: item.weightage,
          indent: false,
        }))
      : [
          { label: "Energy (kcal)", value: np?.energyKcal ?? 436.3, indent: false },
          {
            label: "Total carbohydrates (g)",
            value: np ? Number((np.sugarG * 2.4 + 24).toFixed(1)) : 53.2,
            indent: false,
          },
          { label: "Total sugar (g)", value: np?.sugarG ?? 12.1, indent: true },
        ];

  const baseNegativeRows =
    product.warnings.length > 0
      ? product.warnings.slice(0, 3).map((w, i) => ({
          title: w,
          sub:
            i === 0
              ? "High in sat. fat"
              : i === 1
                ? "High energy"
                : "Moderate sugar",
          val:
            i === 0
              ? `${np?.satFatG ?? 9.7} g`
              : i === 1
                ? `${np?.energyKcal ?? 436} kcal`
                : `${np?.sugarG ?? 12.1} g`,
          dot: i < 2 ? "#E3262B" : "#EAB308",
          bg: i < 2 ? "#FFF1F2" : "#FEF9C3",
          iconColor: i < 2 ? "#D82024" : "#CA8A04",
        }))
      : [
          {
            title: "Saturated fat",
            sub: "High in sat. fat",
            val: `${np?.satFatG ?? 9.7} g`,
            dot: "#E3262B",
            bg: "#FFF1F2",
            iconColor: "#D82024",
          },
          {
            title: "Calories",
            sub: "High energy",
            val: `${np?.energyKcal ?? 436} kcal`,
            dot: "#E3262B",
            bg: "#FFF1F2",
            iconColor: "#D82024",
          },
          {
            title: "Sugar",
            sub: "Moderate sugar",
            val: `${np?.sugarG ?? 12.1} g`,
            dot: "#EAB308",
            bg: "#FEF9C3",
            iconColor: "#CA8A04",
          },
        ];

  const negativeRows =
    product.processingLevel &&
    !baseNegativeRows.some((r) =>
      r.title.toLowerCase().includes("processing level"),
    )
      ? [
          {
            title: "Processing Level",
            sub: product.processingLevel,
            val: "",
            dot: "#E3262B",
            bg: "#FFF1F2",
            iconColor: "#D82024",
          },
          ...baseNegativeRows,
        ]
      : baseNegativeRows;

  const positiveRows =
    product.positives.length > 0
      ? product.positives.slice(0, 3).map((p, i) => ({
          title: p,
          sub: i === 0 ? "Good protein source" : "Dietary fibre",
          val: i === 0 ? `${np?.proteinG ?? 12.0} g` : `${np?.fibreG ?? 4.5} g`,
          dot: "#00A650",
          bg: "#EAF7EF",
          iconColor: "#00843A",
        }))
      : [
          {
            title: "Protein",
            sub: "Good protein source",
            val: `${np?.proteinG ?? 12.0} g`,
            dot: "#00A650",
            bg: "#EAF7EF",
            iconColor: "#00843A",
          },
          {
            title: "Dietary fibre",
            sub: "Supports digestion",
            val: `${np?.fibreG ?? 4.5} g`,
            dot: "#00A650",
            bg: "#EAF7EF",
            iconColor: "#00843A",
          },
        ];

  const weightGrams = parseFloat(product.weight) || 50;
  const proteinPerPack = Number(
    (((np?.proteinG ?? 10) * weightGrams) / 100).toFixed(1),
  );
  const sodiumMg = np?.sodiumMg ?? 480;

  const faqs =
    product.faq?.items && product.faq.items.length > 0
      ? product.faq.items.map((item) => ({ q: item.question, a: item.answer }))
      : [
    {
      q: `Is ${product.name} healthy?`,
      a: product.isUnscored
        ? "This product has not been rated yet."
        : `It scores ${product.score}/100 (Grade ${product.grade}). ${
            product.warnings.length > 0
              ? `It is ${product.warnings
                  .slice(0, 3)
                  .map((w) => w.toLowerCase())
                  .join(", ")} per 100 g, so it is best eaten occasionally.`
              : "It has a balanced nutritional profile for regular consumption."
          }`,
    },
    {
      q: `How much protein is in one ${product.weight} pack?`,
      a: `About ${proteinPerPack} g in one ${product.weight} pack (${np?.proteinG ?? 10} g per 100 g).`,
    },
    {
      q: "How much salt does it have?",
      a: `${sodiumMg} mg of sodium per 100 g, which counts as ${
        sodiumMg > 400 ? "high" : sodiumMg > 120 ? "moderate" : "low"
      }.`,
    },
    {
      q: "Does it contain allergens?",
      a: "Yes. It contains wheat and milk, plus 3 more allergens listed in the FactsScan app.",
    },
    {
      q: "How does FactsScan score products?",
      a: "Every product is scored 0 to 100 from its label: nutrients, ingredients, additives and processing. Grades run from A (81–100) to E (0–20). Brands cannot pay to change a score.",
    },
  ];

  return (
    <section className="mx-auto max-w-[1220px] px-4 pt-8 sm:px-6">
      {/* Tabs Header */}
      <div
        className="flex items-center border-b border-[#E6EEE9]"
        role="tablist"
        aria-label="Product details tabs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "highlights"}
          onClick={() => setActiveTab("highlights")}
          className={`relative cursor-pointer px-[14px] py-[16px] text-[16px] font-extrabold transition ${
            activeTab === "highlights"
              ? "text-[#00843A]"
              : "text-[#4A5E52] hover:text-[#14261B]"
          }`}
        >
          Highlights
          {activeTab === "highlights" && (
            <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#00843A]" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "faq"}
          onClick={() => setActiveTab("faq")}
          className={`relative cursor-pointer px-[14px] py-[16px] text-[16px] font-extrabold transition ${
            activeTab === "faq"
              ? "text-[#00843A]"
              : "text-[#4A5E52] hover:text-[#14261B]"
          }`}
        >
          FAQ
          {activeTab === "faq" && (
            <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#00843A]" />
          )}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "highlights" ? (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Card 1: Nutrition */}
          <div className="hl-card group relative flex min-h-[364px] flex-col rounded-[20px] border border-[#E6EEE9] bg-white px-[16px] py-[14px]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00843A"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <path d="M3 3v18h18" />
                  <path d="M7 16h8" />
                  <path d="M7 11h12" />
                  <path d="M7 6h5" />
                </svg>
                <h3 className="text-[16px] font-black text-[#14261B]">
                  Nutrition
                </h3>
              </div>
              <span className="text-[12px] font-bold text-[#4A5E52]">
                Serving: 1 pack ({product.weight})
              </span>
            </div>

            <div className="mb-2 flex items-center justify-between rounded-[10px] bg-[#F4F7F5] px-3 py-2 text-[11px] font-black uppercase tracking-[0.05em] text-[#4A5E52]">
              <span>NUTRIENTS</span>
              <span>PER 100 G</span>
            </div>

            <div className="divide-y divide-[#EEF3F0]">
              {nutritionRows.map((row) => (
                <div
                  key={row.label}
                  className={`flex items-center justify-between py-2.5 text-[14px] ${
                    row.indent
                      ? "pl-3 text-[#4A5E52]"
                      : "font-bold text-[#14261B]"
                  }`}
                >
                  <span>{row.label}</span>
                  <span className="font-black text-[#14261B]">{row.value}</span>
                </div>
              ))}
            </div>

            {/* Blurred locked rows + floating pill (hidden for premium users) */}
            {!isPremium && (
              <div className="relative mt-1 flex-1 overflow-hidden">
                <div
                  className="pointer-events-none select-none divide-y divide-[#EEF3F0] blur-[5px] opacity-60"
                  aria-hidden="true"
                >
                  <div className="flex items-center justify-between py-2.5 pl-3 text-[14px] text-[#4A5E52]">
                    <span>Added sugar (g)</span>
                    <span className="font-black text-[#14261B]">8.4</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-[14px] font-bold text-[#14261B]">
                    <span>Total protein (g)</span>
                    <span className="font-black">12.0</span>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/90 to-transparent" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <Link
                    href="/#download"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E6EEE9] bg-white px-4 py-2 text-[12.5px] font-extrabold text-[#14261B] shadow-[0_6px_20px_rgba(20,38,27,0.12)] transition group-hover:border-[#00843A] group-hover:text-[#00843A]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#00843A"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    6 more nutrients in the app
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Ingredients */}
          <div className="hl-card group relative flex min-h-[364px] flex-col rounded-[20px] border border-[#E6EEE9] bg-white px-[16px] py-[14px]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00843A"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <path d="M10 6h11" />
                  <path d="M10 12h11" />
                  <path d="M10 18h11" />
                  <path d="M4 6h1v4" />
                  <path d="M4 10h2" />
                  <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
                </svg>
                <h3 className="text-[16px] font-black text-[#14261B]">
                  Ingredients
                </h3>
              </div>
              <span className="text-[12px] font-bold text-[#4A5E52]">
                By weight, highest first
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F7FAF8] px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-black text-[#4A5E52] shadow-2xs">
                    1
                  </span>
                  <span className="truncate text-[14px] font-bold text-[#14261B]">
                    Refined wheat flour (maida)
                  </span>
                </div>
                <span className="shrink-0 rounded-[8px] bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-extrabold text-[#B91C1C]">
                  Refined
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F7FAF8] px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-black text-[#4A5E52] shadow-2xs">
                    2
                  </span>
                  <span className="truncate text-[14px] font-bold text-[#14261B]">
                    Sugar
                  </span>
                </div>
                <span className="shrink-0 rounded-[8px] bg-[#FFEDD5] px-2 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                  Added sugar
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F7FAF8] px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-black text-[#4A5E52] shadow-2xs">
                    3
                  </span>
                  <span className="truncate text-[14px] font-bold text-[#14261B]">
                    {product.noPalmOil
                      ? "Sunflower oil"
                      : "Edible vegetable oil (palm)"}
                  </span>
                </div>
                {!product.noPalmOil && (
                  <span className="shrink-0 rounded-[8px] bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-extrabold text-[#B91C1C]">
                    Palm oil
                  </span>
                )}
              </div>
            </div>

            {/* Blurred locked ingredients + floating pill (hidden for premium users) */}
            {!isPremium ? (
              <div className="relative mt-2 flex-1 overflow-hidden">
                <div
                  className="pointer-events-none select-none space-y-2 blur-[5px] opacity-60"
                  aria-hidden="true"
                >
                  <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F7FAF8] px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-black text-[#4A5E52]">
                        4
                      </span>
                      <span className="text-[14px] font-bold text-[#14261B]">
                        Ingredient name here
                      </span>
                    </div>
                    <span className="rounded-[8px] bg-[#FFEDD5] px-2 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                      Tag
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F7FAF8] px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-black text-[#4A5E52]">
                        5
                      </span>
                      <span className="text-[14px] font-bold text-[#14261B]">
                        Another ingredient
                      </span>
                    </div>
                    <span className="rounded-[8px] bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-extrabold text-[#B91C1C]">
                      Tag
                    </span>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white/90 to-transparent" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <Link
                    href="/#download"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E6EEE9] bg-white px-4 py-2 text-[12.5px] font-extrabold text-[#14261B] shadow-[0_6px_20px_rgba(20,38,27,0.12)] transition group-hover:border-[#00843A] group-hover:text-[#00843A]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#00843A"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    5 more ingredients in the app
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            ) : apiHighlights?.ingredients?.items?.length ? (
              <div className="mt-2 space-y-2">
                {apiHighlights.ingredients.items.slice(3).map((ing, idx) => (
                  <div
                    key={`${ing}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F7FAF8] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-black text-[#4A5E52]">
                        {idx + 4}
                      </span>
                      <span className="text-[14px] font-bold text-[#14261B]">
                        {ing}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Allergens footer */}
            {(() => {
              const allergensData = product.highlights?.ingredients?.allergens;
              const allItems = allergensData?.items ?? [];
              if (allItems.length === 0) return null;

              const visibleItems = product.isPremium
                ? allItems
                : allItems.slice(0, 3);
              const remainingCount = product.isPremium
                ? 0
                : (allergensData?.remaining_count ??
                  Math.max(0, allItems.length - 3));

              return (
                <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-dashed border-[#E6EEE9] pt-2.5 text-[12.5px]">
                  <span className="font-bold text-[#4A5E52]">Allergens</span>
                  {visibleItems.map((item, idx) => {
                    const label =
                      typeof item === "string"
                        ? item
                        : ((item as { name?: string; label?: string }).name ??
                          (item as { label?: string }).label ??
                          "");
                    if (!label) return null;
                    return (
                      <span
                        key={`${label}-${idx}`}
                        className="rounded-[8px] bg-[#FEF3C7] px-2.5 py-0.5 font-extrabold text-[#92400E]"
                      >
                        {label}
                      </span>
                    );
                  })}
                  {remainingCount > 0 && (
                    <Link
                      href="/#download"
                      className="font-extrabold text-[#00843A] hover:underline"
                    >
                      +{remainingCount} in app
                    </Link>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Card 3: Negatives / Positives */}
          <div className="hl-card group relative flex min-h-[364px] flex-col overflow-hidden rounded-[20px] border border-[#E6EEE9] bg-white">
            {/* Inner 2-tab header */}
            <div className="grid grid-cols-2 border-b border-[#E6EEE9]">
              <button
                type="button"
                onClick={() => setNegPosTab("negatives")}
                className={`relative cursor-pointer px-3 py-3 text-center transition ${
                  negPosTab === "negatives"
                    ? "bg-[#FFF5F5] text-[#D82024]"
                    : "bg-white text-[#4A5E52] hover:text-[#14261B]"
                }`}
              >
                <span className="block text-[14px] font-black">Negatives</span>
                <span className="block text-[11px] font-bold opacity-80">
                  Per 100 g
                </span>
                {negPosTab === "negatives" && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#D82024]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setNegPosTab("positives")}
                className={`relative cursor-pointer px-3 py-3 text-center transition ${
                  negPosTab === "positives"
                    ? "bg-[#F1FAF4] text-[#00843A]"
                    : "bg-white text-[#4A5E52] hover:text-[#14261B]"
                }`}
              >
                <span className="block text-[14px] font-black">Positives</span>
                <span className="block text-[11px] font-bold opacity-80">
                  Per 100 g
                </span>
                {negPosTab === "positives" && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#00843A]" />
                )}
              </button>
            </div>

            <div className="flex flex-1 flex-col px-[16px] py-[14px]">
              <div className="divide-y divide-[#EEF3F0]">
                {(negPosTab === "negatives" ? negativeRows : positiveRows).map(
                  (item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]"
                          style={{
                            backgroundColor: item.bg,
                            color: item.iconColor,
                          }}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            {negPosTab === "negatives" ? (
                              <path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
                            ) : (
                              <path d="M20 6 9 17l-5-5" />
                            )}
                          </svg>
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="text-[14px] font-black text-[#14261B]">
                              {item.title}
                            </p>
                            {negPosTab === "negatives" &&
                              item.title
                                .toLowerCase()
                                .includes("processing level") && (
                                <button
                                  type="button"
                                  onClick={() => setShowUpfInfo(true)}
                                  aria-label="About Ultra-Processed Food (UPF)"
                                  className="grid h-4 w-4 cursor-pointer place-items-center rounded-full border border-[#14261B]/40 text-[10px] font-bold text-[#14261B] transition-colors hover:bg-[#14261B]/10"
                                >
                                  i
                                </button>
                              )}
                          </div>
                          <p className="text-[11.5px] font-semibold text-[#4A5E52]">
                            {item.sub}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.dot }}
                          aria-hidden="true"
                        />
                        <span className="text-[13.5px] font-black text-[#14261B]">
                          {item.val}
                        </span>
                      </div>
                    </div>
                  ),
                )}
              </div>

              {/* Blurred locked rows + floating pill (hidden for premium users) */}
              {!isPremium && (
                <div className="relative mt-1 flex-1 overflow-hidden">
                  <div
                    className="pointer-events-none select-none divide-y divide-[#EEF3F0] blur-[5px] opacity-60"
                    aria-hidden="true"
                  >
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#FFF1F2]" />
                          <div>
                            <p className="text-[14px] font-black text-[#14261B]">
                              Locked item
                            </p>
                            <p className="text-[11.5px] font-semibold text-[#4A5E52]">
                              Locked detail
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#E3262B]" />
                          <span className="text-[13.5px] font-black text-[#14261B]">
                            88 g
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/90 to-transparent" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <Link
                      href="/#download"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E6EEE9] bg-white px-4 py-2 text-[12.5px] font-extrabold text-[#14261B] shadow-[0_6px_20px_rgba(20,38,27,0.12)] transition group-hover:border-[#00843A] group-hover:text-[#00843A]"
                    >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#00843A"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    3 more {negPosTab} in the app
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <section
          id="s-fq"
          role="tabpanel"
          className="v2-sec on mt-6 rounded-[20px] border border-[#E6EEE9] bg-white p-[24px]"
        >
          <h2 className="mb-4 text-[21.6px] font-black leading-tight text-[#14261B]">
            Frequently asked questions
          </h2>
          <div className="space-y-2.5">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-[14px] border px-5 transition-colors ${
                    isOpen
                      ? "border-[#D4E8DA] bg-[#F7FBF8]"
                      : "border-[#E6EEE9] bg-white hover:border-[#D4E8DA]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-[17px] pl-0 pr-[5px] text-left text-[16px] font-extrabold text-[#14261B]"
                  >
                    <span>{item.q}</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#4A5E52"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`h-[14.14px] w-[14.14px] shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  {isOpen && (
                    <p className="-mt-[4px] mb-[18px] text-[16px] leading-relaxed text-[#4A5E52]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {showUpfInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upf-info-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
          onClick={() => setShowUpfInfo(false)}
        >
          <div
            className="relative w-full max-w-[460px] rounded-[16px] bg-white px-5 pb-6 pt-4 shadow-xl sm:rounded-[18px] sm:px-6 sm:pb-7 sm:pt-5"
            style={{ fontFamily: '"Red Hat Display", sans-serif' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUpfInfo(false)}
                aria-label="Close"
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#E52E04] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>

            <h3
              id="upf-info-title"
              className="mb-4 mt-0 flex items-center justify-center gap-2 text-center text-[17px] font-bold leading-[1.3] text-[#111111] sm:text-[18px]"
            >
              <span
                className="inline-block h-4 w-4 shrink-0 rounded-full bg-gradient-to-br from-[#FF4D4D] to-[#C81018] shadow-inner"
                aria-hidden="true"
              />
              <span>Ultra-Processed Food (UPF)</span>
            </h3>

            <hr className="mb-4 border-[#EBEBEF]" />

            <p className="mb-5 text-[14px] font-medium leading-[1.55] text-[#666669]">
              Ultra-processed foods are heavily changed and include added
              colors, flavors, or chemicals. They often taste good but usually
              offer less nutrition and can affect your health if eaten often.
            </p>

            <div className="rounded-xl bg-[#FFF0F0] p-4">
              <p className="m-0 text-[13.5px] font-semibold leading-[1.5] text-[#555558]">
                <span aria-hidden="true">⚠️ </span>
                Regular consumption of UPFs is linked to obesity, diabetes, and
                heart disease. Choose fresh or minimally processed alternatives
                when possible.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
      )}
      {showUpfInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upf-info-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
          onClick={() => setShowUpfInfo(false)}
        >
          <div
            className="relative w-full max-w-[460px] rounded-[16px] bg-white px-5 pb-6 pt-4 shadow-xl sm:rounded-[18px] sm:px-6 sm:pb-7 sm:pt-5"
            style={{ fontFamily: '"Red Hat Display", sans-serif' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUpfInfo(false)}
                aria-label="Close"
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#E52E04] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>

            <h3
              id="upf-info-title"
              className="mb-4 mt-0 flex items-center justify-center gap-2 text-center text-[17px] font-bold leading-[1.3] text-[#111111] sm:text-[18px]"
            >
              <span
                className="inline-block h-4 w-4 shrink-0 rounded-full bg-gradient-to-br from-[#FF4D4D] to-[#C81018] shadow-inner"
                aria-hidden="true"
              />
              <span>Ultra-Processed Food (UPF)</span>
            </h3>

            <hr className="mb-4 border-[#EBEBEF]" />

            <p className="mb-5 text-[14px] font-medium leading-[1.55] text-[#666669]">
              Ultra-processed foods are heavily changed and include added
              colors, flavors, or chemicals. They often taste good but usually
              offer less nutrition and can affect your health if eaten often.
            </p>

            <div className="rounded-xl bg-[#FFF0F0] p-4">
              <p className="m-0 text-[13.5px] font-semibold leading-[1.5] text-[#555558]">
                <span aria-hidden="true">⚠️ </span>
                Regular consumption of UPFs is linked to obesity, diabetes, and
                heart disease. Choose fresh or minimally processed alternatives
                when possible.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

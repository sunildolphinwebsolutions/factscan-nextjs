"use client";

import Image from "next/image";
import { useState } from "react";
import ProductPackThumbnail from "./ProductPackThumbnail";
import {
  getBestAndWorstProducts,
  getBrandLeaderboard,
  getCategoryOverviewItems,
  getGradeMeta,
  getPopularSwaps,
  getScoreBarColor,
  getShopperCheckItems,
} from "./storeService";
import { InsightTabId, StoreProduct } from "./types";

interface StoreInsightsSectionProps {
  selectedCity: string;
  onSelectProduct: (product: StoreProduct) => void;
}

const INSIGHT_TABS: { id: InsightTabId; label: string; icon: string }[] = [
  { id: "best-worst", label: "Best & worst", icon: "🏆" },
  { id: "category-health", label: "Category health", icon: "📊" },
  { id: "brand-leaderboard", label: "Brand leaderboard", icon: "🏷️" },
  { id: "popular-swaps", label: "Popular swaps", icon: "🔁" },
  { id: "what-people-check", label: "What people check", icon: "👀" },
];

export default function StoreInsightsSection({
  selectedCity,
  onSelectProduct,
}: StoreInsightsSectionProps) {
  const [activeTab, setActiveTab] = useState<InsightTabId>("best-worst");

  const { healthiest, lowScorers } = getBestAndWorstProducts();
  const categories = [...getCategoryOverviewItems()].sort(
    (a, b) => b.avgScore - a.avgScore
  );
  const brands = getBrandLeaderboard();
  const swaps = getPopularSwaps();
  const checks = getShopperCheckItems();

  return (
    <section
      aria-labelledby="store-insights-heading"
      className="w-full bg-white px-4 pb-16 pt-8 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1200px]">
        <h2
          id="store-insights-heading"
          className="text-[26px] font-extrabold tracking-tight text-[#0D5E33] sm:text-[28px]"
        >
          Store insights
        </h2>
        <p className="mt-1 text-sm text-[#4B5563]">
          What shoppers are choosing and skipping across every aisle.
        </p>

        {/* Outer Container Card */}
        <div className="mt-6 grid grid-cols-1 gap-6 rounded-3xl border border-[#DCE5DF] bg-white p-4 shadow-[0_6px_24px_rgba(13,94,51,0.05)] sm:p-6 lg:grid-cols-[240px_1fr]">
          {/* Left Tabs (horizontal scroll on mobile, vertical stack on lg) */}
          <nav
            aria-label="Store insights views"
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {INSIGHT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-[48px] shrink-0 items-center gap-2.5 rounded-xl px-[14px] text-left text-[17px] font-bold transition ${
                    isActive
                      ? "bg-[#0A5C2B] text-white shadow-xs"
                      : "text-[#14261B] hover:bg-[#F4FBF6] hover:text-[#0A5C2B]"
                  }`}
                >
                  <span aria-hidden="true">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Content Panel */}
          <div className="min-w-0">
            {/* 1. Best & worst */}
            {activeTab === "best-worst" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Healthiest Picks */}
                <div className="rounded-2xl bg-[#EEF9F1] p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#14261B]">
                    <span aria-hidden="true">🏆</span>
                    <span>Healthiest picks in {selectedCity}</span>
                  </h3>

                  <ul className="mt-3.5 space-y-2.5">
                    {healthiest.map((product, idx) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/75"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="w-4 shrink-0 text-xs font-extrabold text-[#4A5E52]">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-bold text-[#14261B]">
                                {product.name}
                              </p>
                              <p className="truncate text-[11.5px] text-[#4A5E52]">
                                {product.brand} · {product.category}
                              </p>
                            </div>
                          </div>

                          <Image
                            src={`/images/grades/grade-${product.grade.toLowerCase()}.png`}
                            alt={`Grade ${product.grade}`}
                            width={30}
                            height={32}
                            className="h-8 w-[30px] shrink-0 object-contain"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Most-scanned Low Scorers */}
                <div className="rounded-2xl bg-[#FEF3F2] p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#14261B]">
                    <span aria-hidden="true">⚠️</span>
                    <span>Most-scanned low scorers in {selectedCity}</span>
                  </h3>

                  <ul className="mt-3.5 space-y-2.5">
                    {lowScorers.map((product, idx) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/75"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="w-4 shrink-0 text-xs font-extrabold text-[#4A5E52]">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-bold text-[#14261B]">
                                {product.name}
                              </p>
                              <p className="truncate text-[11.5px] text-[#4A5E52]">
                                {product.brand} · {product.category}
                              </p>
                            </div>
                          </div>

                          <Image
                            src={`/images/grades/grade-${product.grade.toLowerCase()}.png`}
                            alt={`Grade ${product.grade}`}
                            width={30}
                            height={32}
                            className="h-8 w-[30px] shrink-0 object-contain"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* 2. Category health */}
            {activeTab === "category-health" && (
              <div>
                <p className="text-xs font-medium text-[#4B5563] sm:text-sm">
                  Average score of every product in each category, with the best
                  pick.
                </p>

                <div className="mt-4 space-y-2.5">
                  {categories.map((cat) => {
                    const barColor = getScoreBarColor(cat.avgScore);
                    return (
                      <div
                        key={cat.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl bg-[#FAFBF9] px-4 py-3 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl" aria-hidden="true">
                            {cat.icon}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#14261B]">
                              {cat.name}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                              {cat.productCount} products scored
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:w-[260px]">
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E5ECE8]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${cat.avgScore}%`,
                                backgroundColor: barColor,
                              }}
                            />
                          </div>
                          <span
                            className="w-7 text-right text-sm font-extrabold"
                            style={{ color: barColor }}
                          >
                            {cat.avgScore}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Brand leaderboard */}
            {activeTab === "brand-leaderboard" && (
              <div className="space-y-2.5">
                {brands.map((brand, idx) => {
                  const barColor =
                    brand.avgScore < 20
                      ? "#DC2626"
                      : getScoreBarColor(brand.avgScore);
                  return (
                    <div
                      key={brand.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl bg-[#FAFBF9] px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 text-xs font-extrabold text-[#4A5E52]">
                          {idx + 1}
                        </span>
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                          style={{ backgroundColor: brand.badgeBg }}
                        >
                          {brand.initials}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#14261B]">
                            {brand.name}
                          </p>
                          <p className="text-xs text-[#6B7280]">
                            {brand.productCount} products
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:w-[260px]">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E5ECE8]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${brand.avgScore}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </div>
                        <span
                          className="w-7 text-right text-sm font-extrabold"
                          style={{ color: barColor }}
                        >
                          {brand.avgScore}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 4. Popular swaps */}
            {activeTab === "popular-swaps" && (
              <div>
                <p className="text-xs font-medium text-[#4B5563] sm:text-sm">
                  Shoppers in {selectedCity} who scanned the first product often
                  chose the second from &ldquo;Better alternatives&rdquo;.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {swaps.map((swap) => {
                    const fromMeta = getGradeMeta(swap.fromProduct.grade);
                    const toMeta = getGradeMeta(swap.toProduct.grade);

                    return (
                      <div
                        key={swap.id}
                        className="rounded-2xl bg-[#FAFBF9] p-4"
                      >
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(swap.fromProduct)}
                            className="flex flex-col items-center text-center transition hover:opacity-80"
                          >
                            <ProductPackThumbnail
                              product={swap.fromProduct}
                              size="sm"
                            />
                            <p className="mt-2 line-clamp-2 min-h-[32px] text-xs font-bold text-[#14261B]">
                              {swap.fromProduct.name}
                            </p>
                            <div className="mt-1 flex items-center gap-1 text-[11px]">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: fromMeta.dotColor }}
                              />
                              <span className="font-bold text-[#14261B]">
                                {swap.fromProduct.score}/100
                              </span>
                              <span className="text-[#6B7280]">
                                {swap.fromProduct.verdict}
                              </span>
                            </div>
                          </button>

                          <span
                            className="text-base font-bold text-[#6B7280]"
                            aria-hidden="true"
                          >
                            →
                          </span>

                          <button
                            type="button"
                            onClick={() => onSelectProduct(swap.toProduct)}
                            className="flex flex-col items-center text-center transition hover:opacity-80"
                          >
                            <ProductPackThumbnail
                              product={swap.toProduct}
                              size="sm"
                            />
                            <p className="mt-2 line-clamp-2 min-h-[32px] text-xs font-bold text-[#14261B]">
                              {swap.toProduct.name}
                            </p>
                            <div className="mt-1 flex items-center gap-1 text-[11px]">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: toMeta.dotColor }}
                              />
                              <span className="font-bold text-[#14261B]">
                                {swap.toProduct.score}/100
                              </span>
                              <span className="text-[#6B7280]">
                                {swap.toProduct.verdict}
                              </span>
                            </div>
                          </button>
                        </div>

                        <p className="mt-3 text-center text-[11.5px] font-semibold text-[#4B5563]">
                          {swap.switchedPercent}% switched
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. What people check */}
            {activeTab === "what-people-check" && (
              <div>
                <p className="text-xs font-medium text-[#4B5563] sm:text-sm">
                  After scanning, the first thing shoppers in {selectedCity}{" "}
                  open.
                </p>

                <div className="mt-4 space-y-2.5">
                  {checks.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl bg-[#FAFBF9] px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="text-sm font-bold text-[#14261B]">
                          {item.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 sm:w-[280px]">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E5ECE8]">
                          <div
                            className="h-full rounded-full bg-[#EAB308]"
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                        <span className="w-9 text-right text-xs font-extrabold text-[#14261B]">
                          {item.percent}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}


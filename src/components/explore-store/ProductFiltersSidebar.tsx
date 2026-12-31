"use client";

import { useMemo, useState } from "react";
import type { ExploreStoreFilterCategoryNode } from "@/types/exploreStore";
import { getCategoryCounts, getGradeMeta } from "./storeService";
import {
  AllergenKey,
  DietFilter,
  HealthGrade,
  NutritionKey,
  ProductFilterState,
  StoreCategory,
} from "./types";

interface ProductFiltersSidebarProps {
  filters: ProductFilterState;
  filteredCount: number;
  /** Matches ignoring the score range; left out when the API does not send it. */
  unscoredCount?: number;
  onChangeCategory: (category: StoreCategory) => void;
  onToggleGrade: (grade: HealthGrade) => void;
  onChangeDiet: (diet: DietFilter) => void;
  onChangeScoreRange: (min: number, max: number) => void;
  onToggleNutrition: (key: NutritionKey) => void;
  onToggleAllergen: (key: AllergenKey) => void;
  onClearAll: () => void;
  embedded?: boolean;
  onCloseMobile?: () => void;
  apiCategories?: ExploreStoreFilterCategoryNode[];
  /** Off when the API's counts do not match the list (brand page). */
  showCategoryCounts?: boolean;
  selectedCategoryId?: number;
  onSelectCategoryId?: (categoryId: number | undefined, level?: number) => void;
}

const GRADES: HealthGrade[] = ["A", "B", "C", "D", "E"];

export const NUTRITION_OPTIONS: { key: NutritionKey; label: string }[] = [
  { key: "hp", label: "High protein" },
  { key: "hf", label: "High fibre" },
  { key: "ls", label: "Low sugar" },
  { key: "lf", label: "Low fat" },
  { key: "lna", label: "Low sodium" },
];

export const ALLERGEN_OPTIONS: { key: AllergenKey; label: string }[] = [
  { key: "milk", label: "Milk" },
  { key: "egg", label: "Egg" },
  { key: "fish", label: "Fish" },
  { key: "gluten", label: "Gluten" },
  { key: "peanut", label: "Peanut" },
  { key: "treenut", label: "Tree nuts" },
  { key: "soy", label: "Soy" },
  { key: "sesame", label: "Sesame" },
];

const SCORE_PRESETS = [
  { label: "Good 60+", min: 60, max: 100 },
  { label: "Excellent 80+", min: 80, max: 100 },
  { label: "Below 40", min: 0, max: 40 },
] as const;

const CATMAX = 5;

export default function ProductFiltersSidebar({
  filters,
  filteredCount,
  unscoredCount,
  onChangeCategory,
  onToggleGrade,
  onChangeDiet,
  onChangeScoreRange,
  onToggleNutrition,
  onToggleAllergen,
  onClearAll,
  embedded = false,
  onCloseMobile,
  apiCategories,
  showCategoryCounts = true,
  selectedCategoryId,
  onSelectCategoryId,
}: ProductFiltersSidebarProps) {
  const [showAllCats, setShowAllCats] = useState(false);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<
    Record<number, boolean>
  >({});
  const toggleCategoryExpand = (id: number) => {
    setExpandedCategoryIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const [nutritionOpen, setNutritionOpen] = useState(true);
  const [allergensOpen, setAllergensOpen] = useState(true);

  const categoryCounts = useMemo(
    () => getCategoryCounts().filter((c) => c.category !== "All"),
    []
  );

  const categoryTotal =
    apiCategories && apiCategories.length > 0 && onSelectCategoryId
      ? apiCategories.length
      : categoryCounts.length;
  const visibleCategories = showAllCats
    ? categoryCounts
    : categoryCounts.slice(0, CATMAX);

  const sMin = filters.scoreMin ?? 0;
  const sMax = filters.scoreMax ?? 100;
  const span = sMax - sMin;
  const bgWidth = span > 0 ? (100 / span) * 100 : 100;
  const bgPos = span > 0 && span < 100 ? (sMin / (100 - span)) * 100 : 0;

  return (
    <aside
      aria-label="Filters"
      className={
        embedded
          ? "space-y-0"
          : "sticky top-[88px] max-h-[calc(100vh-106px)] overflow-y-auto rounded-[22px] border border-[#E5E7EB] bg-white px-[18px] pb-[18px] pt-1.5 [scrollbar-width:thin]"
      }
    >
      {/* Top Header */}
      {!embedded && (
        <div className="flex items-center justify-between border-b border-[#E5E7EB] py-3">
          <b className="flex items-center gap-2 text-[1.02rem] font-extrabold text-[#14261B]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[18px] w-[18px]"
              aria-hidden="true"
            >
              <line x1="21" x2="14" y1="4" y2="4" />
              <line x1="10" x2="3" y1="4" y2="4" />
              <line x1="21" x2="12" y1="12" y2="12" />
              <line x1="8" x2="3" y1="12" y2="12" />
              <line x1="21" x2="16" y1="20" y2="20" />
              <line x1="12" x2="3" y1="20" y2="20" />
              <line x1="14" x2="14" y1="2" y2="6" />
              <line x1="8" x2="8" y1="10" y2="14" />
              <line x1="16" x2="16" y1="18" y2="22" />
            </svg>
            Filters
          </b>
          <button
            type="button"
            onClick={() => {
              setExpandedCategoryIds({});
              onClearAll();
            }}
            className="cursor-pointer rounded-lg px-1.5 py-1 text-[0.84rem] font-extrabold text-[#007A37] transition hover:bg-[#E8F5EC]"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Categories */}
      <div className={`border-b border-[#E5E7EB] ${embedded ? "pb-3 pt-2" : "py-3.5"}`}>
        <h4 className="mb-2.5 flex items-center justify-between text-[0.92rem] font-extrabold text-[#14261B]">
          <span>Categories</span>
          <span className="min-w-[26px] rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-center text-[0.74rem] font-extrabold text-[#007A37]">
            {categoryTotal}
          </span>
        </h4>

        <div className="grid min-w-0 gap-0.5">
          {apiCategories && apiCategories.length > 0 && onSelectCategoryId
            ? (() => {
                const renderNode = (
                  node: ExploreStoreFilterCategoryNode,
                  depth = 0
                ): React.ReactNode => {
                  const isSelected = selectedCategoryId === node.id;
                  const hasChildren = Boolean(
                    node.children && node.children.length > 0
                  );
                  const isExpanded = Boolean(expandedCategoryIds[node.id]);

                  return (
                    <div key={node.id} className="min-w-0">
                      <div
                        style={{ paddingLeft: `${depth * 12}px` }}
                        className={`flex min-h-[36px] min-w-0 items-center gap-1 rounded-xl pr-1.5 transition ${
                          isSelected
                            ? "bg-[#E8F5EC] text-[#0D5E33]"
                            : "text-[#14261B] hover:bg-[#F3F8F5]"
                        }`}
                      >
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={() => toggleCategoryExpand(node.id)}
                            aria-label={
                              isExpanded
                                ? `Collapse ${node.name}`
                                : `Expand ${node.name}`
                            }
                            aria-expanded={isExpanded}
                            className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-[#4A5E52] hover:bg-[#E2ECE6]"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className={`h-3.5 w-3.5 transition-transform ${
                                isExpanded ? "rotate-90" : ""
                              }`}
                            >
                              <path d="m9 18 6-6-6-6" />
                            </svg>
                          </button>
                        ) : (
                          <span className="w-6 shrink-0" aria-hidden="true" />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCategoryId(
                              isSelected ? undefined : node.id,
                              node.level
                            );
                            if (hasChildren) {
                              toggleCategoryExpand(node.id);
                            }
                          }}
                          className={`flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-1 text-left text-[0.85rem] ${
                            isSelected ? "font-black" : "font-bold"
                          }`}
                        >
                          <span className="truncate">{node.name}</span>
                          {showCategoryCounts ? (
                            <span className="shrink-0 rounded-full bg-[#F1F4F2] px-2 py-0.5 text-[0.7rem] font-extrabold text-[#4A5E52]">
                              {node.product_count}
                            </span>
                          ) : null}
                        </button>
                      </div>
                      {hasChildren && isExpanded ? (
                        <div className="grid min-w-0 gap-0.5">
                          {node.children?.map((child) =>
                            renderNode(child, depth + 1)
                          )}
                        </div>
                      ) : null}
                    </div>
                  );
                };
                const visibleApiCategories = showAllCats
                  ? apiCategories
                  : apiCategories.slice(0, CATMAX);
                return visibleApiCategories.map((cat) => renderNode(cat, 0));
              })()
            : visibleCategories.map((item) => {
            const isSelected = filters.category === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() =>
                  onChangeCategory(isSelected ? "All" : item.category)
                }
                className={`relative flex min-h-[42px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1 text-left text-[0.9rem] transition ${
                  isSelected
                    ? "bg-[#E8F5EC] font-black text-[#0D5E33]"
                    : "font-bold text-[#14261B] hover:bg-[#F3F8F5]"
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 -left-1.5 top-2 w-1 rounded bg-[#007A37]"
                  />
                )}
                <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-[#E8F5EC] text-[#007A37]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[15px] w-[15px]"
                    aria-hidden="true"
                  >
                    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
                    <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1 truncate" title={item.category}>
                  {item.category}
                </span>
                <small
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[0.74rem] font-extrabold ${
                    isSelected
                      ? "bg-[#007A37] text-white"
                      : "bg-[#F1F4F2] text-[#4A5E52]"
                  }`}
                >
                  {item.count}
                </small>
              </button>
            );
          })}
        </div>

        {categoryTotal > CATMAX && (
          <button
            type="button"
            onClick={() => setShowAllCats((prev) => !prev)}
            className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[0.86rem] font-extrabold text-[#007A37] transition hover:bg-[#E8F5EC]"
          >
            <span>
              {showAllCats
                ? "Show less"
                : `Show all (${categoryTotal})`}
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-[15px] w-[15px] transition-transform ${
                showAllCats ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        )}
      </div>

      {/* Health Grade */}
      <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
        <h4 className="mb-2.5 flex items-center justify-between text-[0.92rem] font-extrabold text-[#14261B]">
          <span>Health grade</span>
          <span className="text-[0.78rem] font-bold text-[#4A5E52]">
            A best · E worst
          </span>
        </h4>

        <div className="flex gap-[7px]">
          {GRADES.map((grade) => {
            const meta = getGradeMeta(grade);
            const active = filters.grades.includes(grade);
            return (
              <button
                key={grade}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleGrade(grade)}
                style={{ backgroundColor: meta.bgColor }}
                className={`h-11 flex-1 cursor-pointer rounded-xl text-base font-black text-white transition ${
                  active
                    ? "opacity-100 shadow-[0_0_0_2px_#fff,0_0_0_4px_rgba(20,38,27,0.55)]"
                    : "opacity-88 hover:-translate-y-0.5 hover:opacity-100"
                }`}
              >
                {grade}
              </button>
            );
          })}
        </div>
      </div>

      {/* Diet */}
      <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
        <h4 className="mb-2.5 text-[0.92rem] font-extrabold text-[#14261B]">
          Diet
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={filters.diet === "veg"}
            onClick={() => onChangeDiet(filters.diet === "veg" ? "" : "veg")}
            className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] text-[0.9rem] font-extrabold transition ${
              filters.diet === "veg"
                ? "border-[#00A859] bg-[#E8F5EC] text-[#007A37]"
                : "border-[#E5E7EB] bg-white text-[#14261B] hover:border-[#00A859]"
            }`}
          >
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] border-[#007A37] bg-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#007A37]" />
            </span>
            Veg
          </button>

          <button
            type="button"
            aria-pressed={filters.diet === "nonveg"}
            onClick={() =>
              onChangeDiet(filters.diet === "nonveg" ? "" : "nonveg")
            }
            className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] text-[0.9rem] font-extrabold transition ${
              filters.diet === "nonveg"
                ? "border-[#00A859] bg-[#E8F5EC] text-[#007A37]"
                : "border-[#E5E7EB] bg-white text-[#14261B] hover:border-[#00A859]"
            }`}
          >
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] border-[#DC2626] bg-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            </span>
            Non-Veg
          </button>
        </div>
      </div>

      {/* Score Dual Range */}
      <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
        <h4 className="mb-2.5 flex items-center justify-between text-[0.92rem] font-extrabold text-[#14261B]">
          <span>Score</span>
          <span className="text-[0.78rem] font-bold text-[#4A5E52]">
            {unscoredCount === undefined
              ? filteredCount
              : `${filteredCount} of ${unscoredCount}`}
          </span>
        </h4>

        <div className="mb-1.5 flex items-center gap-2">
          <div className="flex-1 rounded-[10px] border-[1.5px] border-[#E5E7EB] py-1.5 text-center text-base font-black text-[#14261B]">
            <small className="block text-[0.68rem] font-bold uppercase tracking-[0.04em] text-[#4A5E52]">
              Min
            </small>
            <span>{sMin}</span>
          </div>
          <i className="text-sm font-extrabold not-italic text-[#4A5E52]">
            to
          </i>
          <div className="flex-1 rounded-[10px] border-[1.5px] border-[#E5E7EB] py-1.5 text-center text-base font-black text-[#14261B]">
            <small className="block text-[0.68rem] font-bold uppercase tracking-[0.04em] text-[#4A5E52]">
              Max
            </small>
            <span>{sMax}</span>
          </div>
        </div>

        {/* Dual Slider Track */}
        <div className="relative h-[38px]">
          <div
            className="absolute inset-x-0 top-4 h-1.5 rounded-[3px] opacity-25"
            style={{
              background:
                "linear-gradient(90deg,#E3262B 0 20%,#F58220 20% 40%,#E6B800 40% 60%,#7CC243 60% 80%,#00A651 80% 100%)",
            }}
          />
          <div
            className="absolute top-4 h-1.5 rounded-[3px]"
            style={{
              left: `${sMin}%`,
              width: `${span}%`,
              background:
                "linear-gradient(90deg,#E3262B 0,#F58220 25%,#E6B800 50%,#7CC243 75%,#00A651 100%)",
              backgroundSize: `${bgWidth}% 100%`,
              backgroundPosition: `${bgPos}% 0`,
            }}
          />
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={sMin}
            aria-label="Minimum score"
            onChange={(e) => {
              const nextMin = Math.min(+e.target.value, sMax);
              onChangeScoreRange(nextMin, sMax);
            }}
            style={{ zIndex: sMin > 95 ? 3 : 1 }}
            className="pointer-events-none absolute left-0 top-0 m-0 h-[38px] w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#007A37] [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#007A37] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
          />
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={sMax}
            aria-label="Maximum score"
            onChange={(e) => {
              const nextMax = Math.max(+e.target.value, sMin);
              onChangeScoreRange(sMin, nextMax);
            }}
            className="pointer-events-none absolute left-0 top-0 z-[2] m-0 h-[38px] w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#007A37] [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#007A37] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
          />
        </div>

        <div className="-mt-0.5 flex justify-between text-[0.72rem] font-extrabold text-[#4A5E52]">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {SCORE_PRESETS.map((preset) => {
            const active = sMin === preset.min && sMax === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeScoreRange(preset.min, preset.max)}
                className={`h-8 cursor-pointer rounded-full border-[1.5px] px-[11px] text-[0.78rem] font-extrabold transition ${
                  active
                    ? "border-[#007A37] bg-[#E8F5EC] text-[#007A37]"
                    : "border-[#E5E7EB] bg-white text-[#14261B] hover:border-[#00A859] hover:text-[#007A37]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nutrition (Collapsible) */}
      <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
        <button
          type="button"
          aria-expanded={nutritionOpen}
          onClick={() => setNutritionOpen((o) => !o)}
          className={`flex w-full cursor-pointer items-center justify-between text-[0.92rem] font-extrabold text-[#0D5E33] ${
            nutritionOpen ? "mb-2.5" : "mb-0"
          }`}
        >
          <span>Nutrition</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-[18px] w-[18px] text-[#4A5E52] transition-transform ${
              nutritionOpen ? "" : "rotate-180"
            }`}
            aria-hidden="true"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>

        {nutritionOpen && (
          <div className="grid gap-0.5">
            {NUTRITION_OPTIONS.map((opt) => {
              const checked = (filters.nutrition ?? []).includes(opt.key);
              return (
                <label
                  key={opt.key}
                  className="flex min-h-[36px] cursor-pointer items-center gap-2.5 rounded-lg px-1 text-[0.9rem] font-bold text-[#14261B] hover:bg-[#F3F8F5]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleNutrition(opt.key)}
                    className="h-[19px] w-[19px] shrink-0 cursor-pointer accent-[#007A37]"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Allergens (Collapsible) */}
      <div className="py-3 lg:py-3.5">
        <button
          type="button"
          aria-expanded={allergensOpen}
          onClick={() => setAllergensOpen((o) => !o)}
          className={`flex w-full cursor-pointer items-center justify-between text-[0.92rem] font-extrabold text-[#0D5E33] ${
            allergensOpen ? "mb-2.5" : "mb-0"
          }`}
        >
          <span>Allergens</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-[18px] w-[18px] text-[#4A5E52] transition-transform ${
              allergensOpen ? "" : "rotate-180"
            }`}
            aria-hidden="true"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>

        {allergensOpen && (
          <div>
            <p className="-mt-1 mb-2 text-[0.8rem] font-bold text-[#4A5E52]">
              Hide products that contain:
            </p>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
              {ALLERGEN_OPTIONS.map((opt) => {
                const checked = (filters.allergens ?? []).includes(opt.key);
                return (
                  <label
                    key={opt.key}
                    className="flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg px-1 text-[0.9rem] font-bold text-[#14261B] hover:bg-[#F3F8F5]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleAllergen(opt.key)}
                      className="h-[19px] w-[19px] shrink-0 cursor-pointer accent-[#E3262B]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {embedded && onCloseMobile && (
        <button
          type="button"
          onClick={onCloseMobile}
          className="mt-1 mb-2 w-full rounded-xl bg-[#007A37] py-3 text-sm font-extrabold text-white"
        >
          Show {filteredCount} {filteredCount === 1 ? "product" : "products"}
        </button>
      )}
    </aside>
  );
}

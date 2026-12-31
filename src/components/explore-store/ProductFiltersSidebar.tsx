"use client";

import { useState } from "react";
import type {
  ExploreStoreFilterAllergyOption,
  ExploreStoreFilterCategoryNode,
  ExploreStoreFilterNutritionOption,
  ExploreStoreFilterOption,
} from "@/types/exploreStore";
import CategoryFilter from "./CategoryFilter";
import { NON_VEG_DIET } from "./exploreStoreMappers";
import { getGradeMeta } from "./storeService";
import { HealthGrade, ProductFilterState } from "./types";

interface ProductFiltersSidebarProps {
  filters: ProductFilterState;
  filteredCount: number;
  onToggleGrade: (grade: HealthGrade) => void;
  onChangeDiet: (diet: string) => void;
  onChangeScoreRange: (min: number, max: number) => void;
  onToggleNutrition: (value: string) => void;
  onToggleAllergen: (value: string) => void;
  onClearAll: () => void;
  embedded?: boolean;
  onCloseMobile?: () => void;
  /** Level 1 categories; only the selected path has `children`. */
  categories: ExploreStoreFilterCategoryNode[];
  selectedCategoryPath: ExploreStoreFilterCategoryNode[];
  isLoadingCategories: boolean;
  isLoadingChildCategories: boolean;
  /** Diet, nutrition and allergen choices from the API; a section is hidden without them. */
  apiDiets?: ExploreStoreFilterOption[];
  apiNutrition?: Pick<ExploreStoreFilterNutritionOption, "value" | "label">[];
  apiAllergies?: ExploreStoreFilterAllergyOption[];
  onSelectCategoryId: (categoryId: number | undefined, level?: number) => void;
}

const GRADES: HealthGrade[] = ["A", "B", "C", "D", "E"];

/** Listed first; the others are behind "Show all". The names are API values. */
const COMMON_ALLERGENS = new Set([
  "Milk",
  "Eggs",
  "Fish",
  "Shellfish",
  "Peanuts",
  "Tree Nuts",
  "Wheat",
  "Gluten",
  "Soy",
  "Sesame Seeds",
]);

const SCORE_PRESETS = [
  { label: "Good 60+", min: 60, max: 100 },
  { label: "Excellent 80+", min: 80, max: 100 },
  { label: "Below 40", min: 0, max: 40 },
] as const;

export default function ProductFiltersSidebar({
  filters,
  filteredCount,
  onToggleGrade,
  onChangeDiet,
  onChangeScoreRange,
  onToggleNutrition,
  onToggleAllergen,
  onClearAll,
  embedded = false,
  onCloseMobile,
  categories,
  selectedCategoryPath,
  isLoadingCategories,
  isLoadingChildCategories,
  apiDiets = [],
  apiNutrition = [],
  apiAllergies = [],
  onSelectCategoryId,
}: ProductFiltersSidebarProps) {
  const [nutritionOpen, setNutritionOpen] = useState(true);
  const [allergensOpen, setAllergensOpen] = useState(true);
  const [showAllAllergens, setShowAllAllergens] = useState(false);

  const commonAllergies = apiAllergies.filter((a) =>
    COMMON_ALLERGENS.has(a.value)
  );
  const otherAllergies = apiAllergies.filter(
    (a) => !COMMON_ALLERGENS.has(a.value)
  );
  // Selected ones stay visible when the list is collapsed.
  const visibleAllergies = [
    ...commonAllergies,
    ...otherAllergies.filter(
      (a) =>
        showAllAllergens ||
        commonAllergies.length === 0 ||
        filters.allergens.includes(a.value)
    ),
  ];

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
            onClick={onClearAll}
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
          {categories.length > 0 && (
            <span className="min-w-[26px] rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-center text-[0.74rem] font-extrabold text-[#007A37]">
              {categories.length}
            </span>
          )}
        </h4>
        <CategoryFilter
          categories={categories}
          selectedPath={selectedCategoryPath}
          isLoading={isLoadingCategories}
          isLoadingChildren={isLoadingChildCategories}
          onSelect={onSelectCategoryId}
        />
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
      {apiDiets.length > 0 && (
        <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
          <h4 className="mb-2.5 text-[0.92rem] font-extrabold text-[#14261B]">
            Diet
          </h4>
          <div className="flex flex-wrap gap-2">
            {apiDiets.map(({ value, label }) => {
              const active = filters.diet === value;
              const isNonVeg = value === NON_VEG_DIET;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeDiet(active ? "" : value)}
                  className={`flex h-11 flex-auto cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border-[1.5px] px-2.5 text-[0.86rem] font-extrabold transition ${
                    active
                      ? "border-[#00A859] bg-[#E8F5EC] text-[#007A37]"
                      : "border-[#E5E7EB] bg-white text-[#14261B] hover:border-[#00A859]"
                  }`}
                >
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${
                      isNonVeg ? "border-[#DC2626]" : "border-[#007A37]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isNonVeg ? "bg-[#DC2626]" : "bg-[#007A37]"
                      }`}
                    />
                  </span>
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Score Dual Range */}
      <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
        <h4 className="mb-2.5 flex items-center justify-between text-[0.92rem] font-extrabold text-[#14261B]">
          <span>Score</span>
          <span className="text-[0.78rem] font-bold text-[#4A5E52]">
            {filteredCount}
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
      {apiNutrition.length > 0 && (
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
              {apiNutrition.map((opt) => {
                const checked = filters.nutrition.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className="flex min-h-[36px] cursor-pointer items-center gap-2.5 rounded-lg px-1 text-[0.9rem] font-bold text-[#14261B] hover:bg-[#F3F8F5]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleNutrition(opt.value)}
                      className="h-[19px] w-[19px] shrink-0 cursor-pointer accent-[#007A37]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Allergens (Collapsible) */}
      {apiAllergies.length > 0 && (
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
                {visibleAllergies.map((opt) => {
                  const checked = filters.allergens.includes(opt.value);
                  return (
                    <label
                      key={opt.value}
                      className="flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg px-1 text-[0.9rem] font-bold text-[#14261B] hover:bg-[#F3F8F5]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleAllergen(opt.value)}
                        className="h-[19px] w-[19px] shrink-0 cursor-pointer accent-[#E3262B]"
                      />
                      <span className="min-w-0 leading-tight">{opt.label}</span>
                    </label>
                  );
                })}
              </div>
              {commonAllergies.length > 0 && otherAllergies.length > 0 && (
                <button
                  type="button"
                  aria-expanded={showAllAllergens}
                  onClick={() => setShowAllAllergens((prev) => !prev)}
                  className="mt-1.5 cursor-pointer rounded-lg px-2 py-1.5 text-[0.86rem] font-extrabold text-[#007A37] transition hover:bg-[#E8F5EC]"
                >
                  {showAllAllergens
                    ? "Show less"
                    : `Show all (${apiAllergies.length})`}
                </button>
              )}
            </div>
          )}
        </div>
      )}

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

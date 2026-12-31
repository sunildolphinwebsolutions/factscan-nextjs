"use client";

import { useState } from "react";
import type {
  ExploreStoreFilterCategoryNode,
  ExploreStoreFilters,
} from "@/types/exploreStore";
import CategoryFilter from "./CategoryFilter";
import { NON_VEG_DIET } from "./exploreStoreMappers";
import ScoreFilter from "./ScoreFilter";
import { getGradeColor } from "./storeService";
import { ProductFilterState } from "./types";

export type FilterOption = { value: string; label: string };

interface ProductFiltersSidebarProps {
  filters: ProductFilterState;
  filteredCount: number;
  onToggleGrade: (grade: string) => void;
  onChangeDiet: (diet: string) => void;
  onChangeScoreRange: (min: number | null, max: number | null) => void;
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
  /** Choices from the API; a section is hidden without them. */
  grades: FilterOption[];
  scoreRange?: ExploreStoreFilters["score_range"];
  diets?: FilterOption[];
  nutrition: FilterOption[];
  allergies?: FilterOption[];
  onSelectCategoryId: (categoryId: number | undefined, level?: number) => void;
}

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
  grades,
  scoreRange,
  diets = [],
  nutrition,
  allergies = [],
  onSelectCategoryId,
}: ProductFiltersSidebarProps) {
  const [nutritionOpen, setNutritionOpen] = useState(true);
  const [allergensOpen, setAllergensOpen] = useState(true);
  const [showAllAllergens, setShowAllAllergens] = useState(false);

  const commonAllergies = allergies.filter((a) =>
    COMMON_ALLERGENS.has(a.value)
  );
  const otherAllergies = allergies.filter(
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
      {grades.length > 0 && (
        <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
          <h4 className="mb-2.5 flex items-center justify-between text-[0.92rem] font-extrabold text-[#14261B]">
            <span>Health grade</span>
            <span className="text-[0.78rem] font-bold text-[#4A5E52]">
              A best · E worst
            </span>
          </h4>

          <div className="grid grid-cols-5 gap-[7px]">
            {grades.map(({ value: grade, label }) => {
              const active = filters.grades.includes(grade);
              return (
                <button
                  key={grade}
                  type="button"
                  aria-pressed={active}
                  aria-label={label === grade ? `Grade ${grade}` : `Grade ${grade}, ${label}`}
                  title={label}
                  onClick={() => onToggleGrade(grade)}
                  style={{ backgroundColor: getGradeColor(grade) }}
                  className={`h-11 cursor-pointer rounded-xl text-base font-black text-white transition ${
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
      )}

      {/* Diet */}
      {diets.length > 0 && (
        <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
          <h4 className="mb-2.5 text-[0.92rem] font-extrabold text-[#14261B]">
            Diet
          </h4>
          <div className="flex flex-wrap gap-2">
            {diets.map(({ value, label }) => {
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

      {scoreRange && (
        <ScoreFilter
          range={scoreRange}
          min={filters.scoreMin}
          max={filters.scoreMax}
          productCount={filteredCount}
          onChange={onChangeScoreRange}
        />
      )}

      {/* Nutrition (Collapsible) */}
      {nutrition.length > 0 && (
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
              {nutrition.map((opt) => {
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
      {allergies.length > 0 && (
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
                    : `Show all (${allergies.length})`}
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

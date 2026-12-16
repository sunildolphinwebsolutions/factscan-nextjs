"use client";

import { getCategoryCounts, getGradeMeta } from "./storeService";
import {
  HealthGrade,
  PriceFilter,
  ProductFilterState,
  StoreCategory,
} from "./types";

interface ProductFiltersSidebarProps {
  filters: ProductFilterState;
  onChangeCategory: (category: StoreCategory) => void;
  onToggleGrade: (grade: HealthGrade) => void;
  onToggleBooleanFilter: (
    key: "swadeshiOnly" | "noWarningsOnly" | "noPalmOilOnly" | "milletOnly"
  ) => void;
  onChangePrice: (price: PriceFilter) => void;
  onClearAll: () => void;
  embedded?: boolean;
}

const GRADES: HealthGrade[] = ["A", "B", "C", "D", "E"];

const SHOW_ONLY_OPTIONS: {
  key: "swadeshiOnly" | "noWarningsOnly" | "noPalmOilOnly" | "milletOnly";
  label: string;
}[] = [
  { key: "swadeshiOnly", label: "Swadeshi brands" },
  { key: "noWarningsOnly", label: "No red warnings" },
  { key: "noPalmOilOnly", label: "No palm oil" },
  { key: "milletOnly", label: "Millet-based" },
];

const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
  { value: "any", label: "Any price" },
  { value: "under-100", label: "Under ₹100" },
  { value: "under-200", label: "Under ₹200" },
];

export default function ProductFiltersSidebar({
  filters,
  onChangeCategory,
  onToggleGrade,
  onToggleBooleanFilter,
  onChangePrice,
  onClearAll,
  embedded = false,
}: ProductFiltersSidebarProps) {
  const categoryCounts = getCategoryCounts();

  return (
    <aside
      aria-label="Product filters"
      className={
        embedded
          ? "w-full"
          : "h-fit rounded-2xl border border-[#DCE5DF] bg-white p-4 shadow-[0_4px_16px_rgba(13,94,51,0.04)] lg:sticky lg:top-[184px]"
      }
    >
      {/* Header */}
      {!embedded && (
        <div className="flex items-center justify-between border-b border-[#EEF2F0] pb-3">
          <h3 className="text-[17px] font-bold text-[#14261B]">Filters</h3>
          <button
            type="button"
            onClick={onClearAll}
            className="h-[34px] rounded-full border border-[#DCE5DF] bg-white px-[12px] text-[13.44px] font-bold text-[#4A5E52] transition hover:border-[#007A37] hover:text-[#007A37]"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Category List */}
      <div>
        <h4 className="mb-[8px] mt-[16px] text-[15.2px] font-bold text-[#14261B]">
          Category
        </h4>
        <ul className="space-y-0.5">
          {categoryCounts.map(({ category, label, count }) => {
            const isActive = filters.category === category;
            return (
              <li key={category}>
                <button
                  type="button"
                  onClick={() => onChangeCategory(category)}
                  aria-pressed={isActive}
                  className={`flex h-[40px] w-full items-center justify-between rounded-xl px-[10px] text-left text-[15.04px] font-bold transition ${
                    isActive
                      ? "bg-[#E8F5EC] text-[#0D5E33]"
                      : "text-[#14261B] hover:bg-[#F4FBF6]"
                  }`}
                >
                  <span className="truncate">{label}</span>
                  <span
                    className={`ml-2 shrink-0 text-[13px] font-bold ${
                      isActive ? "text-[#0D5E33]" : "text-[#6B7280]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Grade Buttons */}
      <div className="mt-4 border-t border-[#EEF2F0]">
        <h4 className="mb-[8px] mt-[16px] text-[15.2px] font-bold text-[#14261B]">
          Grade
        </h4>
        <div className="flex items-center gap-1.5">
          {GRADES.map((grade) => {
            const isActive = filters.grades.includes(grade);
            const meta = getGradeMeta(grade);
            return (
              <button
                key={grade}
                type="button"
                onClick={() => onToggleGrade(grade)}
                aria-pressed={isActive}
                style={
                  isActive
                    ? {
                        backgroundColor: meta.bgColor,
                        borderColor: meta.bgColor,
                        color: meta.textColor,
                      }
                    : undefined
                }
                className={`flex h-[42px] flex-1 items-center justify-center rounded-xl border px-[6px] py-[1px] text-[17px] font-extrabold transition ${
                  isActive
                    ? "shadow-xs"
                    : "border-[#DCE5DF] bg-white text-[#14261B] hover:border-[#007A37] hover:text-[#007A37]"
                }`}
              >
                {grade}
              </button>
            );
          })}
        </div>
      </div>

      {/* Show only Checkboxes */}
      <div className="mt-4 border-t border-[#EEF2F0]">
        <h4 className="mb-[8px] mt-[16px] text-[15.2px] font-bold text-[#14261B]">
          Show only
        </h4>
        <div className="space-y-2.5">
          {SHOW_ONLY_OPTIONS.map((option) => {
            const checked = filters[option.key];
            return (
              <label
                key={option.key}
                className="flex cursor-pointer items-center gap-2.5 text-[14.5px] font-bold text-[#14261B] hover:text-[#0D5E33]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleBooleanFilter(option.key)}
                  className="h-4 w-4 rounded border-[#D1D5DB] accent-[#007A37]"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Radios */}
      <div className="mt-4 border-t border-[#EEF2F0]">
        <h4 className="mb-[8px] mt-[16px] text-[15.2px] font-bold text-[#14261B]">
          Price
        </h4>
        <div className="space-y-2.5">
          {PRICE_OPTIONS.map((option) => {
            const checked = filters.priceFilter === option.value;
            return (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2.5 text-[14.5px] font-bold text-[#14261B] hover:text-[#0D5E33]"
              >
                <input
                  type="radio"
                  name="store-price-filter"
                  checked={checked}
                  onChange={() => onChangePrice(option.value)}
                  className="h-4 w-4 accent-[#007A37]"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

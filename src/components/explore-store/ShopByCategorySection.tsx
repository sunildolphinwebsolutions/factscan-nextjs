"use client";

import { getScoreBarColor } from "./storeService";
import { CategoryOverviewItem } from "./types";

interface ShopByCategorySectionProps {
  categories: CategoryOverviewItem[];
  selectedCategoryId: string | null;
  onSelectCategory: (category: CategoryOverviewItem) => void;
}

export default function ShopByCategorySection({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: ShopByCategorySectionProps) {
  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="w-full bg-[#FAFBF9] px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8 md:px-8 lg:px-12 lg:pb-14"
    >
      <div className="mx-auto max-w-[1200px] 2xl:max-w-[1360px]">
        <h2
          id="shop-by-category-heading"
          className="text-[22px] font-extrabold tracking-tight text-[#0D5E33] sm:text-[26px] lg:text-[28px]"
        >
          Shop by category
        </h2>
        <p className="mt-1 text-[13px] text-[#4B5563] sm:text-sm">
          The average score tells you how healthy each aisle is.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => {
            const isSelected = selectedCategoryId === category.id;
            const barColor = getScoreBarColor(category.avgScore);

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                aria-pressed={isSelected}
                className={`group flex h-full min-w-0 flex-col justify-between rounded-2xl border-[1.5px] bg-white p-3.5 text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-gradient-to-br hover:from-white hover:to-[#EEF9F1] sm:p-5 ${
                  isSelected
                    ? "border-[#00A859] bg-gradient-to-br from-white to-[#EEF9F1] shadow-[0_14px_30px_rgba(0,122,55,0.12)]"
                    : "border-[#DCE5DF] shadow-[0_4px_16px_rgba(13,94,51,0.05)] hover:border-[#00A859] hover:shadow-[0_14px_30px_rgba(0,122,55,0.12)]"
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EC] text-xl leading-none transition-transform duration-200 ease-out group-hover:scale-110 sm:h-12 sm:w-12 sm:rounded-2xl sm:text-2xl"
                      aria-hidden="true"
                    >
                      {category.icon}
                    </span>

                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold sm:px-2.5 sm:py-1 sm:text-[11px]"
                      style={{
                        backgroundColor: `${barColor}18`,
                        color: barColor,
                      }}
                    >
                      {category.avgScore}/100
                    </span>
                  </div>

                  <h3 className="mt-3 text-[13.5px] font-bold leading-snug text-[#14261B] transition-colors group-hover:text-[#0D5E33] sm:mt-4 sm:text-[15.5px]">
                    {category.name}
                  </h3>

                  <p className="mt-0.5 text-[11.5px] font-medium text-[#6B7280] sm:text-xs">
                    {category.productCount}{" "}
                    {category.productCount === 1 ? "product" : "products"}
                  </p>
                </div>

                <div className="w-full">
                  {/* Progress Bar */}
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E8EFEA] sm:mt-4">
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: `${category.avgScore}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>

                  <p className="mt-2 text-[11.5px] font-medium text-[#6B7280] sm:mt-2.5 sm:text-xs">
                    Avg score{" "}
                    <span className="font-extrabold" style={{ color: barColor }}>
                      {category.avgScore}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

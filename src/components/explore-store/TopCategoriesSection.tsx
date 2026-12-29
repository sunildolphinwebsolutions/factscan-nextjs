"use client";

import { useMemo } from "react";
import type { ExploreStoreMostScannedCategory } from "@/types/exploreStore";
import {
  ScanBarcodeIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "./StoreIcons";
import {
  formatScanCount,
  getPreviousMonthLabel,
  getTopScannedCategories,
} from "./storeService";
import { normalizeStoreImageUrl } from "./exploreStoreMappers";
import { StoreCategory } from "./types";

interface TopCategoriesSectionProps {
  onSelectCategory: (category: StoreCategory) => void;
  mostScannedCategories?: ExploreStoreMostScannedCategory[];
  onSelectCategoryId?: (categoryId: number | undefined, level?: number) => void;
}

const CATEGORY_PARENT_LABEL: Record<Exclude<StoreCategory, "All">, string> = {
  "Breakfast & Oats": "Breakfast",
  "Biscuits & Cookies": "Snacks & Sweets",
  "Snacks & Bars": "Health & Nutrition",
  "Beverages & Juices": "Beverages",
  "Dairy & Curd": "Dairy & Bakery",
  "Noodles & Meals": "Instant Food",
  "Spreads & Butters": "Sauces & Spreads",
  "Chocolates & Sweets": "Snacks & Sweets",
  "Herbs & Spices": "Grocery & Staples",
  "Frozen & Quick Bites": "Instant Food",
};

const CATEGORY_IMAGES: Record<Exclude<StoreCategory, "All">, string> = {
  "Breakfast & Oats": "/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp",
  "Biscuits & Cookies": "/images/categories/image.png",
  "Snacks & Bars": "/images/categories/366e5b7d-2028-4935-b9f1-75bfa085c3d7.webp",
  "Beverages & Juices": "/images/categories/42360a5c-b732-4979-8a9b-4e6af192b6d9.webp",
  "Dairy & Curd": "/images/categories/474e6e58-1894-4378-86f1-168cc7266d1a.webp",
  "Noodles & Meals": "/images/categories/3b0ce887-3b38-4450-b7da-9da0ad8b799d.webp",
  "Spreads & Butters": "/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp",
  "Chocolates & Sweets": "/images/categories/image copy.png",
  "Herbs & Spices": "/images/categories/38047553-95f3-47c6-a1ff-4794e1227d3a.webp",
  "Frozen & Quick Bites": "/images/categories/366e5b7d-2028-4935-b9f1-75bfa085c3d7.webp",
};

export default function TopCategoriesSection({
  onSelectCategory,
  mostScannedCategories,
  onSelectCategoryId,
}: TopCategoriesSectionProps) {
  const monthLabel = useMemo(() => getPreviousMonthLabel(), []);
  const topCategories = useMemo(() => getTopScannedCategories(10), []);
  const hasLiveCategories = Boolean(
    mostScannedCategories && mostScannedCategories.length > 0
  );

  return (
    <section
      className="mx-auto mt-7 max-w-[1248px] px-4 sm:mt-10 sm:px-6"
      aria-labelledby="tcatTitle"
    >
      <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E6] px-2.5 py-1 text-[0.74rem] font-black tracking-[0.08em] text-[#C2410C]">
            <ScanBarcodeIcon className="h-3.5 w-3.5" />
            TOP CATEGORIES
          </span>
          <h2
            id="tcatTitle"
            className="text-[1.3rem] font-extrabold tracking-[-0.02em] text-[#14261B] sm:text-[1.6rem]"
          >
            Most scanned categories
          </h2>
          <p className="mt-1 text-sm font-semibold text-[#4A5E52] sm:text-[15px]">
            The 10 aisles with the most scans in {monthLabel}
          </p>
        </div>
      </div>

      {/* Mobile: 2 columns. From sm up, columns follow the available width:
          each card is at least 13rem wide (so the text stays readable) and
          there are at most 5 columns. A partly filled last row is fine. */}
      <div className="grid grid-cols-2 gap-[10px] sm:grid-cols-[repeat(auto-fill,minmax(max(13rem,calc((100%_-_56px)/5)),1fr))] sm:gap-[14px]">
        {hasLiveCategories
          ? mostScannedCategories!.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (onSelectCategoryId) {
                    onSelectCategoryId(item.id, item.level);
                  } else {
                    onSelectCategory(item.name as StoreCategory);
                  }
                }}
                className="group flex min-w-0 cursor-pointer flex-col rounded-[20px] border border-[#DCE5DF] bg-white p-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#00843A] hover:shadow-[0_14px_26px_rgba(16,40,26,0.08)] sm:p-3.5"
              >
                <span className="mb-2.5 flex items-center justify-between">
                  <span
                    className={`grid h-[26px] min-w-[34px] place-items-center rounded-full px-2 text-[0.8rem] font-black ${
                      item.rank <= 3
                        ? "bg-[#007A37] text-white"
                        : "bg-[#F1F4F2] text-[#4A5E52]"
                    }`}
                  >
                    #{item.rank}
                  </span>
                </span>

                <span className="relative grid h-[90px] w-full place-items-center overflow-hidden rounded-[14px] bg-[#F3F5F4] sm:h-[110px]">
                  <img
                    src={normalizeStoreImageUrl(item.image)}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-[10px] bg-white text-[#00843A] shadow-[0_4px_10px_rgba(0,0,0,0.1)]"
                  >
                    <ScanBarcodeIcon className="h-4 w-4" />
                  </span>
                </span>

                <b
                  title={item.name}
                  className="mt-3 line-clamp-2 min-h-[2lh] sm:min-h-0 text-[13.5px] font-black leading-tight text-[#14261B] [overflow-wrap:anywhere] min-[360px]:text-[14.5px] sm:text-[15px]"
                >
                  {item.name}
                </b>
                <small
                  title={`${item.product_count.toLocaleString()} ${item.product_count === 1 ? "item" : "items"}`}
                  className="mb-2.5 mt-1 block truncate text-[0.74rem] font-bold text-[#4A5E52] min-[360px]:text-[0.78rem] sm:text-[0.8rem]"
                >
                  {item.product_count.toLocaleString()}{" "}
                  {item.product_count === 1 ? "item" : "items"}
                </small>

                <span className="mt-auto flex items-baseline gap-1.5 border-t border-dashed border-[#DCE5DF] pt-2.5">
                  <strong className="font-black text-[16px] text-[#14261B]">
                    {formatScanCount(item.scan_count)}
                  </strong>
                  <span className="text-[0.76rem] font-bold text-[#4A5E52]">
                    scans
                  </span>
                </span>
              </button>
            ))
          : topCategories.map((item) => {
          const isUp = item.trendPercent >= 0;
          const imgSrc = CATEGORY_IMAGES[item.category];

          return (
            <button
              key={item.category}
              type="button"
              onClick={() => onSelectCategory(item.category)}
              className="group relative flex cursor-pointer flex-col rounded-[20px] border border-[#DCE5DF] bg-white p-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFE5D7] hover:shadow-[0_14px_28px_rgba(10,92,43,0.12)] sm:p-3 lg:p-3.5"
            >
              <span className="mb-2.5 flex items-center justify-between">
                <span
                  className={`grid h-[26px] min-w-[34px] place-items-center rounded-full px-2 text-[0.8rem] font-black ${item.rank <= 3
                    ? "bg-[#007A37] text-white"
                    : "bg-[#F1F4F2] text-[#4A5E52]"
                    }`}
                >
                  #{item.rank}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[0.76rem] font-extrabold ${isUp ? "text-[#0A8A3E]" : "text-[#D92D20]"
                    }`}
                >
                  {isUp ? (
                    <TrendingUpIcon className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDownIcon className="h-3.5 w-3.5" />
                  )}
                  {Math.abs(item.trendPercent)}%
                </span>
              </span>

              <span className="relative grid h-[90px] w-full place-items-center overflow-hidden rounded-[14px] bg-[#F3F5F4] sm:h-[110px]">
                <img
                  src={imgSrc}
                  alt={item.category}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-[10px] bg-white text-[#00843A] shadow-[0_4px_10px_rgba(0,0,0,0.1)]"
                >
                  <ScanBarcodeIcon className="h-4 w-4" />
                </span>
              </span>

              {/* Name wraps to 2 lines (height reserved on mobile to keep cards aligned)
                  instead of being cut off on narrow columns. */}
              <b
                title={item.category}
                className="mt-3 line-clamp-2 min-h-[2lh] sm:min-h-0 text-[13.5px] font-black leading-tight text-[#14261B] [overflow-wrap:anywhere] min-[360px]:text-[14.5px] sm:text-[15px]"
              >
                {item.category}
              </b>
              <small
                title={`${CATEGORY_PARENT_LABEL[item.category]} · ${item.itemCount} ${item.itemCount === 1 ? "item" : "items"}`}
                className="mb-2.5 mt-1 block truncate text-[0.74rem] font-bold text-[#4A5E52] min-[360px]:text-[0.78rem] sm:text-[0.8rem]"
              >
                {CATEGORY_PARENT_LABEL[item.category]} · {item.itemCount}{" "}
                {item.itemCount === 1 ? "item" : "items"}
              </small>

              <span className="mt-auto flex items-baseline gap-1.5 border-t border-dashed border-[#DCE5DF] pt-2.5">
                <strong className="font-black text-[16px] text-[#14261B]">
                  {formatScanCount(item.scans)}
                </strong>
                <span className="text-[0.76rem] font-bold text-[#4A5E52]">
                  scans
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}


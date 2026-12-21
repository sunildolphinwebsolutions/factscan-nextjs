"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { STORE_FILTER_OPTIONS } from "./mockData";
import ProductCard from "./ProductCard";
import StoreAppBanner from "./StoreAppBanner";
import { ChevronRightIcon } from "./StoreIcons";
import {
  filterStoreProducts,
  getAllStoreProducts,
  getCategoryCounts,
  getProductImage,
} from "./storeService";
import StoreTrustStrip from "./StoreTrustStrip";
import {
  ProductFilterState,
  StoreCategory,
  StoreFilterTag,
  StoreProduct,
  StoreSortOption,
} from "./types";

interface CategoryExploreViewProps {
  selectedCategory: Exclude<StoreCategory, "All">;
  filters: ProductFilterState;
  onSelectCategory: (category: Exclude<StoreCategory, "All">) => void;
  onBackToStore: () => void;
  onChangeQuery: (query: string) => void;
  onChangeSort: (sort: StoreSortOption) => void;
  onSelectProduct: (product: StoreProduct) => void;
}

const CATEGORY_THUMB: Record<Exclude<StoreCategory, "All">, string> = {
  "Breakfast & Oats": "/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp",
  "Biscuits & Cookies": "/images/categories/image.png",
  "Snacks & Bars": "/images/51jz+l8ve3L._SL1080_.jpg",
  "Beverages & Juices": "/images/categories/42360a5c-b732-4979-8a9b-4e6af192b6d9.webp",
  "Dairy & Curd": "/images/categories/474e6e58-1894-4378-86f1-168cc7266d1a.webp",
  "Noodles & Meals": "/images/categories/3b0ce887-3b38-4450-b7da-9da0ad8b799d.webp",
  "Spreads & Butters": "/images/61b+Op2zquL._SL1080_.jpg",
  "Chocolates & Sweets": "/images/categories/image copy.png",
  "Herbs & Spices": "/images/categories/38047553-95f3-47c6-a1ff-4794e1227d3a.webp",
  "Frozen & Quick Bites": "/images/categories/366e5b7d-2028-4935-b9f1-75bfa085c3d7.webp",
};

export default function CategoryExploreView({
  selectedCategory,
  filters,
  onSelectCategory,
  onBackToStore,
  onChangeQuery,
  onChangeSort,
  onSelectProduct,
}: CategoryExploreViewProps) {
  const [selectedSubTag, setSelectedSubTag] = useState<StoreFilterTag>("all");

  const allCategories = useMemo(
    () =>
      getCategoryCounts().filter(
        (item): item is {
          category: Exclude<StoreCategory, "All">;
          label: string;
          count: number;
        } => item.category !== "All"
      ),
    []
  );

  const categoryProducts = useMemo(
    () =>
      getAllStoreProducts().filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  // Build sub-groups (tags that exist in this category) for the left sidebar
  const subGroups = useMemo(() => {
    const tagOptions = STORE_FILTER_OPTIONS.filter((t) => t.id !== "all");
    return tagOptions
      .map((opt) => {
        const matching = categoryProducts.filter((p) => p.tags.includes(opt.id as Exclude<StoreFilterTag, "all">));
        return {
          id: opt.id,
          label: opt.label,
          count: matching.length,
          thumb: matching[0] ? getProductImage(matching[0]) : CATEGORY_THUMB[selectedCategory],
        };
      })
      .filter((g) => g.count > 0);
  }, [categoryProducts, selectedCategory]);

  const displayedProducts = useMemo(
    () =>
      filterStoreProducts({
        ...filters,
        category: selectedCategory,
        tag: selectedSubTag,
      }),
    [filters, selectedCategory, selectedSubTag]
  );

  const handleCategorySwitch = (cat: Exclude<StoreCategory, "All">) => {
    setSelectedSubTag("all");
    onChangeQuery("");
    onSelectCategory(cat);
  };

  return (
    <div className="w-full flex-1 bg-white">
      {/* Top Mint Gradient Header with Breadcrumb + Category Pill Strip */}
      <section
        className="border-b border-[#E5ECE7] pb-4 pt-5"
        style={{
          background:
            "radial-gradient(70% 120% at 92% 0%, #D9F3E3 0%, #F1FAF4 45%, #FFFFFF 85%)",
        }}
      >
        <div className="mx-auto max-w-[1248px] px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav
            className="flex flex-wrap items-center gap-1.5 pb-3.5 text-[13px] font-semibold text-[#4A5E52]"
            aria-label="Breadcrumb"
          >
            <Link
              href={ROUTES.home}
              className="transition-colors hover:text-[#0A5C2B]"
            >
              Home
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
            <button
              type="button"
              onClick={onBackToStore}
              className="cursor-pointer transition-colors hover:text-[#0A5C2B]"
            >
              Explore Store
            </button>
            <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
            <span className="font-bold text-[#14261B]" aria-current="page">
              {selectedCategory}
            </span>
          </nav>

          {/* Horizontal Category Pill Strip */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Categories"
          >
            {allCategories.map((item) => {
              const isActive = item.category === selectedCategory;
              return (
                <button
                  key={item.category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategorySwitch(item.category)}
                  className={`inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-2.5 rounded-full border pl-1 pr-3.5 text-[13.76px] font-extrabold transition ${isActive
                    ? "border-[#00843A] bg-[#00843A] text-white"
                    : "border-[#DCE5DF] bg-white text-[#14261B] hover:border-[#00A859]"
                    }`}
                >
                  <span className="grid h-[34px] w-[34px] shrink-0 place-items-center overflow-hidden rounded-full bg-[#F3F5F4]">
                    <img
                      src={CATEGORY_THUMB[item.category]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="whitespace-nowrap">{item.category}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Two-Column Category Listing */}
      <section className="mx-auto max-w-[1248px] px-4 py-4 sm:px-6 sm:py-5">
        <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-7">
          {/* Left Subcategory / Facet Sidebar (230px, flush rows with dividers) */}
          <aside className="overflow-hidden rounded-[20px] border border-[#DCE5DF] bg-white lg:sticky lg:top-[88px]">
            <button
              type="button"
              onClick={() => setSelectedSubTag("all")}
              className={`relative flex w-full cursor-pointer items-center gap-3 border-b border-[#EEF3F0] py-[10px] pl-4 pr-[14px] text-left transition last:border-b-0 ${selectedSubTag === "all"
                ? "bg-[#E8F5EC] text-[#0D5E33]"
                : "bg-white text-[#14261B] hover:bg-[#F7FBF8]"
                }`}
            >
              {selectedSubTag === "all" && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-0 top-2 w-1 rounded-r bg-[#00843A]"
                />
              )}
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F3F5F4] p-1">
                <img
                  src={CATEGORY_THUMB[selectedCategory]}
                  alt=""
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </span>
              <span className="min-w-0">
                <b className="block truncate text-[14.4px] font-extrabold leading-[1.25]">
                  All
                </b>
                <small className="mt-0.5 block text-[11.8px] font-semibold text-[#4A5E52]">
                  {categoryProducts.length}{" "}
                  {categoryProducts.length === 1 ? "product" : "products"}
                </small>
              </span>
            </button>

            {subGroups.map((sub) => {
              const isSelected = selectedSubTag === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() =>
                    setSelectedSubTag(isSelected ? "all" : sub.id)
                  }
                  className={`relative flex w-full cursor-pointer items-center gap-3 border-b border-[#EEF3F0] py-[10px] pl-4 pr-[14px] text-left transition last:border-b-0 ${isSelected
                    ? "bg-[#E8F5EC] text-[#0D5E33]"
                    : "bg-white text-[#14261B] hover:bg-[#F7FBF8]"
                    }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-0 top-2 w-1 rounded-r bg-[#00843A]"
                    />
                  )}
                  <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F3F5F4] p-1">
                    <img
                      src={sub.thumb}
                      alt=""
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </span>
                  <span className="min-w-0">
                    <b className="block truncate text-[14.4px] font-extrabold leading-[1.25]">
                      {sub.label}
                    </b>
                    <small className="mt-0.5 block text-[11.8px] font-semibold text-[#4A5E52]">
                      {sub.count} {sub.count === 1 ? "product" : "products"}
                    </small>
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right Column: Title + Search + Sort + 4-Col Product Grid */}
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-baseline gap-2.5">
                <h1
                  id="title"
                  className="text-[22px] font-black tracking-[-0.02em] text-[#14261B] sm:text-[24.8px]"
                >
                  {selectedCategory}
                </h1>
                <span className="text-[13.5px] font-bold text-[#4A5E52]">
                  {displayedProducts.length}{" "}
                  {displayedProducts.length === 1 ? "product" : "products"}
                </span>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                <div className="relative w-full min-w-0 flex-1 sm:w-[368px] sm:flex-initial">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#007A37]"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    id="q"
                    type="search"
                    value={filters.query}
                    onChange={(e) => onChangeQuery(e.target.value)}
                    aria-label={`Search in ${selectedCategory}`}
                    placeholder={`Search in ${selectedCategory}`}
                    autoComplete="off"
                    className="h-[46px] w-full rounded-xl border-[1.5px] border-[#E5E7EB] bg-white pl-[42px] pr-[40px] text-[0.95rem] font-semibold text-[#14261B] outline-none transition placeholder:text-[#6B7280] focus:border-[#00A859] focus:shadow-[0_0_0_3px_rgba(0,178,73,0.12)] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {filters.query.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onChangeQuery("")}
                      aria-label="Clear search"
                      className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[#E8F5EC] text-[#0D5E33] transition hover:bg-[#D5ECDD]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </button>
                  )}
                </div>

                <label className="relative inline-flex items-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5E52]"
                    aria-hidden="true"
                  >
                    <path d="m21 16-4 4-4-4" />
                    <path d="M17 20V4" />
                    <path d="m3 8 4-4 4 4" />
                    <path d="M7 4v16" />
                  </svg>
                  <select
                    id="sort"
                    value={filters.sortBy}
                    onChange={(e) =>
                      onChangeSort(e.target.value as StoreSortOption)
                    }
                    aria-label="Sort products"
                    className="h-[46px] w-full cursor-pointer rounded-xl border-[1.5px] border-[#E5E7EB] bg-white pl-10 pr-4 text-[16px] font-extrabold text-[#14261B] outline-none transition hover:border-[#00A859] focus:border-[#00A859] focus:shadow-[0_0_0_3px_rgba(0,178,73,0.12)] sm:w-[184px]"
                  >
                    <option value="score-desc">Grade A–E</option>
                    <option value="score-asc">Grade E–A</option>
                    <option value="most-scanned">Most scanned</option>
                    <option value="name-asc">Name A–Z</option>
                    <option value="name-desc">Name Z–A</option>
                  </select>
                </label>
              </div>
            </div>

            {displayedProducts.length === 0 ? (
              <div className="rounded-[22px] border-2 border-dashed border-[#E5E7EB] px-5 py-8 text-center text-[#4A5E52] sm:py-12">
                <b className="mb-1 block text-lg font-extrabold text-[#14261B]">
                  No products match
                </b>
                <p className="text-sm font-semibold">
                  Try clearing your search or selecting All.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubTag("all");
                    onChangeQuery("");
                  }}
                  className="mt-4 cursor-pointer rounded-full bg-[#00843A] px-5 py-2 text-xs font-extrabold text-white"
                >
                  Reset category filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={onSelectProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <StoreTrustStrip />
      <StoreAppBanner />
    </div>
  );
}


"use client";

import { useEffect, useState } from "react";
import { STORE_FILTER_OPTIONS } from "./mockData";
import ProductCard from "./ProductCard";
import ProductFiltersSidebar from "./ProductFiltersSidebar";
import {
  HealthGrade,
  PriceFilter,
  ProductFilterState,
  StoreCategory,
  StoreProduct,
  StoreSortOption,
} from "./types";

interface ProductCatalogSectionProps {
  products: StoreProduct[];
  filters: ProductFilterState;
  onChangeCategory: (category: StoreCategory) => void;
  onToggleGrade: (grade: HealthGrade) => void;
  onToggleBooleanFilter: (
    key: "swadeshiOnly" | "noWarningsOnly" | "noPalmOilOnly" | "milletOnly"
  ) => void;
  onChangePrice: (price: PriceFilter) => void;
  onChangeSort: (sort: StoreSortOption) => void;
  onClearSearch: () => void;
  onClearTag: () => void;
  onClearAll: () => void;
  onSelectProduct: (product: StoreProduct) => void;
}

export default function ProductCatalogSection({
  products,
  filters,
  onChangeCategory,
  onToggleGrade,
  onToggleBooleanFilter,
  onChangePrice,
  onChangeSort,
  onClearSearch,
  onClearTag,
  onClearAll,
  onSelectProduct,
}: ProductCatalogSectionProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileFiltersOpen]);

  const activeChips: { id: string; label: string; onRemove: () => void }[] = [];

  if (filters.query.trim().length > 0) {
    activeChips.push({
      id: "query",
      label: `"${filters.query.trim()}"`,
      onRemove: onClearSearch,
    });
  }
  if (filters.tag !== "all") {
    const tagLabel =
      STORE_FILTER_OPTIONS.find((t) => t.id === filters.tag)?.label ??
      filters.tag;
    activeChips.push({
      id: `tag-${filters.tag}`,
      label: tagLabel,
      onRemove: onClearTag,
    });
  }
  if (filters.category !== "All") {
    activeChips.push({
      id: `cat-${filters.category}`,
      label: filters.category,
      onRemove: () => onChangeCategory("All"),
    });
  }
  for (const grade of filters.grades) {
    activeChips.push({
      id: `grade-${grade}`,
      label: `Grade ${grade}`,
      onRemove: () => onToggleGrade(grade),
    });
  }
  if (filters.swadeshiOnly) {
    activeChips.push({
      id: "swadeshi",
      label: "Swadeshi brands",
      onRemove: () => onToggleBooleanFilter("swadeshiOnly"),
    });
  }
  if (filters.noWarningsOnly) {
    activeChips.push({
      id: "no-warnings",
      label: "No red warnings",
      onRemove: () => onToggleBooleanFilter("noWarningsOnly"),
    });
  }
  if (filters.noPalmOilOnly) {
    activeChips.push({
      id: "no-palm-oil",
      label: "No palm oil",
      onRemove: () => onToggleBooleanFilter("noPalmOilOnly"),
    });
  }
  if (filters.milletOnly) {
    activeChips.push({
      id: "millet",
      label: "Millet-based",
      onRemove: () => onToggleBooleanFilter("milletOnly"),
    });
  }
  if (filters.priceFilter !== "any") {
    activeChips.push({
      id: "price",
      label: filters.priceFilter === "under-100" ? "Under ₹100" : "Under ₹200",
      onRemove: () => onChangePrice("any"),
    });
  }

  return (
    <section
      aria-labelledby="all-products-heading"
      className="w-full bg-white px-4 pb-14 pt-8 sm:px-6 sm:pb-16 sm:pt-10 md:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1200px] 2xl:max-w-[1360px]">
        {/* Header Row: Title + Count + Mobile Filter Button + Sort Pill */}
        <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-center sm:gap-4">
          <div>
            <h2
              id="all-products-heading"
              className="text-[22px] font-extrabold tracking-tight text-[#0D5E33] sm:text-[26px] lg:text-[28px]"
            >
              All products
            </h2>
            <p className="mt-0.5 text-[13px] text-[#6B7280] sm:text-sm">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
          </div>

          <div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
            {/* Mobile & Tablet (<1024px) Filter Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              aria-label="Open product filters"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#D5E2DA] bg-white px-4 py-2 text-sm font-bold text-[#14261B] transition hover:border-[#007A37] hover:text-[#007A37] lg:hidden"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4 text-[#007A37]"
                aria-hidden="true"
              >
                <path
                  d="M3 5h14M5.5 10h9M8 15h4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Filters</span>
              {activeChips.length > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#007A37] px-1.5 text-[11px] font-extrabold text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <label className="min-w-0 flex-1 sm:flex-initial">
              <span className="sr-only">Sort products</span>
              <select
                value={filters.sortBy}
                onChange={(e) => onChangeSort(e.target.value as StoreSortOption)}
                className="w-full cursor-pointer rounded-full border-2 border-[#D5E2DA] bg-white px-4 py-2 text-sm font-semibold text-[#14261B] outline-none transition hover:border-[#00A859] focus:border-[#00A859] sm:w-auto"
              >
                <option value="score-desc">Best score first</option>
                <option value="score-asc">Lowest score first</option>
                <option value="most-scanned">Most scanned</option>
                <option value="price-asc">Price: low to high</option>
              </select>
            </label>
          </div>
        </div>

        {/* Active Filter Chips Row */}
        {activeChips.length > 0 && (
          <div
            className="mt-4 flex flex-wrap items-center gap-2"
            aria-label="Active filters"
          >
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove ${chip.label} filter`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EC] px-3.5 py-1.5 text-xs font-bold text-[#0D5E33] transition hover:bg-[#D5ECDD]"
              >
                <span>{chip.label}</span>
                <span aria-hidden="true" className="text-sm leading-none">
                  ×
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={onClearAll}
              className="ml-1 text-xs font-semibold text-[#374151] underline underline-offset-2 transition hover:text-[#007A37]"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Two-Column Layout: Left Filters Sidebar (lg+) + Right Product Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr]">
          <div className="hidden lg:block">
            <ProductFiltersSidebar
              filters={filters}
              onChangeCategory={onChangeCategory}
              onToggleGrade={onToggleGrade}
              onToggleBooleanFilter={onToggleBooleanFilter}
              onChangePrice={onChangePrice}
              onClearAll={onClearAll}
            />
          </div>

          <div className="min-w-0">
            {products.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#FAFBF9] p-8 text-center sm:p-12">
                <p className="text-base font-bold text-[#14261B]">
                  No matching products found
                </p>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Try adjusting your category, grade, or price filters.
                </p>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="mt-4 rounded-full bg-[#007A37] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#00662E]"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {products.map((product) => (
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
      </div>

      {/* Mobile & Tablet (<1024px) Slide-Over Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-[380px] flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#E5ECE7] px-5 py-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-[#14261B]">
                  Filters
                </h3>
                {activeChips.length > 0 && (
                  <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-bold text-[#007A37]">
                    {activeChips.length} active
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {activeChips.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="rounded-full border border-[#DCE5DF] px-3 py-1 text-xs font-bold text-[#4A5E52] transition hover:border-[#007A37] hover:text-[#007A37]"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-full p-1.5 text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Scrollable Filter Controls */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ProductFiltersSidebar
                filters={filters}
                onChangeCategory={onChangeCategory}
                onToggleGrade={onToggleGrade}
                onToggleBooleanFilter={onToggleBooleanFilter}
                onChangePrice={onChangePrice}
                onClearAll={onClearAll}
                embedded
              />
            </div>

            {/* Sticky Bottom Apply Button */}
            <div className="border-t border-[#E5ECE7] bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-full bg-[#007A37] py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,122,55,0.22)] transition hover:bg-[#00662E]"
              >
                Apply filters ({products.length}{" "}
                {products.length === 1 ? "product" : "products"})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

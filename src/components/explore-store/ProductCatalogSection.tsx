"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  ExploreStoreFilterCategoryNode,
  ExploreStoreFilters,
  ExploreStorePagination,
} from "@/types/exploreStore";
import { findCategoryPath, withCategoryPath } from "./categoryTree";
import { STORE_FILTER_OPTIONS } from "./mockData";
import ProductCard from "./ProductCard";
import ProductFiltersSidebar, {
  type FilterOption,
} from "./ProductFiltersSidebar";
import { InfoIcon } from "./StoreIcons";
import {
  ProductFilterState,
  StoreCategory,
  StoreProduct,
} from "./types";

interface ProductCatalogSectionProps {
  products: StoreProduct[];
  filters: ProductFilterState;
  onChangeQuery: (query: string) => void;
  onChangeCategory: (category: StoreCategory) => void;
  onToggleGrade: (grade: string) => void;
  onChangeDiet: (diet: string) => void;
  onChangeScoreRange: (min: number | null, max: number | null) => void;
  onToggleNutrition: (value: string) => void;
  onToggleAllergen: (value: string) => void;
  onChangeSort: (sort: string) => void;
  onClearSearch: () => void;
  onClearTag: () => void;
  onClearAll: () => void;
  /** Filter choices from the API; missing until the first response. */
  apiFilters?: ExploreStoreFilters;
  selectedCategoryId?: number;
  onSelectCategoryId: (categoryId: number | undefined, level?: number) => void;
  pagination?: ExploreStorePagination;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  /** Makes the page numbers real links (used instead of `onPageChange`). */
  getPageHref?: (page: number) => string;
  /** Enables infinite scroll instead of pagination buttons. */
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  /** The shown products are old; new ones are on their way. */
  isUpdating?: boolean;
  /** Set when loading failed: shows an error with this retry action. */
  onRetry?: () => void;
}

const PAGE_SIZE = 12;
const NO_CATEGORIES: ExploreStoreFilterCategoryNode[] = [];

/** "high_protein" → "High protein", for options the API did not send. */
function toOptionLabel(value: string): string {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The API's options, plus the selected ones it left out. */
function withSelectedOptions(
  options: FilterOption[] = [],
  selected: string[]
): FilterOption[] {
  return [
    ...options,
    ...selected
      .filter((value) => !options.some((option) => option.value === value))
      .map((value) => ({ value, label: toOptionLabel(value) })),
  ];
}

function getScoreLabel(min: number | null, max: number | null): string {
  if (max === null) return `Score ${min}+`;
  if (min === null) return `Score up to ${max}`;
  return `Score ${min}–${max}`;
}

const PAGE_STEP_CLASS =
  "grid h-9 cursor-pointer place-items-center rounded-xl border border-[#DCE5DF] bg-white px-2.5 text-[13px] font-extrabold text-[#14261B] transition hover:bg-[#E8F5EC] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white sm:h-10 sm:px-[12px] sm:text-[14.72px]";

interface PageControlProps {
  page: number;
  className: string;
  children: ReactNode;
  onSelect: (page: number) => void;
  getHref?: (page: number) => string;
  isCurrent?: boolean;
  disabled?: boolean;
}

/** One pagination item: a link when pages have their own URL, else a button. */
function PageControl({
  page,
  className,
  children,
  onSelect,
  getHref,
  isCurrent = false,
  disabled = false,
}: PageControlProps) {
  const ariaCurrent = isCurrent ? "page" : undefined;

  if (getHref && !disabled) {
    return (
      <Link href={getHref(page)} aria-current={ariaCurrent} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(page)}
      disabled={disabled}
      aria-current={ariaCurrent}
      className={className}
    >
      {children}
    </button>
  );
}

function getPaginationItems(
  current: number,
  total: number
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const items: Array<number | "ellipsis"> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) {
    items.push("ellipsis");
  }

  for (let i = left; i <= right; i++) {
    items.push(i);
  }

  if (right < total - 1) {
    items.push("ellipsis");
  }

  items.push(total);
  return items;
}

export default function ProductCatalogSection({
  products,
  filters,
  onChangeQuery,
  onChangeCategory,
  onToggleGrade,
  onChangeDiet,
  onChangeScoreRange,
  onToggleNutrition,
  onToggleAllergen,
  onChangeSort,
  onClearSearch,
  onClearTag,
  onClearAll,
  apiFilters,
  selectedCategoryId,
  onSelectCategoryId,
  pagination,
  currentPage,
  onPageChange,
  getPageHref,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
  isUpdating = false,
  onRetry,
}: ProductCatalogSectionProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { scoreMin, scoreMax } = filters;
  const diet = filters.diet ?? "";
  const nutrition = filters.nutrition ?? [];
  const allergens = filters.allergens ?? [];

  const filterKey = `${filters.query}|${filters.tag}|${filters.category}|${filters.grades.join(",")}|${diet}|${scoreMin}|${scoreMax}|${nutrition.join(",")}|${allergens.join(",")}|${filters.sortBy}|${products.length}`;
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });

  const isInfiniteScroll = Boolean(onLoadMore);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onLoadMore || !hasMore || isLoadingMore || isUpdating) return;
    const node = loadMoreRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [onLoadMore, hasMore, isLoadingMore, isUpdating]);

  const isServerPaginated = Boolean(pagination && (onPageChange || onLoadMore));
  const totalPages = isServerPaginated
    ? Math.max(1, pagination!.last_page)
    : Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const rawPage = isServerPaginated
    ? (currentPage ?? pagination!.current_page ?? 1)
    : pageState.key === filterKey
      ? pageState.page
      : 1;
  const safePage = Math.min(rawPage, totalPages);
  const totalProductCount = isServerPaginated
    ? pagination!.total
    : products.length;

  const setPage = (page: number) => {
    if (isServerPaginated && onPageChange) onPageChange(page);
    else setPageState({ key: filterKey, page });
  };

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

  const pagedProducts = useMemo(() => {
    if (isServerPaginated) return products;
    const start = (safePage - 1) * PAGE_SIZE;
    return products.slice(start, start + PAGE_SIZE);
  }, [isServerPaginated, products, safePage]);

  const apiCategories = apiFilters?.categories ?? NO_CATEGORIES;

  // The last known path of the selected category: the API leaves the category
  // out when nothing in it matches the other filters.
  const [knownPath, setKnownPath] = useState(NO_CATEGORIES);
  const foundPath = findCategoryPath(apiCategories, selectedCategoryId);
  const categoryPath =
    foundPath.length > 0
      ? foundPath
      : // Ends at the selection, which may be higher up after going back.
        knownPath.slice(
          0,
          knownPath.findIndex((node) => node.id === selectedCategoryId) + 1
        );
  if (foundPath.length > 0 && foundPath.at(-1) !== knownPath.at(-1)) {
    setKnownPath(foundPath);
  }
  const categories = withCategoryPath(apiCategories, categoryPath);

  // The selection whose children have arrived.
  const [loadedCategoryId, setLoadedCategoryId] = useState(selectedCategoryId);
  if (!isUpdating && !onRetry && loadedCategoryId !== selectedCategoryId) {
    setLoadedCategoryId(selectedCategoryId);
  }

  // Selected options stay listed when the API leaves them out (no matches).
  const nutritionOptions = withSelectedOptions(
    apiFilters?.nutrition,
    nutrition
  );
  const gradeOptions = withSelectedOptions(
    apiFilters?.grades,
    filters.grades
  ).sort((a, b) => a.value.localeCompare(b.value));
  const sortOptions = apiFilters
    ? withSelectedOptions(apiFilters.sorting, [filters.sortBy])
    : [{ value: filters.sortBy, label: "Sort" }];

  const activeChips: { id: string; label: string; onRemove: () => void }[] = [];

  if (selectedCategoryId !== undefined) {
    activeChips.push({
      id: `cat-id-${selectedCategoryId}`,
      label: categoryPath.at(-1)?.name ?? "Category",
      onRemove: () => onSelectCategoryId(undefined),
    });
  }

  if (filters.category !== "All") {
    activeChips.push({
      id: `cat-${filters.category}`,
      label: filters.category,
      onRemove: () => onChangeCategory("All"),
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
  for (const grade of filters.grades) {
    activeChips.push({
      id: `grade-${grade}`,
      label: `Grade ${grade}`,
      onRemove: () => onToggleGrade(grade),
    });
  }
  if (diet) {
    activeChips.push({
      id: "diet",
      label: apiFilters?.diets.find((d) => d.value === diet)?.label ?? diet,
      onRemove: () => onChangeDiet(""),
    });
  }
  if (scoreMin !== null || scoreMax !== null) {
    activeChips.push({
      id: "score",
      label: getScoreLabel(scoreMin, scoreMax),
      onRemove: () => onChangeScoreRange(null, null),
    });
  }
  for (const nk of nutrition) {
    const label = nutritionOptions.find((n) => n.value === nk)?.label ?? nk;
    activeChips.push({
      id: `nut-${nk}`,
      label,
      onRemove: () => onToggleNutrition(nk),
    });
  }
  for (const ak of allergens) {
    const label = apiFilters?.allergies.find((a) => a.value === ak)?.label ?? ak;
    activeChips.push({
      id: `alg-${ak}`,
      label: `No ${label.toLowerCase()}`,
      onRemove: () => onToggleAllergen(ak),
    });
  }
  if (filters.query.trim().length > 0) {
    activeChips.push({
      id: "query",
      label: `"${filters.query.trim()}"`,
      onRemove: onClearSearch,
    });
  }

  return (
    <section
      className="w-full bg-white py-3 sm:py-5"
      aria-label="Product catalog"
    >
      <div className="mx-auto max-w-[1248px] px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[272px_minmax(0,1fr)]">
          {/* Left Sticky Sidebar (Desktop lg+) */}
          <div className="hidden lg:sticky lg:top-[88px] lg:block">
            <ProductFiltersSidebar
              filters={filters}
              categories={categories}
              selectedCategoryPath={categoryPath}
              isLoadingCategories={isUpdating}
              isLoadingChildCategories={
                isUpdating && loadedCategoryId !== selectedCategoryId
              }
              grades={gradeOptions}
              scoreRange={apiFilters?.score_range}
              diets={apiFilters?.diets}
              nutrition={nutritionOptions}
              allergies={apiFilters?.allergies}
              onSelectCategoryId={onSelectCategoryId}
              filteredCount={totalProductCount}
              onToggleGrade={onToggleGrade}
              onChangeDiet={onChangeDiet}
              onChangeScoreRange={onChangeScoreRange}
              onToggleNutrition={onToggleNutrition}
              onToggleAllergen={onToggleAllergen}
              onClearAll={onClearAll}
            />
          </div>

          {/* Right Results Column */}
          <div className="min-w-0">
            {/* Toolbar: Count + Search + Mobile Filter Trigger + Sort */}
            <div className="mb-2.5 flex flex-col items-start gap-2 sm:mb-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5">
              <span
                className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-[#E8F5EC] px-2.5 text-[0.78rem] font-extrabold text-[#0D5E33]"
                role="status"
              >
                {totalProductCount}{" "}
                {totalProductCount === 1 ? "product" : "products"}
              </span>

              <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-1 sm:flex-nowrap">
                {/* Search Box */}
                <label className="order-[-1] flex h-[46px] min-w-0 flex-[1_1_100%] items-center gap-3 rounded-xl border-[1.5px] border-[#E5E7EB] bg-white pl-3.5 pr-1.5 transition focus-within:border-[#00A859] focus-within:shadow-[0_0_0_3px_rgba(0,178,73,0.12)] sm:order-none sm:flex-1">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[18px] w-[18px] shrink-0 text-[#007A37]"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="search"
                    value={filters.query}
                    onChange={(e) => onChangeQuery(e.target.value)}
                    aria-label="Search products"
                    placeholder={apiFilters?.search.placeholder ?? "Search products"}
                    autoComplete="off"
                    className="w-full min-w-0 flex-1 border-0 bg-transparent text-[0.95rem] font-semibold text-[#14261B] outline-none placeholder:text-[#6B7280] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {filters.query.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearSearch}
                      aria-label="Clear search"
                      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[#E8F5EC] text-[#0D5E33] transition hover:bg-[#D5ECDD]"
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
                </label>

                {/* Mobile Filter Trigger (<lg) */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  aria-controls="mobile-filters"
                  aria-expanded={mobileFiltersOpen}
                  className="inline-flex h-[46px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border-[1.5px] border-[#E5E7EB] bg-white px-3.5 text-sm font-extrabold text-[#14261B] transition hover:border-[#007A37] lg:hidden"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-[#007A37]"
                    aria-hidden="true"
                  >
                    <line x1="21" x2="14" y1="4" y2="4" />
                    <line x1="10" x2="3" y1="4" y2="4" />
                    <line x1="21" x2="12" y1="12" y2="12" />
                    <line x1="8" x2="3" y1="12" y2="12" />
                    <line x1="21" x2="16" y1="20" y2="20" />
                    <line x1="12" x2="3" y1="20" y2="20" />
                  </svg>
                  <span>Filters</span>
                </button>

                {/* Sort Select */}
                <label className="relative inline-flex min-w-0 flex-1 items-center sm:flex-initial">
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
                    value={filters.sortBy}
                    onChange={(e) => onChangeSort(e.target.value)}
                    aria-label="Sort products"
                    className="h-[46px] w-full cursor-pointer rounded-xl border-[1.5px] border-[#E5E7EB] bg-white pl-10 pr-4 text-[0.92rem] font-extrabold text-[#14261B] outline-none transition hover:border-[#00A859] focus:border-[#00A859] sm:w-auto"
                  >
                    {sortOptions.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Active Chips Row */}
            {activeChips.length > 0 && (
              <div
                className="mb-3.5 flex flex-wrap items-center gap-1.5"
                aria-label="Active filters"
              >
                {activeChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E8F5EC] pl-3 pr-2.5 text-[0.84rem] font-extrabold text-[#0D5E33] transition hover:bg-[#D5ECDD]"
                  >
                    <span>{chip.label}</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onClearAll}
                  className="ml-1 cursor-pointer text-[0.84rem] font-extrabold text-[#4A5E52] underline hover:text-[#007A37]"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Product Grid (4 columns on xl+) */}
            {onRetry ? (
              <div
                role="alert"
                className="rounded-[22px] border-2 border-dashed border-[#E5E7EB] px-5 py-8 text-center text-[#4A5E52] sm:py-12"
              >
                <b className="mb-1.5 block text-[1.2rem] font-extrabold text-[#14261B]">
                  We couldn&apos;t load these products
                </b>
                <p className="text-sm font-semibold">
                  Please check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-4 cursor-pointer rounded-full bg-[#007A37] px-5 py-2 text-xs font-extrabold text-white transition hover:bg-[#00662E]"
                >
                  Try again
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-[22px] border-2 border-dashed border-[#E5E7EB] px-5 py-8 text-center text-[#4A5E52] sm:py-12">
                <b className="mb-1.5 block text-[1.2rem] font-extrabold text-[#14261B]">
                  No products match
                </b>
                <p className="text-sm font-semibold">
                  Try widening the score range or removing a filter.
                </p>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="mt-4 cursor-pointer rounded-full bg-[#007A37] px-5 py-2 text-xs font-extrabold text-white transition hover:bg-[#00662E]"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <>
                <div
                  aria-busy={isUpdating}
                  className={`grid grid-cols-1 gap-3 transition-opacity min-[375px]:grid-cols-2 min-[375px]:gap-2.5 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-4 xl:gap-4 ${isUpdating ? "opacity-50" : ""}`}
                >
                  {pagedProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={idx < 4}
                    />
                  ))}
                </div>

                {/* Infinite Scroll Sentinel or Centered Pagination */}
                {isInfiniteScroll ? (
                  <div className="mt-4 flex flex-col items-center sm:mt-5">
                    <div className="text-center text-[13px] font-black text-[#4A5E52] sm:text-[13.76px]">
                      Showing {products.length} of {totalProductCount}{" "}
                      {totalProductCount === 1 ? "product" : "products"}
                    </div>

                    {isLoadingMore && (
                      <div className="mt-3 flex items-center gap-2 text-[13px] font-bold text-[#00843A]">
                        <span
                          className="h-4 w-4 animate-spin rounded-full border-2 border-[#00843A] border-t-transparent"
                          aria-hidden="true"
                        />
                        Loading more products...
                      </div>
                    )}

                    {hasMore && (
                      <div
                        ref={loadMoreRef}
                        className="h-4 w-full"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ) : (
                  totalPages > 1 && (
                  <div className="mt-4 flex flex-col items-center sm:mt-5">
                    <div className="mb-3 text-center text-[13px] font-black text-[#4A5E52] sm:mb-[22px] sm:text-[13.76px]">
                      Page {safePage} of {totalPages} ({totalProductCount}{" "}
                      {totalProductCount === 1 ? "product" : "products"})
                    </div>

                    <nav
                      className="flex flex-wrap items-center justify-center gap-2"
                      aria-label="Pagination"
                    >
                      <PageControl
                        page={safePage - 1}
                        disabled={safePage <= 1}
                        getHref={getPageHref}
                        onSelect={setPage}
                        className={PAGE_STEP_CLASS}
                      >
                        Prev
                      </PageControl>

                      {getPaginationItems(safePage, totalPages).map((item, idx) =>
                        item === "ellipsis" ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="grid h-9 min-w-[28px] place-items-center text-[13px] font-extrabold text-[#4A5E52] sm:h-10 sm:min-w-[32px] sm:text-[14.72px]"
                          >
                            ...
                          </span>
                        ) : (
                          <PageControl
                            key={item}
                            page={item}
                            isCurrent={safePage === item}
                            getHref={getPageHref}
                            onSelect={setPage}
                            className={`grid h-9 min-w-[36px] cursor-pointer place-items-center rounded-xl px-2 text-[13px] font-extrabold transition sm:h-10 sm:min-w-[40px] sm:px-[10px] sm:text-[14.72px] ${safePage === item
                              ? "bg-[#00843A] text-white"
                              : "border border-[#DCE5DF] bg-white text-[#14261B] hover:bg-[#E8F5EC]"
                              }`}
                          >
                            {item}
                          </PageControl>
                        )
                      )}

                      <PageControl
                        page={safePage + 1}
                        disabled={safePage >= totalPages}
                        getHref={getPageHref}
                        onSelect={setPage}
                        className={PAGE_STEP_CLASS}
                      >
                        Next
                      </PageControl>
                    </nav>
                  </div>
                  )
                )}

                {/* Sponsored Placement Disclaimer */}
                <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#E8F5EC] px-4 py-3 text-[13.5px] text-[#4A5E52] sm:mt-[22px] sm:text-[14.08px]">
                  <InfoIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#007A37]" />
                  <span>
                    Cards marked <b className="text-[#14261B]">Sponsored</b> are
                    paid placements for A and B grade products only. Payment
                    never changes a score, grade, ranking or alternative.
                  </span>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom-Sheet Filters Drawer (<lg) */}
      <div
        id="mobile-filters"
        className={`fixed inset-0 z-50 flex items-end bg-[#0A1E12]/45 backdrop-blur-[1px] transition-[opacity,visibility] duration-400 ease-out lg:hidden ${mobileFiltersOpen
          ? "visible pointer-events-auto opacity-100"
          : "invisible pointer-events-none opacity-0"
          }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileFiltersOpen}
        aria-label="Product filters"
        onClick={() => setMobileFiltersOpen(false)}
      >
        <div
          className={`flex max-h-[85dvh] w-full flex-col rounded-t-[24px] bg-white shadow-[0_-20px_40px_rgba(0,0,0,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${mobileFiltersOpen ? "translate-y-0" : "translate-y-full"
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <b className="text-base font-extrabold text-[#14261B]">Filters</b>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClearAll}
                className="cursor-pointer text-xs font-extrabold text-[#007A37]"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="cursor-pointer rounded-full p-1 text-[#4A5E52] transition hover:bg-[#F1F4F2]"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-1">
            <ProductFiltersSidebar
              filters={filters}
              categories={categories}
              selectedCategoryPath={categoryPath}
              isLoadingCategories={isUpdating}
              isLoadingChildCategories={
                isUpdating && loadedCategoryId !== selectedCategoryId
              }
              grades={gradeOptions}
              scoreRange={apiFilters?.score_range}
              diets={apiFilters?.diets}
              nutrition={nutritionOptions}
              allergies={apiFilters?.allergies}
              onSelectCategoryId={onSelectCategoryId}
              filteredCount={totalProductCount}
              onToggleGrade={onToggleGrade}
              onChangeDiet={onChangeDiet}
              onChangeScoreRange={onChangeScoreRange}
              onToggleNutrition={onToggleNutrition}
              onToggleAllergen={onToggleAllergen}
              onClearAll={onClearAll}
              embedded
              onCloseMobile={() => setMobileFiltersOpen(false)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

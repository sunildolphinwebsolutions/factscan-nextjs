"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createCatalogFilterHandlers } from "@/components/explore-store/catalogFilterHandlers";
import {
  mapApiProductToStoreProduct,
  mapFiltersToApiParams,
} from "@/components/explore-store/exploreStoreMappers";
import { INITIAL_FILTER_STATE } from "@/components/explore-store/filterDefaults";
import ProductCatalogSection from "@/components/explore-store/ProductCatalogSection";
import type { StoreProduct } from "@/components/explore-store/types";
import { useExploreStoreBrandQuery } from "@/components/explore-store/useStoreQueries";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useExploreStore } from "@/store/useExploreStore";
import type {
  ExploreStoreBrand,
  ExploreStoreFilters,
  ExploreStorePagination,
} from "@/types/exploreStore";

const SEARCH_DELAY_MS = 350;
const UNFILTERED_PARAMS = JSON.stringify(
  mapFiltersToApiParams(INITIAL_FILTER_STATE)
);

interface BrandCatalogClientProps {
  brand: Pick<ExploreStoreBrand, "id" | "name">;
  /** The unfiltered page rendered on the server. */
  products: StoreProduct[];
  pagination: ExploreStorePagination;
  apiFilters: ExploreStoreFilters;
}

/**
 * The store's catalog for one brand. Without filters it shows the server's
 * products and its pages are real links; filtered results are loaded here.
 * Filters are local, so they do not carry over to the store or other brands.
 */
export default function BrandCatalogClient({
  brand,
  products,
  pagination,
  apiFilters,
}: BrandCatalogClientProps) {
  const listingRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState(INITIAL_FILTER_STATE);
  const [category, setCategory] = useState<{ id: number; level: number }>();
  const debouncedQuery = useDebouncedValue(filters.query, SEARCH_DELAY_MS);

  // Saved hearts are kept in localStorage.
  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  const filterParams = useMemo(
    () =>
      mapFiltersToApiParams(
        // Clearing the search applies at once; typing waits for a pause.
        { ...filters, query: filters.query && debouncedQuery },
        category?.id,
        category?.level
      ),
    [filters, debouncedQuery, category]
  );
  const filterKey = JSON.stringify(filterParams);
  const isFiltered = filterKey !== UNFILTERED_PARAMS;

  // A page belongs to one set of filters; changing them starts at page 1.
  const [pageState, setPageState] = useState({
    filterKey,
    page: pagination.current_page,
  });
  const currentPage =
    pageState.filterKey === filterKey
      ? pageState.page
      : isFiltered
        ? 1
        : pagination.current_page;

  const shouldFetch = isFiltered || currentPage > pagination.current_page;

  const { data, isError, isFetching, isPlaceholderData, refetch } =
    useExploreStoreBrandQuery(
      brand.id,
      { ...filterParams, page: currentPage },
      shouldFetch
    );

  const [accumulatedState, setAccumulatedState] = useState<{
    filterKey: string;
    items: StoreProduct[];
  }>({
    filterKey,
    items: products,
  });

  useEffect(() => {
    if (!shouldFetch || !data?.products?.items) return;
    const mapped = data.products.items.map(mapApiProductToStoreProduct);
    const responsePage = data.products.pagination?.current_page ?? currentPage;

    setAccumulatedState((prev) => {
      const sameQuery = prev.filterKey === filterKey;
      const baseItems = !sameQuery
        ? isFiltered
          ? []
          : products
        : prev.items;

      if (responsePage <= 1 && isFiltered) {
        return { filterKey, items: mapped };
      }

      const seen = new Set(baseItems.map((item) => item.id));
      const nextItems = [...baseItems];
      for (const item of mapped) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          nextItems.push(item);
        }
      }
      return { filterKey, items: nextItems };
    });
  }, [data, currentPage, filterKey, isFiltered, products, shouldFetch]);

  const displayProducts =
    accumulatedState.filterKey === filterKey
      ? accumulatedState.items
      : isFiltered
        ? products
        : products;

  const activePagination = shouldFetch
    ? (data?.products.pagination ?? pagination)
    : pagination;
  const hasMore = currentPage < activePagination.last_page;
  const isLoadingMore =
    shouldFetch && isFetching && currentPage > (isFiltered ? 1 : pagination.current_page);

  // The filtered response has the children of the selected category. Diets and
  // allergens stay complete, as the API leaves out those without matches.
  const currentApiFilters = useMemo(
    () =>
      isFiltered && data
        ? {
            ...data.filters,
            diets: apiFilters.diets,
            allergies: apiFilters.allergies,
          }
        : apiFilters,
    [isFiltered, data, apiFilters]
  );

  return (
    <div ref={listingRef} className="scroll-mt-24">
      <h2 className="sr-only">{brand.name} products</h2>
      <ProductCatalogSection
        {...createCatalogFilterHandlers(setFilters)}
        products={displayProducts}
        pagination={activePagination}
        currentPage={currentPage}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={() => {
          if (!hasMore || isFetching) return;
          setPageState({ filterKey, page: currentPage + 1 });
        }}
        isUpdating={
          isFiltered &&
          currentPage === 1 &&
          isFetching &&
          (!data || isPlaceholderData)
        }
        onRetry={shouldFetch && isError ? () => void refetch() : undefined}
        filters={filters}
        apiFilters={currentApiFilters}
        selectedCategoryId={category?.id}
        onSelectCategoryId={(id, level = 1) =>
          setCategory(id === undefined ? undefined : { id, level })
        }
        onClearAll={() => {
          setCategory(undefined);
          setFilters(INITIAL_FILTER_STATE);
        }}
      />
    </div>
  );
}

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
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import type {
  ExploreStoreBrand,
  ExploreStoreFilterAllergyOption,
  ExploreStoreFilterCategoryNode,
  ExploreStoreFilterNutritionOption,
  ExploreStoreFilterOption,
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
  categories: ExploreStoreFilterCategoryNode[];
  diets: ExploreStoreFilterOption[];
  nutrition: ExploreStoreFilterNutritionOption[];
  allergies: ExploreStoreFilterAllergyOption[];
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
  categories,
  diets,
  nutrition,
  allergies,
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
  const [pageState, setPageState] = useState({ filterKey, page: 1 });
  const filteredPage = pageState.filterKey === filterKey ? pageState.page : 1;

  const { data, isError, isFetching, isPlaceholderData, refetch } =
    useExploreStoreBrandQuery(
      brand.id,
      { ...filterParams, page: filteredPage },
      isFiltered
    );

  const filteredProducts = useMemo(
    () => data?.products.items.map(mapApiProductToStoreProduct),
    [data]
  );

  // The filtered response has the children of the selected category.
  const filterOptions = isFiltered ? data?.filters : undefined;

  return (
    <div ref={listingRef} className="scroll-mt-24">
      <h2 className="sr-only">{brand.name} products</h2>
      <ProductCatalogSection
        {...createCatalogFilterHandlers(setFilters)}
        // Until the first filtered result arrives, keep the server's products.
        products={isFiltered ? (filteredProducts ?? products) : products}
        pagination={
          isFiltered ? (data?.products.pagination ?? pagination) : pagination
        }
        currentPage={isFiltered ? filteredPage : pagination.current_page}
        onPageChange={(page) => {
          setPageState({ filterKey, page });
          listingRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }}
        getPageHref={
          isFiltered ? undefined : (page) => ROUTES.brand(brand, page)
        }
        isUpdating={isFiltered && isFetching && (!data || isPlaceholderData)}
        onRetry={isFiltered && isError ? () => void refetch() : undefined}
        filters={filters}
        apiCategories={filterOptions?.categories ?? categories}
        apiDiets={diets}
        apiNutrition={filterOptions?.nutrition ?? nutrition}
        apiAllergies={allergies}
        selectedCategoryId={category?.id}
        onSelectCategoryId={(id, level = 1) =>
          setCategory(id === undefined ? undefined : { id, level })
        }
        searchPlaceholder={`Search ${brand.name}`}
        onClearAll={() => {
          setCategory(undefined);
          setFilters(INITIAL_FILTER_STATE);
        }}
      />
    </div>
  );
}

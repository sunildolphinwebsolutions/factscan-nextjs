"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import { createCatalogFilterHandlers } from "./catalogFilterHandlers";
import CategoryExploreView from "./CategoryExploreView";
import { INITIAL_FILTER_STATE } from "./filterDefaults";
import MostScannedSection from "./MostScannedSection";
import MyListDrawer from "./MyListDrawer";
import ProductCatalogSection from "./ProductCatalogSection";
import StoreAppBanner from "./StoreAppBanner";
import StorePromoSlider from "./StorePromoSlider";
import { getProductById } from "./storeService";
import StoreTrustStrip from "./StoreTrustStrip";
import TopCategoriesSection from "./TopCategoriesSection";
import { StoreCategory, StoreProduct } from "./types";
import {
  mapApiProductToStoreProduct,
  mapFiltersToApiParams,
} from "./exploreStoreMappers";
import {
  useExploreStoreProductFilterQuery,
  useExploreStoreQuery,
} from "./useStoreQueries";

export default function ExploreStorePageClient() {
  const router = useRouter();
  const filters = useExploreStore((state) => state.filters);
  const myListOpen = useExploreStore((state) => state.myListOpen);
  const savedIds = useExploreStore((state) => state.savedIds);
  const recentlyViewedIds = useExploreStore((state) => state.recentIds);

  const setFilters = useExploreStore((state) => state.setFilters);
  const setMyListOpen = useExploreStore((state) => state.setMyListOpen);
  const handleToggleSave = useExploreStore((state) => state.toggleSave);
  const recordRecentProduct = useExploreStore((state) => state.recordRecent);
  const handleClearAll = useExploreStore((state) => state.resetFilters);

  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  const listingRef = useRef<HTMLDivElement>(null);
  const [activeCategoryView, setActiveCategoryView] = useState<Exclude<
    StoreCategory,
    "All"
  > | null>(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState<
    number | undefined
  >(undefined);
  const [selectedCategoryLevel, setSelectedCategoryLevel] = useState<number>(1);
  const { data: exploreStoreData, isLoading: isExploreStoreLoading } =
    useExploreStoreQuery();

  // The page belongs to one filter + category selection; when either changes,
  // the stored page no longer matches and the list starts at page 1 again.
  const [pageState, setPageState] = useState({
    filters,
    categoryId: selectedCategoryId,
    page: 1,
  });
  const currentPage =
    pageState.filters === filters && pageState.categoryId === selectedCategoryId
      ? pageState.page
      : 1;

  const apiFilterParams = useMemo(
    () =>
      mapFiltersToApiParams(
        filters,
        selectedCategoryId,
        selectedCategoryLevel,
        currentPage
      ),
    [filters, selectedCategoryId, selectedCategoryLevel, currentPage]
  );
  const {
    data: apiFilterData,
    isError: isFilterError,
    isFetching: isFilterFetching,
    isPlaceholderData: isFilterPlaceholder,
    refetch: refetchFilter,
  } = useExploreStoreProductFilterQuery(apiFilterParams);
  // Kept when a request fails, so the filters can still be changed.
  const [knownFilters, setKnownFilters] = useState(apiFilterData?.filters);
  if (apiFilterData && apiFilterData.filters !== knownFilters) {
    setKnownFilters(apiFilterData.filters);
  }

  const [accumulatedState, setAccumulatedState] = useState<{
    filters: typeof filters;
    categoryId: number | undefined;
    categoryLevel: number;
    items: StoreProduct[];
  }>({
    filters,
    categoryId: selectedCategoryId,
    categoryLevel: selectedCategoryLevel,
    items: [],
  });

  useEffect(() => {
    if (!apiFilterData?.products?.items) return;
    const mapped = apiFilterData.products.items.map(mapApiProductToStoreProduct);
    const responsePage = apiFilterData.products.pagination?.current_page ?? currentPage;

    setAccumulatedState((prev) => {
      const sameQuery =
        prev.filters === filters &&
        prev.categoryId === selectedCategoryId &&
        prev.categoryLevel === selectedCategoryLevel;

      if (!sameQuery || responsePage <= 1) {
        return {
          filters,
          categoryId: selectedCategoryId,
          categoryLevel: selectedCategoryLevel,
          items: mapped,
        };
      }

      const seen = new Set(prev.items.map((item) => item.id));
      const nextItems = [...prev.items];
      for (const item of mapped) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          nextItems.push(item);
        }
      }
      return {
        filters,
        categoryId: selectedCategoryId,
        categoryLevel: selectedCategoryLevel,
        items: nextItems,
      };
    });
  }, [apiFilterData, currentPage, filters, selectedCategoryId, selectedCategoryLevel]);

  const displayProducts =
    accumulatedState.filters === filters &&
    accumulatedState.categoryId === selectedCategoryId &&
    accumulatedState.categoryLevel === selectedCategoryLevel
      ? accumulatedState.items
      : [];

  const pagination = apiFilterData?.products?.pagination;
  const hasMore = Boolean(pagination && currentPage < pagination.last_page);
  const isLoadingMore = isFilterFetching && currentPage > 1;

  const savedProducts = useMemo(
    () =>
      savedIds
        .map((id) => getProductById(id))
        .filter((p): p is StoreProduct => Boolean(p)),
    [savedIds]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => getProductById(id))
        .filter((p): p is StoreProduct => Boolean(p)),
    [recentlyViewedIds]
  );

  const scrollToListing = () => {
    requestAnimationFrame(() => {
      listingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleOpenProduct = (product: StoreProduct) => {
    setMyListOpen(false);
    recordRecentProduct(product.id);
    window.scrollTo({ top: 0, behavior: "instant" });
    router.push(ROUTES.store.product(product.id));
  };

  const handleSelectCategoryId = (
    categoryId: number | undefined,
    level = 1
  ) => {
    setSelectedCategoryId(categoryId);
    setSelectedCategoryLevel(level);
    scrollToListing();
  };

  const handleSelectCategory = (category: StoreCategory) => {
    if (category === "All") {
      setActiveCategoryView(null);
      setFilters((prev) => ({ ...prev, category: "All" }));
      return;
    }
    setActiveCategoryView(category);
    setFilters((prev) => ({ ...prev, category, query: "" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToStore = () => {
    setActiveCategoryView(null);
    setFilters((prev) => ({ ...prev, category: "All", query: "" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSeeAllMostScanned = () => {
    setFilters((prev) => ({ ...prev, sortBy: "most_scanned" }));
    scrollToListing();
  };

  return (
    <main className="w-full flex-1 overflow-x-clip bg-white">
      {activeCategoryView ? (
        <CategoryExploreView
          selectedCategory={activeCategoryView}
          filters={filters}
          onSelectCategory={(cat) => handleSelectCategory(cat)}
          onBackToStore={handleBackToStore}
          onChangeQuery={(query: string) =>
            setFilters((prev) => ({ ...prev, query }))
          }
          onChangeSort={(sortBy: string) =>
            setFilters((prev) => ({ ...prev, sortBy }))
          }
        />
      ) : (
        <>
          <StorePromoSlider
            selectedCategory={filters.category}
            onSelectCategory={handleSelectCategory}
            onApplyFilters={(bannerFilters) => {
              setSelectedCategoryId(undefined);
              setFilters({ ...INITIAL_FILTER_STATE, ...bannerFilters });
              scrollToListing();
            }}
            banners={exploreStoreData?.banners}
            featuredCategories={exploreStoreData?.featured_categories}
            isLoading={isExploreStoreLoading}
            selectedCategoryId={selectedCategoryId}
            onSelectCategoryId={handleSelectCategoryId}
          />

          <div
            id="list"
            ref={listingRef}
            className="scroll-mt-24"
          >
            <ProductCatalogSection
              {...createCatalogFilterHandlers(setFilters)}
              products={displayProducts}
              pagination={pagination}
              currentPage={currentPage}
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={() => {
                if (!hasMore || isFilterFetching) return;
                setPageState({
                  filters,
                  categoryId: selectedCategoryId,
                  page: currentPage + 1,
                });
              }}
              isUpdating={
                isFilterFetching &&
                currentPage === 1 &&
                (!apiFilterData || isFilterPlaceholder)
              }
              onRetry={isFilterError ? () => void refetchFilter() : undefined}
              filters={filters}
              apiFilters={knownFilters}
              selectedCategoryId={selectedCategoryId}
              onSelectCategoryId={(id, level = 1) => {
                setSelectedCategoryId(id);
                setSelectedCategoryLevel(level);
              }}
              onClearAll={() => {
                setSelectedCategoryId(undefined);
                handleClearAll();
              }}
            />
          </div>

          <MostScannedSection
            onSelectProduct={handleOpenProduct}
            onSeeAllMostScanned={handleSeeAllMostScanned}
            mostScannedProducts={exploreStoreData?.most_scanned_last_month}
          />

          <TopCategoriesSection
            onSelectCategory={handleSelectCategory}
            mostScannedCategories={exploreStoreData?.most_scanned_categories}
            onSelectCategoryId={handleSelectCategoryId}
          />

          <StoreTrustStrip />

          <StoreAppBanner />
        </>
      )}

      <MyListDrawer
        open={myListOpen}
        onClose={() => setMyListOpen(false)}
        recentlyViewed={recentlyViewedProducts}
        savedProducts={savedProducts}
        onSelectProduct={handleOpenProduct}
        onRemoveSaved={handleToggleSave}
      />
    </main>
  );
}

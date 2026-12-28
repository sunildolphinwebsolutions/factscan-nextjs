"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import CategoryExploreView from "./CategoryExploreView";
import MostScannedSection from "./MostScannedSection";
import MyListDrawer from "./MyListDrawer";
import ProductCatalogSection from "./ProductCatalogSection";
import StoreAppBanner from "./StoreAppBanner";
import StorePromoSlider from "./StorePromoSlider";
import { getProductById } from "./storeService";
import StoreTrustStrip from "./StoreTrustStrip";
import TopCategoriesSection from "./TopCategoriesSection";
import {
  AllergenKey,
  DietFilter,
  NutritionKey,
  StoreCategory,
  StoreProduct,
  StoreSortOption,
} from "./types";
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
  const handleToggleGrade = useExploreStore((state) => state.toggleGrade);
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
  const [currentPage, setCurrentPage] = useState<number>(1);
  const { data: exploreStoreData, isLoading: isExploreStoreLoading } =
    useExploreStoreQuery();

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, selectedCategoryId, selectedCategoryLevel]);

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
  const { data: apiFilterData } =
    useExploreStoreProductFilterQuery(apiFilterParams);
  const displayProducts = useMemo(() => {
    if (apiFilterData?.products?.items) {
      return apiFilterData.products.items.map(mapApiProductToStoreProduct);
    }
    return [];
  }, [apiFilterData]);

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

  const handleExploreHighProtein = () => {
    setFilters((prev) => ({
      ...prev,
      tag: "high-protein",
      category: "All",
      grades: ["A", "B"],
    }));
    scrollToListing();
  };

  const handleSeeAllMostScanned = () => {
    setFilters((prev) => ({ ...prev, sortBy: "most-scanned" }));
    scrollToListing();
  };

  const handleScrollToApp = () => {
    document
      .getElementById("app-band")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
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
          onChangeSort={(sortBy: StoreSortOption) =>
            setFilters((prev) => ({ ...prev, sortBy }))
          }
          onSelectProduct={handleOpenProduct}
        />
      ) : (
        <>
          <StorePromoSlider
            selectedCategory={filters.category}
            onSelectCategory={handleSelectCategory}
            onExploreHighProtein={handleExploreHighProtein}
            onSelectProduct={handleOpenProduct}
            onScrollToApp={handleScrollToApp}
            savedCount={savedProducts.length}
            onOpenMyList={() => setMyListOpen(true)}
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
              products={displayProducts}
              pagination={apiFilterData?.products?.pagination}
              currentPage={currentPage}
              onPageChange={(page) => {
                setCurrentPage(page);
                scrollToListing();
              }}
              filters={filters}
              apiCategories={apiFilterData?.filters?.categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategoryId={(id, level = 1) => {
                setSelectedCategoryId(id);
                setSelectedCategoryLevel(level);
              }}
              onChangeQuery={(query: string) =>
                setFilters((prev) => ({ ...prev, query }))
              }
              onChangeCategory={(category: StoreCategory) =>
                setFilters((prev) => ({ ...prev, category }))
              }
              onToggleGrade={handleToggleGrade}
              onChangeDiet={(diet: DietFilter) =>
                setFilters((prev) => ({ ...prev, diet }))
              }
              onChangeScoreRange={(scoreMin: number, scoreMax: number) =>
                setFilters((prev) => ({ ...prev, scoreMin, scoreMax }))
              }
              onToggleNutrition={(key: NutritionKey) =>
                setFilters((prev) => {
                  const current = prev.nutrition ?? [];
                  return {
                    ...prev,
                    nutrition: current.includes(key)
                      ? current.filter((item) => item !== key)
                      : [...current, key],
                  };
                })
              }
              onToggleAllergen={(key: AllergenKey) =>
                setFilters((prev) => {
                  const current = prev.allergens ?? [];
                  return {
                    ...prev,
                    allergens: current.includes(key)
                      ? current.filter((item) => item !== key)
                      : [...current, key],
                  };
                })
              }
              onChangeSort={(sortBy: StoreSortOption) =>
                setFilters((prev) => ({ ...prev, sortBy }))
              }
              onClearSearch={() =>
                setFilters((prev) => ({ ...prev, query: "" }))
              }
              onClearTag={() =>
                setFilters((prev) => ({ ...prev, tag: "all" }))
              }
              onClearAll={() => {
                setSelectedCategoryId(undefined);
                handleClearAll();
              }}
              onSelectProduct={handleOpenProduct}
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

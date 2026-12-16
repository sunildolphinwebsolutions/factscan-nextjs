"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import CollectionsSection from "./CollectionsSection";
import ExploreStoreHero from "./ExploreStoreHero";
import MyListDrawer from "./MyListDrawer";
import ProductCatalogSection from "./ProductCatalogSection";
import ShopByCategorySection from "./ShopByCategorySection";
import StoreInsightsSection from "./StoreInsightsSection";
import StoreSubNav from "./StoreSubNav";
import { getProductById } from "./storeService";
import TrendingInCitySection from "./TrendingInCitySection";
import {
  CategoryOverviewItem,
  PriceFilter,
  StoreCategory,
  StoreCollectionItem,
  StoreFilterTag,
  StoreProduct,
  StoreSortOption,
  StoreSubTab,
} from "./types";
import {
  useCategoryOverviewQuery,
  useFilteredProductsQuery,
  useStoreCollectionsQuery,
  useStoreHighlightsQuery,
} from "./useStoreQueries";

export default function ExploreStorePageClient() {
  const router = useRouter();
  const filters = useExploreStore((state) => state.filters);
  const activeTab = useExploreStore((state) => state.activeTab);
  const selectedCategoryId = useExploreStore(
    (state) => state.selectedCategoryId
  );
  const selectedCity = useExploreStore((state) => state.selectedCity);
  const myListOpen = useExploreStore((state) => state.myListOpen);
  const savedIds = useExploreStore((state) => state.savedIds);
  const recentlyViewedIds = useExploreStore((state) => state.recentIds);

  const setFilters = useExploreStore((state) => state.setFilters);
  const setActiveTab = useExploreStore((state) => state.setActiveTab);
  const setSelectedCategoryId = useExploreStore(
    (state) => state.setSelectedCategoryId
  );
  const setSelectedCity = useExploreStore((state) => state.setSelectedCity);
  const setMyListOpen = useExploreStore((state) => state.setMyListOpen);
  const handleToggleSave = useExploreStore((state) => state.toggleSave);
  const recordRecentProduct = useExploreStore((state) => state.recordRecent);
  const handleToggleGrade = useExploreStore((state) => state.toggleGrade);
  const handleToggleBooleanFilter = useExploreStore(
    (state) => state.toggleBooleanFilter
  );
  const handleClearAll = useExploreStore((state) => state.resetFilters);

  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  const categoriesRef = useRef<HTMLDivElement>(null);
  const trendingRef = useRef<HTMLDivElement>(null);
  const allProductsRef = useRef<HTMLDivElement>(null);
  const insightsRef = useRef<HTMLDivElement>(null);

  const {
    data: { topPick, mostScannedWarning },
  } = useStoreHighlightsQuery();
  const { data: categoryItems } = useCategoryOverviewQuery();
  const { data: storeCollections } = useStoreCollectionsQuery();
  const { data: filteredProducts } = useFilteredProductsQuery(filters);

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

  const handleOpenProduct = (product: StoreProduct) => {
    setMyListOpen(false);
    recordRecentProduct(product.id);
    router.push(ROUTES.store.product(product.id));
  };

  // Scroll-spy across Categories, Trending, All products, and Insights
  useEffect(() => {
    const categoriesEl = categoriesRef.current;
    const trendingEl = trendingRef.current;
    const allProductsEl = allProductsRef.current;
    const insightsEl = insightsRef.current;
    if (!categoriesEl || !trendingEl || !allProductsEl || !insightsEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === insightsEl) {
            setActiveTab("insights");
          } else if (entry.target === allProductsEl) {
            setActiveTab("all-products");
          } else if (entry.target === trendingEl) {
            setActiveTab("trending");
          } else if (entry.target === categoriesEl) {
            setActiveTab("categories");
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    observer.observe(categoriesEl);
    observer.observe(trendingEl);
    observer.observe(allProductsEl);
    observer.observe(insightsEl);
    return () => observer.disconnect();
  }, [setActiveTab]);

  const handleSelectTab = (tab: StoreSubTab) => {
    setActiveTab(tab);

    const targetMap: Record<StoreSubTab, HTMLDivElement | null> = {
      categories: categoriesRef.current,
      trending: trendingRef.current,
      "all-products": allProductsRef.current,
      insights: insightsRef.current,
    };

    const el = targetMap[tab];
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const handleSelectCategoryCard = (category: CategoryOverviewItem) => {
    setSelectedCategoryId((prev) =>
      prev === category.id ? null : category.id
    );
  };

  const handleSelectCollection = (collection: StoreCollectionItem) => {
    if (collection.filterTag) {
      setFilters((prev) => ({ ...prev, tag: collection.filterTag! }));
    }
    handleSelectTab("all-products");
  };

  return (
    <main className="w-full flex-1 overflow-x-clip bg-white">
      <ExploreStoreHero
        searchQuery={filters.query}
        onSearchChange={(query) =>
          setFilters((prev) => ({ ...prev, query }))
        }
        selectedTag={filters.tag}
        onSelectTag={(tag: StoreFilterTag) =>
          setFilters((prev) => ({ ...prev, tag }))
        }
        topPick={topPick}
        mostScannedWarning={mostScannedWarning}
        onSelectProduct={handleOpenProduct}
      />

      <StoreSubNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        listCount={savedProducts.length}
        onOpenList={() => setMyListOpen(true)}
      />

      <div ref={categoriesRef} className="scroll-mt-56 sm:scroll-mt-52 lg:scroll-mt-44">
        <ShopByCategorySection
          categories={categoryItems}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleSelectCategoryCard}
        />
        <CollectionsSection
          collections={storeCollections}
          onSelectCollection={handleSelectCollection}
        />
      </div>

      <div ref={trendingRef} className="scroll-mt-56 sm:scroll-mt-52 lg:scroll-mt-44">
        <TrendingInCitySection
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
          onSelectProduct={handleOpenProduct}
        />
      </div>

      <div ref={allProductsRef} className="scroll-mt-56 sm:scroll-mt-52 lg:scroll-mt-44">
        <ProductCatalogSection
          products={filteredProducts}
          filters={filters}
          onChangeCategory={(category: StoreCategory) =>
            setFilters((prev) => ({ ...prev, category }))
          }
          onToggleGrade={handleToggleGrade}
          onToggleBooleanFilter={handleToggleBooleanFilter}
          onChangePrice={(priceFilter: PriceFilter) =>
            setFilters((prev) => ({ ...prev, priceFilter }))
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
          onClearAll={handleClearAll}
          onSelectProduct={handleOpenProduct}
        />
      </div>

      <div ref={insightsRef} className="scroll-mt-56 sm:scroll-mt-52 lg:scroll-mt-44">
        <StoreInsightsSection
          selectedCity={selectedCity}
          onSelectProduct={handleOpenProduct}
        />
      </div>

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

"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api";
import {
  getExploreStoreBrand,
  getExploreStoreData,
  getExploreStoreProductDetail,
  getFilteredExploreStoreProducts,
} from "@/services/exploreStore.service";
import type { ExploreStoreFilterParams } from "@/types/exploreStore";
import {
  filterStoreProducts,
  getAllStoreProducts,
  getCategoryOverviewItems,
  getStoreCollections,
  getStoreHighlights,
} from "./storeService";
import { ProductFilterState } from "./types";

export const storeQueryKeys = {
  all: ["store"] as const,
  highlights: () => [...storeQueryKeys.all, "highlights"] as const,
  categories: () => [...storeQueryKeys.all, "categories"] as const,
  collections: () => [...storeQueryKeys.all, "collections"] as const,
  products: () => [...storeQueryKeys.all, "products"] as const,
  filteredProducts: (filters: ProductFilterState) =>
    [...storeQueryKeys.products(), "filtered", filters] as const,
};

export function useStoreHighlightsQuery() {
  return useQuery({
    queryKey: storeQueryKeys.highlights(),
    queryFn: () => getStoreHighlights(),
    initialData: () => getStoreHighlights(),
  });
}

export function useCategoryOverviewQuery() {
  return useQuery({
    queryKey: storeQueryKeys.categories(),
    queryFn: () => getCategoryOverviewItems(),
    initialData: () => getCategoryOverviewItems(),
  });
}

export function useStoreCollectionsQuery() {
  return useQuery({
    queryKey: storeQueryKeys.collections(),
    queryFn: () => getStoreCollections(),
    initialData: () => getStoreCollections(),
  });
}

export function useAllStoreProductsQuery() {
  return useQuery({
    queryKey: storeQueryKeys.products(),
    queryFn: () => getAllStoreProducts(),
    initialData: () => getAllStoreProducts(),
  });
}

export function useFilteredProductsQuery(filters: ProductFilterState) {
  return useQuery({
    queryKey: storeQueryKeys.filteredProducts(filters),
    queryFn: () => filterStoreProducts(filters),
    initialData: () => filterStoreProducts(filters),
  });
}

export function useExploreStoreQuery() {
  return useQuery({
    queryKey: queryKeys.exploreStore.index(),
    queryFn: ({ signal }) => getExploreStoreData(signal),
  });
}

export function useExploreStoreProductFilterQuery(
  params?: ExploreStoreFilterParams
) {
  return useQuery({
    queryKey: queryKeys.exploreStore.productFilter(params ?? {}),
    queryFn: ({ signal }) => getFilteredExploreStoreProducts(params, signal),
    placeholderData: keepPreviousData,
  });
}

/** A brand's filtered products. Off while the server's list is shown. */
export function useExploreStoreBrandQuery(
  brandId: number,
  params: ExploreStoreFilterParams,
  enabled: boolean
) {
  return useQuery({
    queryKey: queryKeys.exploreStore.brand(brandId, params),
    queryFn: ({ signal }) => getExploreStoreBrand(brandId, params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useExploreStoreProductDetailQuery(
  productId: string | number
) {
  return useQuery({
    queryKey: queryKeys.exploreStore.productDetail(productId),
    queryFn: ({ signal }) => getExploreStoreProductDetail(productId, signal),
    enabled: Boolean(productId),
  });
}

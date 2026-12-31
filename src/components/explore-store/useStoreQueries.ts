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
  getAllStoreProducts,
  getStoreCollections,
  getStoreHighlights,
} from "./storeService";

export const storeQueryKeys = {
  all: ["store"] as const,
  highlights: () => [...storeQueryKeys.all, "highlights"] as const,
  collections: () => [...storeQueryKeys.all, "collections"] as const,
  products: () => [...storeQueryKeys.all, "products"] as const,
};

export function useStoreHighlightsQuery() {
  return useQuery({
    queryKey: storeQueryKeys.highlights(),
    queryFn: () => getStoreHighlights(),
    initialData: () => getStoreHighlights(),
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

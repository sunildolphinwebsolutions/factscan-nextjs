"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api";
import {
  getExploreStoreData,
  getExploreStoreProductDetail,
  getFilteredExploreStoreProducts,
} from "@/services/exploreStore.service";
import type { ExploreStoreFilterParams } from "@/types/exploreStore";
import {
  filterStoreProducts,
  getAllStoreProducts,
  getCategoryOverviewItems,
  getProductById,
  getRelatedProducts,
  getStoreCollections,
  getStoreHighlights,
} from "./storeService";
import { ProductFilterState, StoreProduct } from "./types";

export const storeQueryKeys = {
  all: ["store"] as const,
  highlights: () => [...storeQueryKeys.all, "highlights"] as const,
  categories: () => [...storeQueryKeys.all, "categories"] as const,
  collections: () => [...storeQueryKeys.all, "collections"] as const,
  products: () => [...storeQueryKeys.all, "products"] as const,
  filteredProducts: (filters: ProductFilterState) =>
    [...storeQueryKeys.products(), "filtered", filters] as const,
  product: (id: string) => [...storeQueryKeys.products(), "detail", id] as const,
  relatedProducts: (id: string, limit: number) =>
    [...storeQueryKeys.products(), "related", id, limit] as const,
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

export function useProductDetailQuery(
  id: string,
  initialProduct?: StoreProduct
) {
  return useQuery({
    queryKey: storeQueryKeys.product(id),
    queryFn: () => getProductById(id) ?? null,
    initialData: initialProduct ?? (() => getProductById(id) ?? null),
    enabled: Boolean(id),
  });
}

export function useRelatedProductsQuery(product: StoreProduct, limit = 4) {
  return useQuery({
    queryKey: storeQueryKeys.relatedProducts(product.id, limit),
    queryFn: () => getRelatedProducts(product, limit),
    initialData: () => getRelatedProducts(product, limit),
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
    queryKey: queryKeys.exploreStore.productFilter(
      (params ?? {}) as Record<string, unknown>
    ),
    queryFn: ({ signal }) => getFilteredExploreStoreProducts(params, signal),
    placeholderData: keepPreviousData,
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

import { API_ENDPOINTS, apiGet } from "@/lib/api";
import type {
  ExploreStoreBrandResponse,
  ExploreStoreData,
  ExploreStoreFilterParams,
  ExploreStoreFilterResponse,
  ExploreStoreProductDetailResponse,
} from "@/types/exploreStore";

/** Banners, featured categories and most-scanned lists for the store page. */
export async function getExploreStoreData(
  signal?: AbortSignal
): Promise<ExploreStoreData> {
  return apiGet<ExploreStoreData>(API_ENDPOINTS.exploreStore.index, {
    signal,
    fallbackMessage: "Failed to load Explore Store data.",
    validate: (data): data is ExploreStoreData =>
      Boolean(data) &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      Array.isArray((data as ExploreStoreData).banners) &&
      Array.isArray((data as ExploreStoreData).featured_categories) &&
      Array.isArray((data as ExploreStoreData).most_scanned_categories),
  });
}

/** Products matching the filters (paginated), plus the available filter options. */
export async function getFilteredExploreStoreProducts(
  params?: ExploreStoreFilterParams,
  signal?: AbortSignal
): Promise<ExploreStoreFilterResponse> {
  return apiGet<ExploreStoreFilterResponse>(
    API_ENDPOINTS.exploreStore.productFilter,
    {
      params: { ...params },
      signal,
      fallbackMessage: "Failed to load filtered Explore Store products.",
      validate: (data): data is ExploreStoreFilterResponse =>
        Boolean(data) &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Boolean((data as ExploreStoreFilterResponse).products) &&
        Array.isArray((data as ExploreStoreFilterResponse).products.items),
    }
  );
}

/** One brand and its products matching the filters (paginated). */
export async function getExploreStoreBrand(
  brandId: number,
  params?: ExploreStoreFilterParams,
  signal?: AbortSignal
): Promise<ExploreStoreBrandResponse> {
  return apiGet<ExploreStoreBrandResponse>(
    API_ENDPOINTS.exploreStore.brand(brandId),
    {
      params: { ...params },
      signal,
      fallbackMessage: "Failed to load this brand.",
      validate: (data): data is ExploreStoreBrandResponse =>
        Boolean(data) &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Boolean((data as ExploreStoreBrandResponse).brand) &&
        Array.isArray((data as ExploreStoreBrandResponse).products?.items),
    }
  );
}

/** Full details for one product (images, nutrition highlights, FAQ). */
export async function getExploreStoreProductDetail(
  productId: string | number,
  signal?: AbortSignal
): Promise<ExploreStoreProductDetailResponse> {
  return apiGet<ExploreStoreProductDetailResponse>(
    API_ENDPOINTS.exploreStore.productDetail(productId),
    {
      signal,
      fallbackMessage: "Failed to load product details.",
      validate: (data): data is ExploreStoreProductDetailResponse =>
        Boolean(data) &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Boolean((data as ExploreStoreProductDetailResponse).product),
    }
  );
}

import { cacheLife } from "next/cache";
import { INITIAL_FILTER_STATE } from "@/components/explore-store/filterDefaults";
import {
  mapApiProductDetailToStoreProduct,
  mapFiltersToApiParams,
} from "@/components/explore-store/exploreStoreMappers";
import type { StoreProduct } from "@/components/explore-store/types";
import { normalizeApiError } from "@/lib/api";
import type { ExploreStoreBrandResponse } from "@/types/exploreStore";
import {
  getExploreStoreBrand,
  getExploreStoreProductDetail,
} from "./exploreStore.service";

/*
 * Server Component data, fetched as a guest (no token) and shared by all
 * visitors. Never add customer-specific data here. A missing item is cached as
 * `null`; any other failure is thrown, so it is never cached.
 */

function nullIfNotFound(error: unknown): null {
  if (normalizeApiError(error).statusCode === 404) return null;
  throw error;
}

/** One unfiltered page of a brand's products; `null` when the brand is unknown. */
export async function getCachedBrandPage(
  brandId: number,
  page: number
): Promise<ExploreStoreBrandResponse | null> {
  "use cache";
  cacheLife("hours");

  const params = mapFiltersToApiParams(INITIAL_FILTER_STATE, undefined, 1, page);
  const data = await getExploreStoreBrand(brandId, params).catch(nullIfNotFound);
  // For an unknown brand the API answers 200 with an empty brand, not 404.
  return data && data.brand.total_products > 0 ? data : null;
}

/** A product as a guest sees it; `null` when it does not exist. */
export async function getCachedProduct(
  productId: string
): Promise<StoreProduct | null> {
  "use cache";
  cacheLife("hours");

  const detail = await getExploreStoreProductDetail(productId).catch(
    nullIfNotFound
  );
  return detail ? mapApiProductDetailToStoreProduct(detail) : null;
}

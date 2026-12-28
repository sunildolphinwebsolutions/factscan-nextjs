import { API_ENDPOINTS, apiGet } from "@/lib/api";
import type {
  ExploreStoreData,
  ExploreStoreFilterParams,
  ExploreStoreFilterResponse,
  ExploreStoreProductDetailResponse,
} from "@/types/exploreStore";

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


function buildFilterQueryString(params?: ExploreStoreFilterParams): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();

  if (params.search) searchParams.set("search", params.search);
  if (params.sort_by) searchParams.set("sort_by", params.sort_by);
  if (params.min_score !== undefined) {
    searchParams.set("min_score", String(params.min_score));
  }
  if (params.max_score !== undefined) {
    searchParams.set("max_score", String(params.max_score));
  }
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.per_page !== undefined) {
    searchParams.set("per_page", String(params.per_page));
  }

  params.category_level_1?.forEach((id) =>
    searchParams.append("category_level_1[]", String(id))
  );
  params.category_level_2?.forEach((id) =>
    searchParams.append("category_level_2[]", String(id))
  );
  params.category_level_3?.forEach((id) =>
    searchParams.append("category_level_3[]", String(id))
  );
  params.category_level_4?.forEach((id) =>
    searchParams.append("category_level_4[]", String(id))
  );
  params.grade?.forEach((g) => searchParams.append("grade[]", g));
  params.diet?.forEach((d) => searchParams.append("diet[]", d));
  params.nutrition?.forEach((n) => searchParams.append("nutrition[]", n));
  params.allergies?.forEach((a) => searchParams.append("allergies[]", a));

  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export async function getFilteredExploreStoreProducts(
  params?: ExploreStoreFilterParams,
  signal?: AbortSignal
): Promise<ExploreStoreFilterResponse> {
  const qs = buildFilterQueryString(params);
  return apiGet<ExploreStoreFilterResponse>(
    `${API_ENDPOINTS.exploreStore.productFilter}${qs}`,
    {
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

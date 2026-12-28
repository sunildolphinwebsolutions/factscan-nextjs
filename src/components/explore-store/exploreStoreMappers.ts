import type {
  ExploreStoreFilterParams,
  ExploreStoreFilterProductItem,
  ExploreStoreProductDetailResponse,
} from "@/types/exploreStore";
import type {
  HealthGrade,
  ProductFilterState,
  StoreCategory,
  StoreProduct,
} from "./types";

const SORT_TO_API: Record<string, string> = {
  "grade-asc": "asc_grade",
  "grade-desc": "desc_grade",
  "most-scanned": "most_scanned",
  "name-asc": "asc_name",
  "name-desc": "desc_name",
};

const NUTRITION_TO_API: Record<string, string> = {
  hp: "high_protein",
  hf: "high_fiber",
  ls: "low_sugar",
  lf: "low_fat",
  lna: "low_sodium",
};

export function mapFiltersToApiParams(
  filters: ProductFilterState,
  categoryId?: number,
  categoryLevel = 1,
  page = 1
): ExploreStoreFilterParams {
  const categoryParams: Partial<ExploreStoreFilterParams> = {};
  if (categoryId !== undefined) {
    if (categoryLevel === 1) categoryParams.category_level_1 = [categoryId];
    else if (categoryLevel === 2)
      categoryParams.category_level_2 = [categoryId];
    else if (categoryLevel === 3)
      categoryParams.category_level_3 = [categoryId];
    else if (categoryLevel === 4)
      categoryParams.category_level_4 = [categoryId];
  }

  return {
    search: filters.query.trim() || undefined,
    sort_by: SORT_TO_API[filters.sortBy] ?? "asc_grade",
    ...categoryParams,
    grade: filters.grades.length > 0 ? filters.grades : undefined,
    diet: filters.diet
      ? [filters.diet === "veg" ? "vg" : filters.diet]
      : undefined,
    nutrition:
      filters.nutrition && filters.nutrition.length > 0
        ? filters.nutrition.map((n) => NUTRITION_TO_API[n] ?? n)
        : undefined,
    allergies:
      filters.allergens && filters.allergens.length > 0
        ? filters.allergens
        : undefined,
    min_score: filters.scoreMin > 0 ? filters.scoreMin : undefined,
    max_score: filters.scoreMax < 100 ? filters.scoreMax : undefined,
    page,
  };
}

const NGROK_HOST_RE = /^https?:\/\/[^/]*\.ngrok(?:-free)?\.(?:app|dev|io)(\/.*)$/i;

/**
 * Rewrite ngrok-hosted asset URLs to go through `/api/proxy/...` so the proxy
 * attaches `ngrok-skip-browser-warning: true` and avoids browser interstitials.
 */
export function normalizeStoreImageUrl(url?: string | null): string {
  if (!url) return "";
  const match = url.match(NGROK_HOST_RE);
  if (match) {
    return `/api/proxy${match[1]}`;
  }
  return url;
}

export function mapApiProductToStoreProduct(
  item: ExploreStoreFilterProductItem
): StoreProduct {
  const grade = (["A", "B", "C", "D", "E"].includes(item.grade)
    ? item.grade
    : "C") as HealthGrade;

  return {
    id: String(item.id),
    name: item.name,
    brand: item.brand,
    category: (item.categories?.level_1 ??
      "Snacks & Bars") as Exclude<StoreCategory, "All">,
    grade,
    score: item.score,
    images: item.image ? [normalizeStoreImageUrl(item.image)] : [],
    weight: item.weight ?? "",
    verdict: item.quality ?? "",
    warnings: [],
    positives: [],
    tags: (item.tags ?? []) as StoreProduct["tags"],
    nutritionPer100g: {
      energyKcal: item.nutrition?.is_energy ?? 0,
      proteinG: item.nutrition?.is_protein ?? 0,
      sugarG: item.nutrition?.is_sugar ?? 0,
      fibreG: item.nutrition?.is_dietary_fiber ?? 0,
      sodiumMg: item.nutrition?.is_sodium ?? 0,
      satFatG: item.nutrition?.is_saturated_fat ?? 0,
    },
  } as unknown as StoreProduct;
}

export function mapApiProductDetailToStoreProduct(
  detail: ExploreStoreProductDetailResponse
): StoreProduct {
  const { product: item, highlights } = detail;
  const grade = (["A", "B", "C", "D", "E"].includes(item.grade)
    ? item.grade
    : "C") as HealthGrade;

  const nutrientMap: Record<string, number> = {};
  highlights?.nutrition?.items?.forEach((n) => {
    nutrientMap[n.key] = n.weightage;
  });

  const validLargeImages = (item.large_images ?? [])
    .filter((img) => img && !img.includes("no_product_image"))
    .map(normalizeStoreImageUrl)
    .filter(Boolean);
  const validMediumImages = (item.medium_images ?? [])
    .filter((img) => img && !img.includes("no_product_image"))
    .map(normalizeStoreImageUrl)
    .filter(Boolean);

  return {
    id: String(item.id),
    name: item.name,
    brand: item.brand,
    category: (item.categories?.level_1 ??
      "Snacks & Bars") as Exclude<StoreCategory, "All">,
    grade,
    score: item.score,
    images:
      validLargeImages.length > 0
        ? validLargeImages
        : validMediumImages.length > 0
          ? validMediumImages
          : item.image && !item.image.includes("no_product_image")
            ? [normalizeStoreImageUrl(item.image)]
            : [],
    weight: item.weight ?? "",
    verdict: item.quality ?? "",
    warnings: [],
    positives: highlights?.positives?.items?.map((p) => p.label) ?? [],
    tags: (item.tags ?? []) as StoreProduct["tags"],
    nutritionPer100g: {
      energyKcal: nutrientMap.is_energy ?? 0,
      proteinG: nutrientMap.is_protein ?? 0,
      sugarG: nutrientMap.is_sugar ?? 0,
      fibreG: nutrientMap.is_dietary_fiber ?? 0,
      sodiumMg: nutrientMap.is_sodium ?? 0,
      satFatG: nutrientMap.is_saturated_fat ?? 0,
    },
  } as unknown as StoreProduct;
}

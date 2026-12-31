import { API_ENDPOINTS, toProxiedImageUrl } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import type {
  ExploreStoreFilterParams,
  ExploreStoreFilterProductItem,
  ExploreStoreMostScannedProduct,
  ExploreStoreProductDetailResponse,
} from "@/types/exploreStore";
import type { RankedScannedProduct } from "./storeService";
import type {
  AllergenKey,
  DietFilter,
  HealthGrade,
  NutritionKey,
  ProductFilterState,
  ScoreVerdict,
  StoreProduct,
  StoreSortOption,
} from "./types";

const HEALTH_GRADES: readonly HealthGrade[] = ["A", "B", "C", "D", "E"];
const DEFAULT_GRADE: HealthGrade = "C";
const DEFAULT_CATEGORY: StoreProduct["category"] = "Snacks & Bars";
const NO_IMAGE_MARKER = "no_product_image";

/** Used only when the API sends no `quality` text. */
const VERDICT_BY_GRADE: Record<HealthGrade, ScoreVerdict> = {
  A: "Excellent",
  B: "Good",
  C: "Moderate",
  D: "Low",
  E: "Poor",
};

/** Best grade first ("Grade A–E") is `asc_grade` on the API. */
const DEFAULT_API_SORT = "asc_grade";

/** `price-asc` is missing on purpose: the API has no price sort. */
const SORT_TO_API: Partial<Record<StoreSortOption, string>> = {
  "score-desc": DEFAULT_API_SORT,
  "score-asc": "desc_grade",
  "most-scanned": "most_scanned",
  "name-asc": "asc_name",
  "name-desc": "desc_name",
};

const NUTRITION_TO_API: Record<NutritionKey, string> = {
  hp: "high_protein",
  hf: "high_fiber",
  ls: "low_sugar",
  lf: "low_fat",
  lna: "low_sodium",
};

const DIET_TO_API: Record<Exclude<DietFilter, "">, string> = {
  veg: "vg",
  nonveg: "nvg",
};

/** The API ignores names it does not know, so these must match its own list. */
const ALLERGEN_TO_API: Record<AllergenKey, string> = {
  milk: "Milk",
  egg: "Eggs",
  fish: "Fish",
  gluten: "Gluten",
  peanut: "Peanuts",
  treenut: "Tree Nuts",
  soy: "Soy",
  sesame: "Sesame Seeds",
};

/** Nutrient names used in banner links. */
const BANNER_NUTRIENT_TO_KEY: Record<string, NutritionKey> = {
  is_protein: "hp",
  is_dietary_fiber: "hf",
  is_sugar: "ls",
  is_total_fat: "lf",
  is_sodium: "lna",
};

export type BannerLink =
  | { kind: "external" | "internal"; href: string }
  | {
      kind: "filters";
      filters: Pick<ProductFilterState, "query" | "grades" | "nutrition">;
    };

/**
 * Banner links are written for the API / app: product filter links are API
 * URLs and `/pro` is not a page here. Turn them into what this site can open.
 */
export function resolveBannerLink(ctaUrl: string): BannerLink {
  if (/^https?:\/\//i.test(ctaUrl)) return { kind: "external", href: ctaUrl };
  const [path, search = ""] = ctaUrl.split("?");

  if (path === API_ENDPOINTS.exploreStore.productFilter) {
    const params = new URLSearchParams(search);
    return {
      kind: "filters",
      filters: {
        query: params.get("search") ?? "",
        grades: HEALTH_GRADES.filter((grade) =>
          params.getAll("grade[]").includes(grade),
        ),
        nutrition: params
          .getAll("nutrients[]")
          .map((name) => BANNER_NUTRIENT_TO_KEY[name])
          .filter(Boolean),
      },
    };
  }

  return {
    kind: "internal",
    href: path === "/pro" ? ROUTES.subscription : ctaUrl,
  };
}

export function mapFiltersToApiParams(
  filters: ProductFilterState,
  categoryId?: number,
  categoryLevel = 1,
  page = 1,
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
    sort_by: SORT_TO_API[filters.sortBy] ?? DEFAULT_API_SORT,
    ...categoryParams,
    grade: filters.grades.length > 0 ? filters.grades : undefined,
    diet: filters.diet ? [DIET_TO_API[filters.diet]] : undefined,
    nutrition:
      filters.nutrition && filters.nutrition.length > 0
        ? filters.nutrition.map((n) => NUTRITION_TO_API[n])
        : undefined,
    allergies:
      filters.allergens && filters.allergens.length > 0
        ? filters.allergens.map((key) => ALLERGEN_TO_API[key])
        : undefined,
    min_score: filters.scoreMin > 0 ? filters.scoreMin : undefined,
    max_score: filters.scoreMax < 100 ? filters.scoreMax : undefined,
    page,
  };
}

/** Image URL the browser can load (see `toProxiedImageUrl`); `""` when missing. */
export function normalizeStoreImageUrl(url?: string | null): string {
  return url ? toProxiedImageUrl(url) : "";
}

/** Usable image URLs only: drops empty values and the backend's "no image" file. */
function toStoreImages(urls: Array<string | null | undefined>): string[] {
  return urls
    .filter((url) => url && !url.includes(NO_IMAGE_MARKER))
    .map(normalizeStoreImageUrl);
}

function toHealthGrade(grade?: string | null): HealthGrade {
  const upper = grade?.toUpperCase();
  return HEALTH_GRADES.find((item) => item === upper) ?? DEFAULT_GRADE;
}

interface ApiProductSummary {
  id: number;
  name: string;
  brand: string;
  weight: string | null;
  score: number | null;
  grade: string | null;
  quality: string | null;
  tags?: string[];
  categories?: { level_1?: string | null };
  /** Not sent for most-scanned products. */
  diet?: { value: string } | null;
}

/** `vg` and `vgn` (vegan) are both veg. */
function toDietMark(diet: ApiProductSummary["diet"]): StoreProduct["dietMark"] {
  if (!diet) return null;
  return diet.value === DIET_TO_API.nonveg ? "nonveg" : "veg";
}

/**
 * Fields shared by every API product. Values the API does not send (price,
 * pack colours, scan count) get neutral defaults so the result is always a
 * complete `StoreProduct`.
 */
function toBaseStoreProduct(item: ApiProductSummary): StoreProduct {
  const grade = toHealthGrade(item.grade);
  return {
    id: String(item.id),
    name: item.name,
    brand: item.brand,
    weight: item.weight ?? "",
    category: (item.categories?.level_1 ??
      DEFAULT_CATEGORY) as StoreProduct["category"],
    score: item.score ?? 0,
    grade,
    verdict: (item.quality ??
      VERDICT_BY_GRADE[grade]) as StoreProduct["verdict"],
    tags: (item.tags ?? []) as StoreProduct["tags"],
    warnings: [],
    positives: [],
    scanCount: 0,
    price: 0,
    packBg: "#F4F7F5",
    packAccent: "#00843A",
    packTextColor: "#14261B",
    images: [],
    isUnscored: item.score === null || item.grade === null,
    dietMark: toDietMark(item.diet),
    nutritionPer100g: toNutritionPer100g({}),
  };
}

function toNutritionPer100g(
  values: Record<string, number | undefined>,
): StoreProduct["nutritionPer100g"] {
  return {
    energyKcal: values.is_energy ?? 0,
    proteinG: values.is_protein ?? 0,
    sugarG: values.is_sugar ?? 0,
    fibreG: values.is_dietary_fiber ?? 0,
    sodiumMg: values.is_sodium ?? 0,
    satFatG: values.is_saturated_fat ?? 0,
  };
}

export function mapApiProductToStoreProduct(
  item: ExploreStoreFilterProductItem,
): StoreProduct {
  return {
    ...toBaseStoreProduct(item),
    images: toStoreImages([item.image]),
    nutritionPer100g: toNutritionPer100g(item.nutrition ?? {}),
  };
}

export function mapApiMostScannedToRanked(
  item: ExploreStoreMostScannedProduct,
): RankedScannedProduct {
  return {
    product: {
      ...toBaseStoreProduct(item),
      images: toStoreImages([item.image]),
      scanCount: item.scan_count,
    },
    rank: item.rank,
    scans: item.scan_count,
    trendPercent: item.growth_percent ?? 0,
  };
}

function extractFoplWarnings(foplWarning: unknown): string[] {
  if (!foplWarning) return [];
  if (Array.isArray(foplWarning)) {
    return foplWarning
      .map((entry) => {
        if (typeof entry === "string") return entry.trim();
        if (entry && typeof entry === "object") {
          const obj = entry as Record<string, unknown>;
          const val = obj.label ?? obj.name ?? obj.title ?? obj.text;
          return typeof val === "string" ? val.trim() : "";
        }
        return "";
      })
      .filter(Boolean);
  }
  if (typeof foplWarning === "object") {
    const obj = foplWarning as Record<string, unknown>;
    if (Array.isArray(obj.items)) return extractFoplWarnings(obj.items);
    if (Array.isArray(obj.warnings)) return extractFoplWarnings(obj.warnings);
  }
  return [];
}

export function mapApiProductDetailToStoreProduct(
  detail: ExploreStoreProductDetailResponse,
): StoreProduct {
  const { product: item, highlights } = detail;
  // Rows locked for non-premium users have scrambled text as their weightage.
  const nutrients: Record<string, number> = {};
  for (const { key, weightage } of highlights?.nutrition?.items ?? []) {
    if (typeof weightage === "number") nutrients[key] = weightage;
  }
  // Best available size: large, then medium, then the single list image.
  const images =
    [item.large_images ?? [], item.medium_images ?? [], [item.image]]
      .map(toStoreImages)
      .find((list) => list.length > 0) ?? [];

  return {
    ...toBaseStoreProduct(item),
    brandId: item.brand_id || undefined,
    images,
    warnings: extractFoplWarnings(detail.fopl_warning),
    positives: highlights?.positives?.items?.map((p) => p.label) ?? [],
    nutritionPer100g: toNutritionPer100g(nutrients),
    isPremium: Boolean(detail.is_premium),
    highlights,
    processingLevel:
      item.processing_level &&
      !["none", "n/a", "na", "null"].includes(
        item.processing_level.trim().toLowerCase(),
      )
        ? item.processing_level.trim()
        : undefined,
  };
}

import {
  BRAND_LEADERBOARD,
  CATEGORY_OVERVIEW_ITEMS,
  CITY_TRENDING_DATA,
  MOCK_STORE_PRODUCTS,
  POPULAR_SWAPS,
  SHOPPER_CHECK_ITEMS,
  STORE_CATEGORIES,
  STORE_COLLECTIONS,
  STORE_STATS,
} from "./mockData";
import {
  HealthGrade,
  ProductFilterState,
  StoreCategory,
  StoreProduct,
} from "./types";

export interface GradeMeta {
  grade: HealthGrade;
  bgColor: string;
  textColor: string;
  dotColor: string;
  borderColor: string;
  label: string;
}

const GRADE_META_MAP: Record<HealthGrade, GradeMeta> = {
  A: {
    grade: "A",
    bgColor: "#007A37",
    textColor: "#FFFFFF",
    dotColor: "#00A859",
    borderColor: "#22C55E",
    label: "Excellent",
  },
  B: {
    grade: "B",
    bgColor: "#65A30D",
    textColor: "#FFFFFF",
    dotColor: "#84CC16",
    borderColor: "#84CC16",
    label: "Good",
  },
  C: {
    grade: "C",
    bgColor: "#CA8A04",
    textColor: "#FFFFFF",
    dotColor: "#EAB308",
    borderColor: "#EAB308",
    label: "Moderate",
  },
  D: {
    grade: "D",
    bgColor: "#EA580C",
    textColor: "#FFFFFF",
    dotColor: "#F97316",
    borderColor: "#F97316",
    label: "Low",
  },
  E: {
    grade: "E",
    bgColor: "#DC2626",
    textColor: "#FFFFFF",
    dotColor: "#DC2626",
    borderColor: "#DC2626",
    label: "Poor",
  },
};

export function getGradeMeta(grade: HealthGrade): GradeMeta {
  return GRADE_META_MAP[grade];
}

export function canShowBuyLinks(grade: HealthGrade): boolean {
  return grade === "A" || grade === "B";
}

export function getStoreHighlights(): {
  topPick: StoreProduct;
  mostScannedWarning: StoreProduct;
} {
  const topPick =
    MOCK_STORE_PRODUCTS.find((p) => p.isTopPick) ?? MOCK_STORE_PRODUCTS[0];
  const mostScannedWarning =
    MOCK_STORE_PRODUCTS.find((p) => p.isMostScannedWarning) ??
    MOCK_STORE_PRODUCTS[1];
  return { topPick, mostScannedWarning };
}

export function getStoreStats() {
  return STORE_STATS;
}

export function getCategoryOverviewItems() {
  return CATEGORY_OVERVIEW_ITEMS;
}

export function getStoreCollections() {
  return STORE_COLLECTIONS;
}

export function getBestAndWorstProducts() {
  const sortedDesc = [...MOCK_STORE_PRODUCTS].sort((a, b) => b.score - a.score);
  const sortedAsc = [...MOCK_STORE_PRODUCTS].sort((a, b) => a.score - b.score);
  return {
    healthiest: sortedDesc.slice(0, 5),
    lowScorers: sortedAsc.slice(0, 5),
  };
}

export function getBrandLeaderboard() {
  return [...BRAND_LEADERBOARD].sort((a, b) => b.avgScore - a.avgScore);
}

export function getPopularSwaps() {
  return POPULAR_SWAPS.map((swap) => ({
    ...swap,
    fromProduct: getProductById(swap.fromProductId),
    toProduct: getProductById(swap.toProductId),
  })).filter(
    (
      item
    ): item is {
      id: string;
      fromProductId: string;
      toProductId: string;
      switchedPercent: number;
      fromProduct: StoreProduct;
      toProduct: StoreProduct;
    } => Boolean(item.fromProduct && item.toProduct)
  );
}

export function getShopperCheckItems() {
  return SHOPPER_CHECK_ITEMS;
}

export function getScoreBarColor(score: number): string {
  if (score >= 70) return "#65A30D";
  if (score >= 45) return "#D9A404";
  return "#EA580C";
}

export function getProductById(id?: string): StoreProduct | undefined {
  if (!id) return undefined;
  return MOCK_STORE_PRODUCTS.find((p) => p.id === id);
}

export function getAllStoreProducts(): StoreProduct[] {
  return MOCK_STORE_PRODUCTS;
}

export function getRelatedProducts(
  product: StoreProduct,
  limit = 4
): StoreProduct[] {
  return MOCK_STORE_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  )
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getTrendingCities(): string[] {
  return CITY_TRENDING_DATA.map((c) => c.city);
}

export function getTrendingInCity(city: string) {
  const entry =
    CITY_TRENDING_DATA.find((c) => c.city === city) ?? CITY_TRENDING_DATA[0];

  const rankedItems = entry.items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      return {
        product,
        trendPercent: item.trendPercent,
      };
    })
    .filter(
      (entryItem): entryItem is { product: StoreProduct; trendPercent: number } =>
        Boolean(entryItem)
    );

  return {
    city: entry.city,
    landmarkImage: entry.landmarkImage,
    metrics: entry.metrics,
    rankedItems,
  };
}

export function getCategoryCounts(): {
  category: StoreCategory;
  label: string;
  count: number;
}[] {
  return STORE_CATEGORIES.map((category) => ({
    category,
    label: category === "All" ? "All categories" : category,
    count:
      category === "All"
        ? MOCK_STORE_PRODUCTS.length
        : MOCK_STORE_PRODUCTS.filter((p) => p.category === category).length,
  }));
}

export function filterStoreProducts(params: ProductFilterState): StoreProduct[] {
  const q = params.query.trim().toLowerCase();

  const filtered = MOCK_STORE_PRODUCTS.filter((product) => {
    if (params.tag !== "all" && !product.tags.includes(params.tag)) {
      return false;
    }
    if (params.category !== "All" && product.category !== params.category) {
      return false;
    }
    if (
      params.grades.length > 0 &&
      !params.grades.includes(product.grade)
    ) {
      return false;
    }
    if (params.swadeshiOnly && !product.isSwadeshi) {
      return false;
    }
    if (params.noWarningsOnly && product.warnings.length > 0) {
      return false;
    }
    if (params.noPalmOilOnly && !product.noPalmOil) {
      return false;
    }
    if (params.milletOnly && !product.tags.includes("millet-picks")) {
      return false;
    }
    if (params.priceFilter === "under-100" && product.price >= 100) {
      return false;
    }
    if (params.priceFilter === "under-200" && product.price >= 200) {
      return false;
    }
    if (q.length > 0) {
      const searchable = [
        product.name,
        product.brand,
        product.category,
        ...product.tags,
        ...product.positives,
      ]
        .join(" ")
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (params.sortBy) {
      case "score-desc":
        return b.score - a.score;
      case "score-asc":
        return a.score - b.score;
      case "most-scanned":
        return b.scanCount - a.scanCount;
      case "price-asc":
        return a.price - b.price;
      default:
        return 0;
    }
  });
}


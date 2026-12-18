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
  AllergenKey,
  HealthGrade,
  NutritionKey,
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
    bgColor: "#00A651",
    textColor: "#FFFFFF",
    dotColor: "#00A651",
    borderColor: "#22C55E",
    label: "Excellent",
  },
  B: {
    grade: "B",
    bgColor: "#7CC243",
    textColor: "#FFFFFF",
    dotColor: "#7CC243",
    borderColor: "#7CC243",
    label: "Good",
  },
  C: {
    grade: "C",
    bgColor: "#E6B800",
    textColor: "#FFFFFF",
    dotColor: "#E6B800",
    borderColor: "#E6B800",
    label: "Moderate",
  },
  D: {
    grade: "D",
    bgColor: "#F58220",
    textColor: "#FFFFFF",
    dotColor: "#F58220",
    borderColor: "#F58220",
    label: "Low",
  },
  E: {
    grade: "E",
    bgColor: "#E3262B",
    textColor: "#FFFFFF",
    dotColor: "#E3262B",
    borderColor: "#E3262B",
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
  const sameCategory = MOCK_STORE_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).sort((a, b) => b.score - a.score);

  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }

  const others = MOCK_STORE_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category
  ).sort((a, b) => b.score - a.score);

  return [...sameCategory, ...others].slice(0, limit);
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

function matchesNutrition(product: StoreProduct, key: NutritionKey): boolean {
  const n = product.nutritionPer100g;
  switch (key) {
    case "hp":
      return n.proteinG >= 10 || product.tags.includes("high-protein");
    case "hf":
      return n.fibreG >= 5 || product.tags.includes("high-fibre");
    case "ls":
      return n.sugarG <= 5 || product.tags.includes("low-sugar");
    case "lf":
      return n.satFatG <= 3;
    case "lna":
      return n.sodiumMg <= 140 || product.tags.includes("bp-conscious");
    default:
      return true;
  }
}

function hasAllergen(product: StoreProduct, allergen: AllergenKey): boolean {
  const text = [
    product.name,
    product.category,
    ...product.positives,
    ...product.warnings,
  ]
    .join(" ")
    .toLowerCase();

  switch (allergen) {
    case "milk":
      return (
        product.category === "Dairy & Curd" ||
        /\b(milk|curd|paneer|butter|cheese|whey|cream|dairy)\b/.test(text)
      );
    case "egg":
      return /\b(egg)\b/.test(text);
    case "fish":
      return /\b(fish|tuna|salmon)\b/.test(text);
    case "gluten":
      return (
        /\b(wheat|maida|oats|barley|noodles|biscuit|wafer|cookie)\b/.test(text) ||
        product.category === "Biscuits & Cookies" ||
        product.category === "Noodles & Meals"
      );
    case "peanut":
      return /\b(peanut)\b/.test(text);
    case "treenut":
      return /\b(almond|cashew|walnut|pistachio|hazelnut)\b/.test(text);
    case "soy":
      return /\b(soy|soya)\b/.test(text);
    case "sesame":
      return /\b(sesame|til)\b/.test(text);
    default:
      return false;
  }
}

export function filterStoreProducts(
  params: ProductFilterState,
  options?: { skipScoreRange?: boolean }
): StoreProduct[] {
  const q = params.query.trim().toLowerCase();
  const sMin = params.scoreMin ?? 0;
  const sMax = params.scoreMax ?? 100;
  const diet = params.diet ?? "";
  const nutrition = params.nutrition ?? [];
  const allergens = params.allergens ?? [];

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
    if (diet === "nonveg") {
      // All current catalog products are vegetarian packaged foods
      return false;
    }
    if (!options?.skipScoreRange && (product.score < sMin || product.score > sMax)) {
      return false;
    }
    for (const nk of nutrition) {
      if (!matchesNutrition(product, nk)) return false;
    }
    for (const ak of allergens) {
      if (hasAllergen(product, ak)) return false;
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
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "name-desc":
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function getPreviousMonthLabel(): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatScanCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

export function computeScanTrend(label: string, index: number): number {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = (hash * 31 + label.charCodeAt(i)) % 997;
  }
  let val = (hash % 34) - 6;
  if (index < 3 && val < 4) {
    val += 12;
  }
  return val === 0 ? 3 : val;
}

export interface RankedScannedProduct {
  product: StoreProduct;
  rank: number;
  scans: number;
  trendPercent: number;
}

export function getMostScannedProducts(limit = 10): RankedScannedProduct[] {
  return [...MOCK_STORE_PRODUCTS]
    .sort((a, b) => b.scanCount - a.scanCount)
    .slice(0, limit)
    .map((product, index) => ({
      product,
      rank: index + 1,
      scans: Math.round(product.scanCount * 1.35),
      trendPercent: computeScanTrend(product.name, index),
    }));
}

export interface RankedScannedCategory {
  category: Exclude<StoreCategory, "All">;
  rank: number;
  itemCount: number;
  scans: number;
  trendPercent: number;
  representativeProduct: StoreProduct;
}

export function getTopScannedCategories(limit = 10): RankedScannedCategory[] {
  const categories = STORE_CATEGORIES.filter(
    (c): c is Exclude<StoreCategory, "All"> => c !== "All"
  );

  const aggregated = categories
    .map((category) => {
      const items = MOCK_STORE_PRODUCTS.filter((p) => p.category === category);
      const totalScan = items.reduce((acc, p) => acc + p.scanCount, 0);
      const best = [...items].sort((a, b) => b.score - a.score)[0];
      return {
        category,
        itemCount: items.length,
        scans: Math.round(totalScan * 1.35),
        representativeProduct: best ?? MOCK_STORE_PRODUCTS[0],
      };
    })
    .filter((entry) => entry.itemCount > 0)
    .sort((a, b) => b.scans - a.scans)
    .slice(0, limit);

  return aggregated.map((entry, index) => ({
    ...entry,
    rank: index + 1,
    trendPercent: computeScanTrend(entry.category, index),
  }));
}

const PRODUCT_IMAGE_OVERRIDES: Record<string, string> = {
  "yogabar-blueberry-bar": "/images/51jz+l8ve3L._SL1080_.jpg",
  "myfitness-choco-peanut-butter": "/images/61b+Op2zquL._SL1080_.jpg",
  "protein-bar-cocoa": "/images/51jz+l8ve3L._SL1080_.jpg",
  "ragi-oat-crunch": "/images/61rrIhK0vNL._SL1500_.jpg",
  "millet-muesli-no-sugar": "/images/61rrIhK0vNL._SL1500_.jpg",
  "peanut-butter-unsweetened": "/images/61b+Op2zquL._SL1080_.jpg",
  "rolled-oats-1kg": "/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp",
  "milk-choco-crispy": "/images/brands-logo/images (1).jpeg",
  "jowar-puff-masala": "/images/51jz+l8ve3L._SL1080_.jpg",
};

const CATEGORY_DEFAULT_IMAGES: Record<Exclude<StoreCategory, "All">, string> = {
  "Breakfast & Oats": "/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp",
  "Biscuits & Cookies": "/images/categories/image.png",
  "Snacks & Bars": "/images/categories/366e5b7d-2028-4935-b9f1-75bfa085c3d7.webp",
  "Beverages & Juices": "/images/categories/42360a5c-b732-4979-8a9b-4e6af192b6d9.webp",
  "Dairy & Curd": "/images/categories/474e6e58-1894-4378-86f1-168cc7266d1a.webp",
  "Noodles & Meals": "/images/categories/3b0ce887-3b38-4450-b7da-9da0ad8b799d.webp",
  "Spreads & Butters": "/images/61b+Op2zquL._SL1080_.jpg",
  "Chocolates & Sweets": "/images/categories/image copy.png",
  "Herbs & Spices": "/images/categories/38047553-95f3-47c6-a1ff-4794e1227d3a.webp",
  "Frozen & Quick Bites": "/images/categories/366e5b7d-2028-4935-b9f1-75bfa085c3d7.webp",
};

export function getProductImage(product: StoreProduct): string {
  return (
    product.images?.[0] ??
    PRODUCT_IMAGE_OVERRIDES[product.id] ??
    CATEGORY_DEFAULT_IMAGES[product.category] ??
    "/images/51xH3fQ6DqL._SL1000_.jpg"
  );
}

export function getProductImages(product: StoreProduct): string[] {
  if (product.images && product.images.length > 0) {
    return product.images;
  }
  return [getProductImage(product)];
}



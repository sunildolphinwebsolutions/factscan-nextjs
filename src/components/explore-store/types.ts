export type HealthGrade = "A" | "B" | "C" | "D" | "E";

export type ScoreVerdict =
  | "Excellent"
  | "Good"
  | "Moderate"
  | "Low"
  | "Poor";

export type StoreFilterTag =
  | "all"
  | "high-protein"
  | "low-sugar"
  | "high-fibre"
  | "millet-picks"
  | "diabetes-conscious"
  | "bp-conscious"
  | "weight-management"
  | "kids-tiffin";

import type { ExploreStoreProductDetailResponse } from "@/types/exploreStore";

export type StoreCategory =
  | "All"
  | "Breakfast & Oats"
  | "Biscuits & Cookies"
  | "Snacks & Bars"
  | "Beverages & Juices"
  | "Dairy & Curd"
  | "Noodles & Meals"
  | "Spreads & Butters"
  | "Chocolates & Sweets"
  | "Herbs & Spices"
  | "Frozen & Quick Bites";

export type StoreSortOption =
  | "score-desc"
  | "score-asc"
  | "most-scanned"
  | "price-asc"
  | "name-asc"
  | "name-desc";

export type PriceFilter = "any" | "under-100" | "under-200";

export type DietFilter = "" | "veg" | "nonveg";

export type NutritionKey = "hp" | "hf" | "ls" | "lf" | "lna";

export type AllergenKey =
  | "milk"
  | "egg"
  | "fish"
  | "gluten"
  | "peanut"
  | "treenut"
  | "soy"
  | "sesame";

export interface ProductFilterState {
  query: string;
  tag: StoreFilterTag;
  category: StoreCategory;
  grades: HealthGrade[];
  diet: DietFilter;
  scoreMin: number;
  scoreMax: number;
  nutrition: NutritionKey[];
  allergens: AllergenKey[];
  swadeshiOnly: boolean;
  noWarningsOnly: boolean;
  noPalmOilOnly: boolean;
  milletOnly: boolean;
  priceFilter: PriceFilter;
  sortBy: StoreSortOption;
}

export interface BuyPlatformLink {
  platform: "Blinkit" | "Zepto" | "BigBasket" | "Amazon";
  url: string;
  price: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  brand: string;
  /** Known only from the product detail API; needed to link to the brand. */
  brandId?: number;
  weight: string;
  category: Exclude<StoreCategory, "All">;
  score: number;
  grade: HealthGrade;
  verdict: ScoreVerdict;
  tags: Exclude<StoreFilterTag, "all">[];
  warnings: string[];
  positives: string[];
  scanCount: number;
  price: number;
  packBg: string;
  packAccent: string;
  packTextColor: string;
  isTopPick?: boolean;
  isMostScannedWarning?: boolean;
  images?: string[];
  isSponsored?: boolean;
  isSwadeshi?: boolean;
  noPalmOil?: boolean;
  nutritionPer100g: {
    energyKcal: number;
    proteinG: number;
    sugarG: number;
    fibreG: number;
    sodiumMg: number;
    satFatG: number;
  };
  buyLinks?: BuyPlatformLink[];
  betterAlternativeId?: string;
  /** Not rated yet: `score`, `grade` and `verdict` are placeholders, do not show them. */
  isUnscored?: boolean;
  /** `null` when the API sends no diet; left out for mock products (all veg). */
  dietMark?: "veg" | "nonveg" | null;
  /** Whether the current user has premium access for full highlights. */
  isPremium?: boolean;
  /** Raw highlights from the product detail API. */
  highlights?: ExploreStoreProductDetailResponse["highlights"];
  /** Processing level string from the product detail API (e.g. "Processed foods"). */
  processingLevel?: string;
}

export interface StoreFilterOption {
  id: StoreFilterTag;
  label: string;
  icon: string;
}

export interface StoreStatItem {
  value: string;
  label: string;
}

export interface CityTrendingMetric {
  iconType: "trend" | "cart" | "star" | "grid";
  value: string;
  label: string;
  bgClass: string;
  borderClass: string;
  iconColor: string;
}

export interface CityTrendingProductEntry {
  productId: string;
  trendPercent: number;
}

export interface CityTrendingConfig {
  city: string;
  landmarkImage: string;
  metrics: CityTrendingMetric[];
  items: CityTrendingProductEntry[];
}

export type StoreSubTab =
  | "categories"
  | "trending"
  | "all-products"
  | "insights";

export interface CategoryOverviewItem {
  id: string;
  name: string;
  icon: string;
  productCount: number;
  avgScore: number;
}

export interface StoreCollectionItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: string;
  gradientClass: string;
  filterTag?: StoreFilterTag;
}

export type InsightTabId =
  | "best-worst"
  | "category-health"
  | "brand-leaderboard"
  | "popular-swaps"
  | "what-people-check";

export interface BrandLeaderboardItem {
  id: string;
  initials: string;
  name: string;
  productCount: number;
  avgScore: number;
  badgeBg: string;
}

export interface PopularSwapItem {
  id: string;
  fromProductId: string;
  toProductId: string;
  switchedPercent: number;
}

export interface ShopperCheckItem {
  id: string;
  icon: string;
  label: string;
  percent: number;
}


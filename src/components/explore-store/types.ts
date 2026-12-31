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

export type PriceFilter = "any" | "under-100" | "under-200";

export interface ProductFilterState {
  query: string;
  tag: StoreFilterTag;
  category: StoreCategory;
  /** Grade values from the API (e.g. "A"). */
  grades: string[];
  /** A diet value from the API (e.g. "vg"); `""` for any diet. */
  diet: string;
  /** `null` for no limit; products without a score are then included. */
  scoreMin: number | null;
  scoreMax: number | null;
  /** Nutrition values from the API (e.g. "high_protein"). */
  nutrition: string[];
  /** Allergy values from the API (e.g. "Tree Nuts"); products with them are hidden. */
  allergens: string[];
  swadeshiOnly: boolean;
  noWarningsOnly: boolean;
  noPalmOilOnly: boolean;
  milletOnly: boolean;
  priceFilter: PriceFilter;
  /** A sorting value from the API (e.g. "asc_grade"). */
  sortBy: string;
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
  buyNow?: {
    isBuyNow: boolean;
    links: Array<{
      key: string;
      link: string;
      name: string;
      iconUrl?: string;
    }>;
  };
  betterAlternativeId?: string;
  /** Not rated yet: `score`, `grade` and `verdict` are placeholders, do not show them. */
  isUnscored?: boolean;
  /** `null` when the API sends no diet; left out for mock products (all veg). */
  dietMark?: "veg" | "nonveg" | null;
  barcode?: string;
  faq?: ExploreStoreProductDetailResponse["faq"];
  recommendedProducts?: StoreProduct[];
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

export type StoreSubTab =
  | "categories"
  | "trending"
  | "all-products"
  | "insights";

export interface StoreCollectionItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: string;
  gradientClass: string;
  filterTag?: StoreFilterTag;
}


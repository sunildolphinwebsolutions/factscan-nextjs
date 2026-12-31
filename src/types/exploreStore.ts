// GET /api/web/explore-store

export interface ExploreStoreBanner {
  id: number;
  badge: string;
  title: string;
  description: string;
  cta_text: string;
  cta_url: string;
  image: string;
}

export interface ExploreStoreFeaturedCategory {
  id: number;
  name: string;
  level: number;
  product_count: number;
  image: string;
}

export interface ExploreStoreMostScannedCategory {
  rank: number;
  id: number;
  name: string;
  level: number;
  product_count: number;
  scan_count: number;
  image: string;
}

export interface ExploreStoreMostScannedProduct {
  rank: number;
  id: number;
  name: string;
  barcode: string;
  brand: string;
  image: string | null;
  weight: string | null;
  score: number | null;
  grade: string | null;
  quality: string | null;
  scan_count: number;
  growth_percent: number | null;
}

export interface ExploreStoreData {
  banners: ExploreStoreBanner[];
  featured_categories: ExploreStoreFeaturedCategory[];
  most_scanned_last_month: ExploreStoreMostScannedProduct[];
  most_scanned_categories: ExploreStoreMostScannedCategory[];
}

// GET /api/web/explore-store/product/filter

export interface ExploreStoreFilterParams {
  search?: string;
  sort_by?: string;
  category_level_1?: number[];
  category_level_2?: number[];
  category_level_3?: number[];
  category_level_4?: number[];
  grade?: string[];
  nutrition?: string[];
  allergies?: string[];
  diet?: string[];
  min_score?: number;
  max_score?: number;
  page?: number;
  per_page?: number;
}

export interface ExploreStoreFilterCategoryNode {
  id: number;
  name: string;
  level: number;
  product_count: number;
  /** Sent only for the categories on the path of the requested one. */
  children?: ExploreStoreFilterCategoryNode[];
}

export interface ExploreStoreFilterOption {
  value: string;
  label: string;
  product_count: number;
}

export interface ExploreStoreFilterSortingOption {
  value: string;
  label: string;
}

export interface ExploreStoreFilterAllergyOption {
  id: number;
  value: string;
  label: string;
  detail: string | null;
  icon: string;
}

export interface ExploreStoreFilterNutritionOption {
  value: string;
  label: string;
  product_count: number;
  comparison: {
    operator: string;
    solid: number | null;
    liquid: number | null;
    unit: string;
  };
}

export interface ExploreStoreAllergen {
  id: number;
  name: string;
  detail: string | null;
  icon: string;
}

export interface ExploreStoreFilterProductItem {
  id: number;
  name: string;
  barcode: string;
  /** Always `null` in the responses seen so far; the product detail has it. */
  brand_id: number | null;
  brand: string;
  image: string | null;
  weight: string | null;
  score: number | null;
  grade: string | null;
  quality: string | null;
  diet: {
    value: string;
    label: string;
  } | null;
  food_category: string;
  processing_level: string;
  categories: {
    category_level_id: number;
    level_1?: string | null;
    level_2?: string | null;
    level_3?: string | null;
    level_4?: string | null;
  };
  nutrition: Record<string, number>;
  allergens: {
    text: string | null;
    items: ExploreStoreAllergen[];
  };
  ingredients: {
    text: string | null;
    items: string[];
  };
  tags: string[];
}

export interface ExploreStorePagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  has_next_page: boolean;
  has_prev_page: boolean;
}

export interface ExploreStoreFilters {
  search: {
    value: string | null;
    placeholder: string;
  };
  sorting: ExploreStoreFilterSortingOption[];
  categories: ExploreStoreFilterCategoryNode[];
  /** Grades without matches are left out. */
  grades: ExploreStoreFilterOption[];
  score_range: {
    /** Scores found with the other filters; `null` when nothing is scored. */
    min: number | null;
    max: number | null;
    buckets: Array<{
      value: string;
      label: string;
      min: number;
      max: number;
      product_count: number;
    }>;
  };
  diets: ExploreStoreFilterOption[];
  nutrition: ExploreStoreFilterNutritionOption[];
  allergies: ExploreStoreFilterAllergyOption[];
}

export interface ExploreStoreFilterResponse {
  filters: ExploreStoreFilters;
  products: {
    items: ExploreStoreFilterProductItem[];
    pagination: ExploreStorePagination;
  };
}

// GET /api/web/explore-store/brands/{brand} (brand id or name)

export interface ExploreStoreBrand {
  id: number;
  name: string;
  total_products: number;
  /** `null` (with the grade) when none of the products is rated. */
  average_score: number | null;
  average_grade: string | null;
}

/**
 * Takes the same parameters as the product filter. `products` and the
 * categories cover only the brand; the other counts cover the whole store.
 */
export interface ExploreStoreBrandResponse extends ExploreStoreFilterResponse {
  brand: ExploreStoreBrand;
}

// GET /api/web/explore-store/products/{productId}

export interface ExploreStoreHighlightNutrientItem {
  id: number;
  name: string;
  formatted_name: string;
  key: string;
  is_top_nutrients: boolean;
  /** Scrambled text (e.g. "sx.oe") in rows locked for non-premium users. */
  weightage: number | string;
  unit: string;
  sort_index: number;
  percentage: string;
  type: string;
  baselinePoints: number[];
  label: string;
  daily_intake_text: string | null;
  daily_intake_percentage: number | string | null;
}

export interface ExploreStoreProductDetailResponse {
  is_logged_in?: boolean;
  is_premium?: boolean;
  product: {
    id: number;
    name: string;
    description: string | null;
    barcode: string;
    brand_id: number;
    brand: string;
    weight: string;
    net_weight: string;
    mass_measurement_unit: string;
    image: string;
    medium_images: string[];
    large_images: string[];
    /** `null` (with grade and quality) while the product is not rated. */
    score: number | null;
    grade: string | null;
    quality: string | null;
    status: string;
    diet: {
      value: string;
      label: string;
    } | null;
    food_category: string;
    processing_level: string;
    categories: {
      category_level_id: number;
      level_1?: string;
      level_2?: string;
      level_3?: string;
      level_4?: string;
    };
    tags: string[];
  };
  fopl_warning: unknown | null;
  /** Backend info pages; `null` when there is nothing to explain. */
  info_links: {
    how_we_score: string | null;
    fopl_warning: string | null;
    processing_level: string | null;
  };
  highlights: {
    nutrition: {
      title: string;
      per: string;
      serving_size: string | null;
      items: ExploreStoreHighlightNutrientItem[];
    };
    ingredients: {
      title: string;
      order: string;
      text: string | null;
      items: string[];
      additives: unknown[];
      allergens: {
        text: string | null;
        items: ExploreStoreAllergen[];
        total_count: number;
        remaining_count: number;
      };
    };
    negatives: {
      title: string;
      per: string;
      items: ExploreStoreHighlightNutrientItem[];
    };
    positives: {
      title: string;
      per: string;
      items: ExploreStoreHighlightNutrientItem[];
    };
  };
  faq: {
    title: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  recommended_products: unknown[];
  buy_now?: {
    is_buy_now: boolean;
    links: Record<
      string,
      {
        link: string;
        name: string;
        icon_url?: string;
      }
    >;
  } | null;
}

import type { ExploreStoreFilterParams } from "@/types/exploreStore";

/**
 * Central React Query key factory grouped by feature domain.
 */
export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    session: () => [...queryKeys.auth.all, "session"] as const,
  },
  customer: {
    all: ["customer"] as const,
    profile: (customerId: number | null) =>
      [...queryKeys.customer.all, "profile", customerId] as const,
  },
  onboarding: {
    all: ["onboarding"] as const,
    info: () => [...queryKeys.onboarding.all, "info"] as const,
    allergies: () => [...queryKeys.onboarding.all, "allergies"] as const,
    summary: () => [...queryKeys.onboarding.all, "summary"] as const,
  },
  subscription: {
    all: ["subscription"] as const,
    plans: () => [...queryKeys.subscription.all, "plans"] as const,
    proContent: () => [...queryKeys.subscription.all, "pro-content"] as const,
    currentPlan: (customerId: number | null) =>
      [...queryKeys.subscription.all, "current-plan", customerId] as const,
    history: (customerId: number | null) =>
      [...queryKeys.subscription.all, "history", customerId] as const,
  },
  backend: {
    all: ["backend"] as const,
    health: () => [...queryKeys.backend.all, "health"] as const,
    items: () => [...queryKeys.backend.all, "items"] as const,
  },
  exploreStore: {
    all: ["explore-store"] as const,
    index: () => [...queryKeys.exploreStore.all, "index"] as const,
    productFilter: (params: ExploreStoreFilterParams) =>
      [...queryKeys.exploreStore.all, "product-filter", params] as const,
    brand: (brandId: number, params: ExploreStoreFilterParams) =>
      [...queryKeys.exploreStore.all, "brand", brandId, params] as const,
    productDetail: (productId: string | number) =>
      [...queryKeys.exploreStore.all, "product-detail", String(productId)] as const,
  },
} as const;

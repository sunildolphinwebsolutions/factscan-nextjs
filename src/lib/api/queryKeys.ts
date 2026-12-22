/**
 * Central React Query key factory grouped by feature domain.
 */
export const queryKeys = {
  subscription: {
    all: ["subscription"] as const,
    plans: () => [...queryKeys.subscription.all, "plans"] as const,
    proContent: () => [...queryKeys.subscription.all, "pro-content"] as const,
  },
} as const;

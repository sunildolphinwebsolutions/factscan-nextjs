"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api";
import { getAuthSession } from "@/services/auth.service";

/** Whether the user is logged in (httpOnly cookie present), and who they are. */
export function useAuthSession() {
  const query = useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: ({ signal }) => getAuthSession(signal),
    staleTime: 5 * 60 * 1000,
    // Notice a login or logout in another tab as soon as the user comes back.
    refetchOnWindowFocus: "always",
  });

  return {
    isAuthenticated: query.data?.isAuthenticated ?? false,
    customer: query.data?.customer ?? null,
    /** `false` only for a logged-in customer who has not finished onboarding. */
    onboardingCompleted: query.data?.onboardingCompleted ?? true,
    isLoading: query.isLoading,
    /** The session is known (as opposed to still loading or failed to load). */
    isLoaded: query.data !== undefined,
    isError: query.isError,
    retry: query.refetch,
  };
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api";
import { getAuthSession } from "@/services/auth.service";

/**
 * Whether the user is logged in. TEMPORARY (see AGENTS.md): this is `true`
 * whenever the server has `API_DEV_BEARER_TOKEN`, until OTP login is live.
 */
export function useAuthSession() {
  const query = useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: ({ signal }) => getAuthSession(signal),
    staleTime: 5 * 60 * 1000,
  });

  return {
    isAuthenticated: query.data?.isAuthenticated ?? false,
    isLoading: query.isLoading,
  };
}

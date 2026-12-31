"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys, toProxiedImageUrl } from "@/lib/api";
import { getCustomerProfile } from "@/services/customer.service";
import { useAuthSession } from "./useAuthSession";
import { retryUnlessExpired, useSessionErrors } from "./useSessionErrors";

/**
 * The logged-in customer (GET customer/profile). Every component that uses
 * this hook shares one request and one cached copy; nothing is requested for
 * guests or while onboarding is pending.
 *
 * `name`, `mobile` and `photoUrl` fall back to the session's customer cookie
 * until the profile has loaded, or if it cannot be loaded.
 */
export function useCustomerProfile() {
  const { isAuthenticated, onboardingCompleted, customer } = useAuthSession();
  const { logOutIfExpired } = useSessionErrors();
  const enabled = isAuthenticated && onboardingCompleted;

  const query = useQuery({
    // Per customer: never show one customer's profile to the next one.
    queryKey: queryKeys.customer.profile(customer?.id ?? null),
    queryFn: ({ signal }) => getCustomerProfile(signal).catch(logOutIfExpired),
    enabled,
    staleTime: 5 * 60 * 1000,
    // It can also be changed in the app.
    refetchOnWindowFocus: true,
    retry: retryUnlessExpired,
  });

  const profile = enabled ? (query.data ?? null) : null;
  const current = profile ?? customer;

  return {
    /** The full profile, or `null` until it has loaded. */
    profile,
    name: current?.name?.trim() || null,
    mobile: current?.mobile ?? null,
    /**
     * The backend sends its own placeholder (`no_profile.png`) for customers
     * without a photo. `null` when there is no image at all: show the initial.
     */
    photoUrl: current?.image ? toProxiedImageUrl(current.image) : null,
    isLoading: query.isLoading,
    isError: query.isError,
    retry: query.refetch,
  };
}

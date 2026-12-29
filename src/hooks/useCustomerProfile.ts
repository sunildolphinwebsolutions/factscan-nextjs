"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys, toProxiedImageUrl } from "@/lib/api";
import { getCustomerProfile } from "@/services/customer.service";
import { useAuthSession } from "./useAuthSession";
import { retryUnlessExpired, useSessionErrors } from "./useSessionErrors";

/** The backend's placeholder file for customers without a photo. */
const NO_PHOTO_MARKER = "no_profile";

function toPhotoUrl(image: string | null | undefined): string | null {
  if (!image || image.includes(NO_PHOTO_MARKER)) return null;
  return toProxiedImageUrl(image);
}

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
    /** `null` when the customer has no photo: show their initial. */
    photoUrl: toPhotoUrl(current?.image),
    isLoading: query.isLoading,
    isError: query.isError,
    retry: query.refetch,
  };
}

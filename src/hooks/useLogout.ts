"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { normalizeApiError, queryKeys } from "@/lib/api";
import { notify } from "@/lib/notify";
import { clearOnboardingDraft } from "@/lib/onboarding/draft";
import { logout as logoutRequest } from "@/services/auth.service";
import type { AuthSession } from "@/types/auth";

const LOGGED_OUT_SESSION: AuthSession = {
  isAuthenticated: false,
  customer: null,
  onboardingCompleted: true,
};

const SESSION_QUERY_HASH = JSON.stringify(queryKeys.auth.session());

/**
 * Marks the user as logged out in the cache, without waiting for a refetch,
 * and drops every other cached query: data fetched with the old token must
 * not be shown to whoever uses the browser next. The same goes for unsaved
 * onboarding answers. Active queries refetch as a
 * guest when they are next rendered.
 */
export function setLoggedOutSession(queryClient: QueryClient): void {
  clearOnboardingDraft();
  queryClient.setQueryData(queryKeys.auth.session(), LOGGED_OUT_SESSION);
  const isOtherQuery = (query: { queryKey: readonly unknown[] }) =>
    JSON.stringify(query.queryKey) !== SESSION_QUERY_HASH;
  void queryClient.cancelQueries({ predicate: isOtherQuery });
  queryClient.removeQueries({ predicate: isOtherQuery });
}

/**
 * The backend rejected the token (401 / `forceLogout`): clear the cookies and
 * the cached data. Errors are ignored, the user is logged out either way.
 * No redirect: the caller (e.g. checkout) decides what to show next.
 */
export async function clearExpiredSession(
  queryClient: QueryClient
): Promise<void> {
  try {
    await logoutRequest();
  } catch {
    // The cookie may stay until it expires; the session is reset locally anyway.
  }
  setLoggedOutSession(queryClient);
  void queryClient.invalidateQueries({ queryKey: queryKeys.auth.session() });
}

/**
 * "Log out" from the account menu: revokes the token on the backend, clears
 * the auth cookies (both done by `/api/auth/logout`) and the cached data,
 * then goes to the home page.
 */
export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      setLoggedOutSession(queryClient);
      // replace: "Back" should not return to a page seen while logged in.
      router.replace("/");
      notify.success("You have been logged out.", { id: "logout" });
    },
    onError: (err) => {
      notify.error(normalizeApiError(err).message, { id: "logout-error" });
    },
  });

  const { mutate } = mutation;
  const logout = useCallback(
    (onSettled?: () => void) => mutate(undefined, { onSettled }),
    [mutate]
  );

  return { logout, isLoggingOut: mutation.isPending };
}

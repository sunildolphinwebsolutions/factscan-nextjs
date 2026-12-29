"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { normalizeApiError, queryKeys } from "@/lib/api";
import {
  getAllergies,
  getOnboardingInfo,
  saveAllergies,
  savePersonalisation,
  updateProfileName,
} from "@/services/onboarding.service";
import type { AuthSession } from "@/types/auth";
import type {
  SaveAllergiesRequest,
  SavePersonalisationRequest,
  SavePersonalisationResponse,
} from "@/types/onboarding";
import { retryUnlessExpired, useSessionErrors } from "./useSessionErrors";

const INFO_STALE_MS = 10 * 60 * 1000;

/**
 * Data and API calls for the mandatory onboarding:
 *   - step data (`onboardinginfo`) and the allergy list, loaded when enabled;
 *   - `saveName`   → `/api/auth/profile` (POST customer/edit/profile + customer
 *     cookie), then the cached session, so the header shows the new name
 *   - `saveProfile` → POST customer/allergies, then `/api/onboarding/save`
 *     (POST customer/personalisation/save + completes the login).
 * If the allergies were saved but the profile save failed, a retry with the
 * same allergies skips the allergies call.
 * A 401 / `forceLogout` logs the user out (the page then goes home).
 */
export function useOnboarding({
  enabled,
  freshAllergies = false,
}: {
  enabled: boolean;
  /** Always load the saved allergies again (they may have changed in the app). */
  freshAllergies?: boolean;
}) {
  const queryClient = useQueryClient();
  const { logOutIfExpired, handleError } = useSessionErrors();
  /** The allergy payload the backend already has (JSON), to skip it on retry. */
  const savedAllergiesRef = useRef<string | null>(null);

  const infoQuery = useQuery({
    queryKey: queryKeys.onboarding.info(),
    queryFn: ({ signal }) => getOnboardingInfo(signal).catch(logOutIfExpired),
    enabled,
    staleTime: INFO_STALE_MS,
    retry: retryUnlessExpired,
  });

  const allergiesQuery = useQuery({
    queryKey: queryKeys.onboarding.allergies(),
    queryFn: ({ signal }) => getAllergies(signal).catch(logOutIfExpired),
    enabled,
    refetchOnMount: freshAllergies ? "always" : true,
    staleTime: INFO_STALE_MS,
    retry: retryUnlessExpired,
  });

  const { mutateAsync: nameRequest, isPending: isSavingName } = useMutation({
    mutationFn: updateProfileName,
  });
  const { mutateAsync: allergiesRequest, isPending: isSavingAllergies } =
    useMutation({ mutationFn: saveAllergies });
  const { mutateAsync: profileRequest, isPending: isSavingProfile } =
    useMutation({ mutationFn: savePersonalisation });

  const saveName = useCallback(
    async (name: string): Promise<boolean> => {
      try {
        const { customer } = await nameRequest(name);
        // The route already rewrote the cookie; update the cached session so
        // the header shows the new name right away.
        queryClient.setQueryData<AuthSession>(
          queryKeys.auth.session(),
          (session) =>
            session?.isAuthenticated
              ? {
                  ...session,
                  customer: customer ??
                    (session.customer ? { ...session.customer, name } : null),
                }
              : session
        );
        return true;
      } catch (err) {
        handleError(err, "onboarding-name-error");
        return false;
      }
    },
    [handleError, nameRequest, queryClient]
  );

  const saveProfile = useCallback(
    async (
      allergies: SaveAllergiesRequest,
      profile: SavePersonalisationRequest
    ): Promise<SavePersonalisationResponse | null> => {
      const allergiesKey = JSON.stringify(allergies);
      try {
        if (savedAllergiesRef.current !== allergiesKey) {
          await allergiesRequest(allergies);
          savedAllergiesRef.current = allergiesKey;
        }
      } catch (err) {
        handleError(err, "onboarding-allergies-error");
        return null;
      }

      try {
        const result = await profileRequest(profile);
        if (result.onboarding_completed) {
          queryClient.setQueryData<AuthSession>(
            queryKeys.auth.session(),
            (session) =>
              session ? { ...session, onboardingCompleted: true } : session
          );
        }
        void queryClient.invalidateQueries({
          queryKey: queryKeys.onboarding.allergies(),
        });
        return result;
      } catch (err) {
        handleError(err, "onboarding-save-error");
        return null;
      }
    },
    [allergiesRequest, handleError, profileRequest, queryClient]
  );

  const reset = useCallback(() => {
    savedAllergiesRef.current = null;
  }, []);

  return {
    info: infoQuery.data ?? null,
    isLoadingInfo: infoQuery.isPending && enabled,
    infoError: infoQuery.error ? normalizeApiError(infoQuery.error).message : null,
    retryInfo: infoQuery.refetch,
    allergies: allergiesQuery.data ?? null,
    isLoadingAllergies: allergiesQuery.isFetching,
    allergiesError: allergiesQuery.error
      ? normalizeApiError(allergiesQuery.error).message
      : null,
    retryAllergies: allergiesQuery.refetch,
    saveName,
    isSavingName,
    saveProfile,
    isSavingProfile: isSavingAllergies || isSavingProfile,
    reset,
  };
}

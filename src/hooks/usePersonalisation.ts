"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { normalizeApiError, queryKeys } from "@/lib/api";
import {
  getPersonalisationSummary,
  saveAllergies,
  updatePersonalisation,
} from "@/services/onboarding.service";
import type {
  AllergiesResponse,
  PersonalisationChanges,
  PersonalisationSummary,
} from "@/types/onboarding";
import { retryUnlessExpired, useSessionErrors } from "./useSessionErrors";

/**
 * The saved health profile, for the "Edit Personalisation Details" page:
 *   - `summary` (GET customer/personalisation/summary);
 *   - `saveChanges` → `/api/onboarding/save` with `action: "update"` and only
 *     the changed fields;
 *   - `saveAllergens` → POST customer/allergies with the full list of ids and
 *     all typed-in names (the saved ones too).
 * Both show the new value right away and then reload the saved data.
 */
export function usePersonalisation({ enabled }: { enabled: boolean }) {
  const queryClient = useQueryClient();
  const { logOutIfExpired, handleError } = useSessionErrors();

  const summaryQuery = useQuery({
    queryKey: queryKeys.onboarding.summary(),
    queryFn: ({ signal }) =>
      getPersonalisationSummary(signal).catch(logOutIfExpired),
    enabled,
    // It can also be changed in the app.
    staleTime: 0,
    retry: retryUnlessExpired,
  });

  const { mutateAsync: changesRequest, isPending: isSavingChanges } =
    useMutation({ mutationFn: updatePersonalisation });
  const { mutateAsync: allergiesRequest, isPending: isSavingAllergies } =
    useMutation({ mutationFn: saveAllergies });

  /** Reloads everything that depends on the health profile. */
  const reloadSavedData = useCallback(() => {
    for (const queryKey of [
      queryKeys.onboarding.summary(),
      queryKeys.onboarding.allergies(),
      queryKeys.customer.all,
      queryKeys.exploreStore.all,
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  }, [queryClient]);

  const saveChanges = useCallback(
    async (
      changes: PersonalisationChanges,
      /** The same changes as they appear in the summary. */
      summaryChanges: Partial<PersonalisationSummary>
    ): Promise<boolean> => {
      try {
        await changesRequest(changes);
      } catch (err) {
        handleError(err, "personalisation-save-error");
        return false;
      }
      queryClient.setQueryData<PersonalisationSummary>(
        queryKeys.onboarding.summary(),
        (summary) => summary && { ...summary, ...summaryChanges }
      );
      reloadSavedData();
      return true;
    },
    [changesRequest, handleError, queryClient, reloadSavedData]
  );

  const saveAllergens = useCallback(
    async (
      selectedIds: number[],
      customNames: string[]
    ): Promise<boolean> => {
      try {
        await allergiesRequest({
          SelectedAllergyIDs: selectedIds,
          NewAllergyNames: customNames,
        });
      } catch (err) {
        handleError(err, "personalisation-save-error");
        return false;
      }
      const allergies = queryClient
        .getQueryData<AllergiesResponse>(queryKeys.onboarding.allergies())
        ?.map((item) => ({ ...item, selected: selectedIds.includes(item.id) }));
      if (allergies) {
        queryClient.setQueryData(queryKeys.onboarding.allergies(), allergies);
        queryClient.setQueryData<PersonalisationSummary>(
          queryKeys.onboarding.summary(),
          (summary) =>
            summary && {
              ...summary,
              allergens: [
                ...allergies
                  .filter((item) => item.selected)
                  .map((item) => item.name),
                ...customNames,
              ],
            }
        );
      }
      reloadSavedData();
      return true;
    },
    [allergiesRequest, handleError, queryClient, reloadSavedData]
  );

  return {
    summary: summaryQuery.data ?? null,
    summaryError: summaryQuery.error
      ? normalizeApiError(summaryQuery.error).message
      : null,
    isLoadingSummary: summaryQuery.isFetching,
    retrySummary: summaryQuery.refetch,
    saveChanges,
    saveAllergens,
    isSaving: isSavingChanges || isSavingAllergies,
  };
}

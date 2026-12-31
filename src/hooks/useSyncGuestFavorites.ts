"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthSession } from "@/hooks/useAuthSession";
import { queryKeys } from "@/lib/api";
import {
  addCustomerListItems,
  getCustomerLists,
} from "@/services/customer.service";
import { useExploreStore } from "@/store/useExploreStore";

/**
 * Syncs guest favorites stored in `localStorage` (`useExploreStore`) into the
 * logged-in customer's default Favorites list on the backend, then clears the
 * local guest favorites so they are not re-synced.
 */
export function useSyncGuestFavorites() {
  const { isAuthenticated, isLoaded } = useAuthSession();
  const savedIds = useExploreStore((s) => s.savedIds);
  const clearGuestFavorites = useExploreStore((s) => s.clearGuestFavorites);
  const queryClient = useQueryClient();
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!isLoaded || !isAuthenticated || savedIds.length === 0) return;
    if (syncingRef.current) return;

    const productIds = savedIds
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0);

    if (productIds.length === 0) {
      clearGuestFavorites();
      return;
    }

    syncingRef.current = true;
    const controller = new AbortController();

    (async () => {
      try {
        const { lists } = await getCustomerLists(controller.signal);
        if (lists.length === 0) return;

        const targetList =
          lists.find((l) => {
            const name = l.name.trim().toLowerCase();
            return name === "favourite" || name === "favorites" || name === "favorite";
          }) ?? lists[0];

        await addCustomerListItems(
          {
            list_id: [targetList.id],
            product_id: productIds,
          },
          controller.signal
        );

        clearGuestFavorites();
        await queryClient.invalidateQueries({
          queryKey: queryKeys.customer.all,
        });
      } catch {
        // Ignore abort or transient network errors; guest favorites remain in
        // localStorage so they can be retried on the next session load.
      } finally {
        syncingRef.current = false;
      }
    })();

    return () => {
      controller.abort();
      syncingRef.current = false;
    };
  }, [isLoaded, isAuthenticated, savedIds, clearGuestFavorites, queryClient]);
}

"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthSession } from "@/hooks/useAuthSession";
import { queryKeys } from "@/lib/api";
import {
  getCustomerListItems,
  getCustomerLists,
} from "@/services/customer.service";

/**
 * Returns a Set of product IDs (as strings) that are in the logged-in
 * customer's Favourite list on the backend.
 */
export function useCustomerFavoriteIds() {
  const { isAuthenticated } = useAuthSession();

  const query = useQuery({
    queryKey: [...queryKeys.customer.all, "favorite-ids"],
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ signal }) => {
      const { lists } = await getCustomerLists(signal);
      if (lists.length === 0) return [] as string[];

      const favList =
        lists.find((l) => l.is_favourite) ??
        lists.find((l) => {
          const name = l.name.trim().toLowerCase();
          return name === "favourite" || name === "favorites" || name === "favorite";
        }) ??
        lists[0];

      const itemsData = await getCustomerListItems(
        favList.id,
        { page: 1 },
        signal
      );
      return itemsData.list_items.map((item) => String(item.product.id));
    },
  });

  return useMemo(() => new Set(query.data ?? []), [query.data]);
}

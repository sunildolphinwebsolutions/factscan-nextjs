"use client";

import { useEffect } from "react";
import { useExploreStore } from "@/store/useExploreStore";

export function recordRecentProduct(productId: string) {
  useExploreStore.getState().recordRecent(productId);
}

export function useSavedProducts() {
  const savedIds = useExploreStore((state) => state.savedIds);
  const toggleSave = useExploreStore((state) => state.toggleSave);

  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  return { savedIds, toggleSave };
}

export function useRecentProducts() {
  const recentIds = useExploreStore((state) => state.recentIds);

  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  return recentIds;
}

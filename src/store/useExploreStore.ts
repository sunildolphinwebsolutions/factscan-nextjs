"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIAL_FILTER_STATE } from "@/components/explore-store/filterDefaults";
import {
  ProductFilterState,
  StoreSubTab,
} from "@/components/explore-store/types";

export const DEFAULT_RECENT_IDS = [
  "milk-choco-crispy",
  "choco-cream-biscuit",
  "peanut-butter-unsweetened",
  "jowar-puff-masala",
  "ragi-oat-crunch",
  "coconut-water-pure",
  "rolled-oats-1kg",
  "greek-curd-plain",
];

export type BooleanFilterKey =
  | "swadeshiOnly"
  | "noWarningsOnly"
  | "noPalmOilOnly"
  | "milletOnly";

export interface FavoriteList {
  id: string;
  name: string;
  productIds: string[];
}

const DEFAULT_FAVORITE_LISTS: FavoriteList[] = [
  { id: "favourite", name: "Favourite", productIds: [] },
];

function computeSavedIds(lists: FavoriteList[]): string[] {
  const seen = new Set<string>();
  for (const list of lists) {
    for (const id of list.productIds) {
      seen.add(id);
    }
  }
  return Array.from(seen);
}

interface ExploreStoreState {
  savedIds: string[];
  favoriteLists: FavoriteList[];
  recentIds: string[];
  selectedCity: string;
  filters: ProductFilterState;
  activeTab: StoreSubTab;
  myListOpen: boolean;

  toggleSave: (productId: string) => void;
  toggleProductInList: (listId: string, productId: string) => void;
  createFavoriteList: (name: string, initialProductId?: string) => string;
  clearGuestFavorites: () => void;
  recordRecent: (productId: string) => void;
  setSelectedCity: (city: string) => void;
  setFilters: (
    updater:
      | ProductFilterState
      | ((prev: ProductFilterState) => ProductFilterState)
  ) => void;
  toggleBooleanFilter: (key: BooleanFilterKey) => void;
  resetFilters: () => void;
  setActiveTab: (tab: StoreSubTab) => void;
  setMyListOpen: (open: boolean) => void;
}

export const useExploreStore = create<ExploreStoreState>()(
  persist(
    (set) => ({
      savedIds: [],
      favoriteLists: DEFAULT_FAVORITE_LISTS,
      recentIds: DEFAULT_RECENT_IDS,
      selectedCity: "Delhi NCR",
      filters: INITIAL_FILTER_STATE,
      activeTab: "categories",
      myListOpen: false,

      toggleSave: (productId) =>
        set((state) => {
          const isCurrentlySaved = state.savedIds.includes(productId);
          const nextLists = isCurrentlySaved
            ? state.favoriteLists.map((list) => ({
                ...list,
                productIds: list.productIds.filter((id) => id !== productId),
              }))
            : state.favoriteLists.map((list, idx) =>
                list.id === "favourite" || idx === 0
                  ? {
                      ...list,
                      productIds: list.productIds.includes(productId)
                        ? list.productIds
                        : [productId, ...list.productIds],
                    }
                  : list
              );
          return {
            favoriteLists: nextLists,
            savedIds: computeSavedIds(nextLists),
          };
        }),

      toggleProductInList: (listId, productId) =>
        set((state) => {
          const found = state.favoriteLists.some((list) => list.id === listId);
          const nextLists = found
            ? state.favoriteLists.map((list) => {
                if (list.id !== listId) return list;
                const exists = list.productIds.includes(productId);
                return {
                  ...list,
                  productIds: exists
                    ? list.productIds.filter((id) => id !== productId)
                    : [productId, ...list.productIds],
                };
              })
            : [
                ...state.favoriteLists,
                { id: listId, name: "", productIds: [productId] },
              ];
          return {
            favoriteLists: nextLists,
            savedIds: computeSavedIds(nextLists),
          };
        }),

      createFavoriteList: (name, initialProductId) => {
        const trimmed = name.trim();
        if (!trimmed) return "";
        const id = `list-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => {
          const newList: FavoriteList = {
            id,
            name: trimmed,
            productIds: initialProductId ? [initialProductId] : [],
          };
          const nextLists = [...state.favoriteLists, newList];
          return {
            favoriteLists: nextLists,
            savedIds: computeSavedIds(nextLists),
          };
        });
        return id;
      },

      recordRecent: (productId) =>
        set((state) => ({
          recentIds: [
            productId,
            ...state.recentIds.filter((id) => id !== productId),
          ].slice(0, 12),
        })),

      setSelectedCity: (city) => set({ selectedCity: city }),

      setFilters: (updater) =>
        set((state) => ({
          filters:
            typeof updater === "function" ? updater(state.filters) : updater,
        })),

      toggleBooleanFilter: (key) =>
        set((state) => ({
          filters: {
            ...state.filters,
            [key]: !state.filters[key],
          },
        })),

      resetFilters: () => set({ filters: INITIAL_FILTER_STATE }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      setMyListOpen: (open) => set({ myListOpen: open }),

      clearGuestFavorites: () =>
        set({
          favoriteLists: DEFAULT_FAVORITE_LISTS,
          savedIds: [],
        }),
    }),
    {
      name: "factscan-explore-store",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        savedIds: state.savedIds,
        favoriteLists: state.favoriteLists,
        recentIds: state.recentIds,
        selectedCity: state.selectedCity,
      }),
    }
  )
);


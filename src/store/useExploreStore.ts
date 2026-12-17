"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  HealthGrade,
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

export const INITIAL_FILTER_STATE: ProductFilterState = {
  query: "",
  tag: "all",
  category: "All",
  grades: [],
  diet: "",
  scoreMin: 0,
  scoreMax: 100,
  nutrition: [],
  allergens: [],
  swadeshiOnly: false,
  noWarningsOnly: false,
  noPalmOilOnly: false,
  milletOnly: false,
  priceFilter: "any",
  sortBy: "score-desc",
};

export type BooleanFilterKey =
  | "swadeshiOnly"
  | "noWarningsOnly"
  | "noPalmOilOnly"
  | "milletOnly";

interface ExploreStoreState {
  savedIds: string[];
  recentIds: string[];
  selectedCity: string;
  filters: ProductFilterState;
  activeTab: StoreSubTab;
  selectedCategoryId: string | null;
  myListOpen: boolean;

  toggleSave: (productId: string) => void;
  recordRecent: (productId: string) => void;
  setSelectedCity: (city: string) => void;
  setFilters: (
    updater:
      | ProductFilterState
      | ((prev: ProductFilterState) => ProductFilterState)
  ) => void;
  toggleGrade: (grade: HealthGrade) => void;
  toggleBooleanFilter: (key: BooleanFilterKey) => void;
  resetFilters: () => void;
  setActiveTab: (tab: StoreSubTab) => void;
  setSelectedCategoryId: (
    id: string | null | ((prev: string | null) => string | null)
  ) => void;
  setMyListOpen: (open: boolean) => void;
}

export const useExploreStore = create<ExploreStoreState>()(
  persist(
    (set) => ({
      savedIds: [],
      recentIds: DEFAULT_RECENT_IDS,
      selectedCity: "Delhi NCR",
      filters: INITIAL_FILTER_STATE,
      activeTab: "categories",
      selectedCategoryId: null,
      myListOpen: false,

      toggleSave: (productId) =>
        set((state) => ({
          savedIds: state.savedIds.includes(productId)
            ? state.savedIds.filter((id) => id !== productId)
            : [productId, ...state.savedIds],
        })),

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

      toggleGrade: (grade) =>
        set((state) => ({
          filters: {
            ...state.filters,
            grades: state.filters.grades.includes(grade)
              ? state.filters.grades.filter((g) => g !== grade)
              : [...state.filters.grades, grade],
          },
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

      setSelectedCategoryId: (id) =>
        set((state) => ({
          selectedCategoryId:
            typeof id === "function" ? id(state.selectedCategoryId) : id,
        })),

      setMyListOpen: (open) => set({ myListOpen: open }),
    }),
    {
      name: "factscan-explore-store",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        savedIds: state.savedIds,
        recentIds: state.recentIds,
        selectedCity: state.selectedCity,
      }),
    }
  )
);


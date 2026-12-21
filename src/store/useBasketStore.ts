"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  INITIAL_BASKET_ITEMS,
  INITIAL_FAMILY_MEMBERS,
} from "@/components/explore-store/basket/basketData";
import { getSuggestedSwap } from "@/components/explore-store/basket/basketService";
import {
  BasketItem,
  FamilyMember,
} from "@/components/explore-store/basket/basketTypes";
import { StoreProduct } from "@/components/explore-store/types";

interface BasketStoreState {
  members: FamilyMember[];
  selectedMemberId: string;
  items: BasketItem[];
  preferBestValue: boolean;

  addMember: (newMember: Omit<FamilyMember, "id">) => void;
  selectMember: (id: string) => void;
  addProduct: (product: StoreProduct) => void;
  updateQty: (productId: string, delta: number) => void;
  swapProduct: (fromId: string, toProduct: StoreProduct) => void;
  applyAllSwaps: () => void;
  setPreferBestValue: (value: boolean) => void;
  resetBasket: () => void;
}

export const useBasketStore = create<BasketStoreState>()(
  persist(
    (set) => ({
      members: INITIAL_FAMILY_MEMBERS,
      selectedMemberId: "me",
      items: INITIAL_BASKET_ITEMS,
      preferBestValue: false,

      addMember: (newMember) => {
        const id = `member-${Date.now()}`;
        set((state) => ({
          members: [...state.members, { ...newMember, id }],
          selectedMemberId: id,
        }));
      },

      selectMember: (id) => set({ selectedMemberId: id }),

      addProduct: (product) =>
        set((state) => {
          const existing = state.items.find((i) => i.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return {
            items: [{ product, quantity: 1 }, ...state.items],
          };
        }),

      updateQty: (productId, delta) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.product.id === productId
                ? { ...item, quantity: item.quantity + delta }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      swapProduct: (fromId, toProduct) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === fromId ? { ...item, product: toProduct } : item
          ),
        })),

      applyAllSwaps: () =>
        set((state) => ({
          items: state.items.map((item) => {
            const swap = getSuggestedSwap(item.product, state.preferBestValue);
            return swap ? { ...item, product: swap } : item;
          }),
        })),

      setPreferBestValue: (value) => set({ preferBestValue: value }),

      resetBasket: () =>
        set({
          members: INITIAL_FAMILY_MEMBERS,
          selectedMemberId: "me",
          items: INITIAL_BASKET_ITEMS,
          preferBestValue: false,
        }),
    }),
    {
      name: "factscan-basket-store",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        members: state.members,
        selectedMemberId: state.selectedMemberId,
        items: state.items,
        preferBestValue: state.preferBestValue,
      }),
    }
  )
);


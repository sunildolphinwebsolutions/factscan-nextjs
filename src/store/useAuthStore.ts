"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface AuthUser {
  phone: string;
  label: string;
}

interface AuthStoreState {
  user: AuthUser | null;
  login: (phoneDigits: string) => void;
  logout: () => void;
}

function formatMaskedPhone(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(-10);
  if (clean.length < 10) return clean;
  return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set) => ({
      user: null,
      login: (phoneDigits) => {
        const clean = phoneDigits.replace(/\D/g, "").slice(-10);
        set({
          user: {
            phone: clean,
            label: formatMaskedPhone(clean),
          },
        });
      },
      logout: () => set({ user: null }),
    }),
    {
      name: "factscan-auth-store",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    }
  )
);

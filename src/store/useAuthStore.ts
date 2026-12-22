"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface AuthUserProfile {
  name?: string;
  gender?: "male" | "female";
  age?: number;
  dob?: string;
  heightCm?: number;
  heightUnit?: "cm" | "ft";
  weightKg?: number;
  activityLevel?:
    | "sedentary"
    | "lightly-active"
    | "moderately-active"
    | "very-active"
    | "extra-active";
  healthPriority?:
    | "diabetes"
    | "hypertension"
    | "obesity"
    | "weight-loss"
    | "weight-gain"
    | "muscle-gain";
  dietPreference?: "vegetarian" | "non-vegetarian";
  allergies?: string[];
  locationPermission?: "while-using" | "once" | "denied";
  locationCoords?: {
    latitude: number;
    longitude: number;
  };
  dailyNutrition?: {
    energyKcal: number;
    proteinG: number;
    carbsG: number;
    sugarG: number;
    fatG: number;
    saturatedFatG: number;
    sodiumMg: number;
    fiberG: number;
  };
  referralCode?: string;
}

export interface AuthUser extends AuthUserProfile {
  phone: string;
  label: string;
}

interface AuthStoreState {
  user: AuthUser | null;
  login: (phoneDigits: string, profile?: AuthUserProfile) => void;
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
      login: (phoneDigits, profile) => {
        const clean = phoneDigits.replace(/\D/g, "").slice(-10);
        const trimmedName = profile?.name?.trim();
        set({
          user: {
            phone: clean,
            label: formatMaskedPhone(clean),
            ...(trimmedName ? { name: trimmedName } : {}),
            ...(profile?.gender ? { gender: profile.gender } : {}),
            ...(profile?.age ? { age: profile.age } : {}),
            ...(profile?.dob ? { dob: profile.dob } : {}),
            ...(profile?.heightCm ? { heightCm: profile.heightCm } : {}),
            ...(profile?.heightUnit ? { heightUnit: profile.heightUnit } : {}),
            ...(profile?.weightKg ? { weightKg: profile.weightKg } : {}),
            ...(profile?.activityLevel
              ? { activityLevel: profile.activityLevel }
              : {}),
            ...(profile?.healthPriority
              ? { healthPriority: profile.healthPriority }
              : {}),
            ...(profile?.dietPreference
              ? { dietPreference: profile.dietPreference }
              : {}),
            ...(profile?.allergies ? { allergies: profile.allergies } : {}),
            ...(profile?.locationPermission
              ? { locationPermission: profile.locationPermission }
              : {}),
            ...(profile?.locationCoords
              ? { locationCoords: profile.locationCoords }
              : {}),
            ...(profile?.dailyNutrition
              ? { dailyNutrition: profile.dailyNutrition }
              : {}),
            ...(profile?.referralCode
              ? { referralCode: profile.referralCode }
              : {}),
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

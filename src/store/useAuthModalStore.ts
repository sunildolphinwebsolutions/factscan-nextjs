"use client";

import { create } from "zustand";

export type AuthModalMode = "login" | "signup";

interface AuthModalState {
  isOpen: boolean;
  mode: AuthModalMode;
  /** Runs once after the user logs in through this opening of the modal. */
  onAuthenticated: (() => void) | null;
  open: (mode?: AuthModalMode, onAuthenticated?: () => void) => void;
  close: () => void;
}

/**
 * Opens the single login modal (rendered by the Header) from anywhere, e.g.
 * checkout, and optionally continues the user's action after login.
 * Holds no user data: the session comes from `useAuthSession`.
 */
export const useAuthModalStore = create<AuthModalState>()((set) => ({
  isOpen: false,
  mode: "login",
  onAuthenticated: null,
  open: (mode = "login", onAuthenticated) =>
    set({ isOpen: true, mode, onAuthenticated: onAuthenticated ?? null }),
  close: () => set({ isOpen: false, onAuthenticated: null }),
}));

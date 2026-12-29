"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ROUTES } from "@/lib/routes";

/** Hides the site header / footer on the full-screen onboarding page. */
export default function HideOnOnboarding({ children }: { children: ReactNode }) {
  return usePathname() === ROUTES.onboarding ? null : children;
}

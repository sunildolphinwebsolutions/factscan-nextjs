"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isAuthPage } from "@/lib/auth/returnPath";

/** Hides the site header / footer on the full-screen login and onboarding pages. */
export default function HideOnAuthPages({ children }: { children: ReactNode }) {
  return isAuthPage(usePathname()) ? null : children;
}

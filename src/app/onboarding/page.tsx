import type { Metadata } from "next";
import OnboardingPageClient from "@/components/onboarding/OnboardingPageClient";

export const metadata: Metadata = {
  title: "Set up your health profile",
  robots: { index: false, follow: false },
};

/** Only reachable while onboarding is pending; see `src/proxy.ts`. */
export default function OnboardingPage() {
  return <OnboardingPageClient />;
}

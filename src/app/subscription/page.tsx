import type { Metadata } from "next";
import { Suspense } from "react";
import SubscriptionPageClient from "@/components/subscription/SubscriptionPageClient";
import SubscriptionSkeleton from "@/components/subscription/SubscriptionSkeleton";

export const metadata: Metadata = {
  title: "FactsScan Pro — See beyond the label",
  description:
    "Make safer, smarter choices with personalised scores, portion guidance, and additive alerts. Choose a FactsScan Pro plan.",
};

export default function SubscriptionPage() {
  return (
    // An interrupted checkout is in the URL (`?checkout=…`).
    <Suspense fallback={<SubscriptionSkeleton />}>
      <SubscriptionPageClient />
    </Suspense>
  );
}

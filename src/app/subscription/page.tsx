import type { Metadata } from "next";
import SubscriptionPageClient from "@/components/subscription/SubscriptionPageClient";

export const metadata: Metadata = {
  title: "FactsScan Pro — See beyond the label",
  description:
    "Make safer, smarter choices with personalised scores, portion guidance, and additive alerts. Choose a FactsScan Pro plan.",
};

export default function SubscriptionPage() {
  return <SubscriptionPageClient />;
}

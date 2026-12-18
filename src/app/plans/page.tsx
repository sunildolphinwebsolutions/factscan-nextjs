import type { Metadata } from "next";
import ProPlansClient from "@/components/pro/ProPlansClient";

export const metadata: Metadata = {
  title: "FactsScan Pro — See beyond the label",
  description:
    "Make safer, smarter choices with personalised scores, portion guidance, and additive alerts. Choose a FactsScan Pro plan.",
};

export default function ProPlansPage() {
  return <ProPlansClient />;
}


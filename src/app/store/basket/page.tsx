import { notFound } from "next/navigation";

// Temporarily disabled basket page
export default function MyBasketPage() {
  notFound();
}

/*
import type { Metadata } from "next";
import { Suspense } from "react";
import MyBasketPageClient from "@/components/explore-store/basket/MyBasketPageClient";
import { ROUTES } from "@/lib/routes";
import { buildAbsoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "My Basket — FactsScan Store",
  description:
    "Plan your weekly family shopping, check every item against family health profiles, and apply smarter swaps.",
  alternates: {
    canonical: ROUTES.store.basket,
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "My Basket — FactsScan Store",
    description:
      "Plan your weekly family shopping, check every item against family health profiles, and apply smarter swaps.",
    url: buildAbsoluteUrl(ROUTES.store.basket),
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "My Basket — FactsScan Store",
    description:
      "Plan your weekly family shopping, check every item against family health profiles, and apply smarter swaps.",
  },
};

export default function MyBasketPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MyBasketPageClient />
    </Suspense>
  );
}
*/

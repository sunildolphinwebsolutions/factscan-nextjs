import type { Metadata } from "next";
import { Suspense } from "react";
import ExploreStorePageClient from "@/components/explore-store/ExploreStorePageClient";
import { getAllStoreProducts } from "@/components/explore-store/storeService";
import { ROUTES } from "@/lib/routes";
import {
  buildAbsoluteUrl,
  buildStoreCatalogJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: "Explore Store",
  description:
    "Search packaged foods, inspect independent health scores, grades, and warnings, and buy verified Grade A & B products.",
  keywords: [
    "FactsScan Store",
    "healthy packaged food India",
    "no palm oil snacks",
    "millet snacks",
    "swadeshi packaged food",
    "food health grade",
  ],
  alternates: {
    canonical: ROUTES.store.root,
  },
  openGraph: {
    title: "Explore Store — FactsScan",
    description:
      "Search packaged foods, inspect independent health scores, grades, and warnings, and buy verified Grade A & B products.",
    url: buildAbsoluteUrl(ROUTES.store.root),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Explore Store — FactsScan",
    description:
      "Search packaged foods, inspect independent health scores, grades, and warnings, and buy verified Grade A & B products.",
  },
};

export default function ExploreStorePage() {
  const catalogJsonLd = buildStoreCatalogJsonLd(getAllStoreProducts());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(catalogJsonLd) }}
      />
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <ExploreStorePageClient />
      </Suspense>
    </>
  );
}

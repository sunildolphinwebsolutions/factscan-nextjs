import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetailPageClient from "@/components/explore-store/ProductDetailPageClient";
import {
  getAllStoreProducts,
  getProductById,
} from "@/components/explore-store/storeService";
import type { StoreProduct } from "@/components/explore-store/types";
import { ROUTES } from "@/lib/routes";
import { buildAbsoluteUrl, buildProductJsonLd } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return getAllStoreProducts().map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    return {
      title: "Product Not Found — FactsScan Store",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${product.name} (${product.brand}) — Grade ${product.grade} · ${product.score}/100`;
  const description = `Inspect ${product.brand} ${product.name} (${product.weight}) nutrition per 100g, health warnings, and verified buy links on FactsScan.`;
  const canonicalPath = ROUTES.store.product(product.id);

  return {
    title,
    description,
    keywords: [
      product.name,
      product.brand,
      product.category,
      `${product.name} nutrition`,
      `${product.name} health score`,
      "FactsScan",
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | FactsScan`,
      description,
      url: buildAbsoluteUrl(canonicalPath),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | FactsScan`,
      description,
    },
  };
}

export default async function StoreProductDetailPage({
  params,
}: ProductPageProps) {
  const { id } = await params;
  const mockProduct = getProductById(id);

  const product: StoreProduct =
    mockProduct ??
    ({
      id,
      name: "Loading product...",
      brand: "",
      category: "Snacks & Bars",
      grade: "A",
      score: 0,
      images: [],
      weight: "",
      verdict: "",
      warnings: [],
      positives: [],
      tags: [],
      nutritionPer100g: {
        energyKcal: 0,
        proteinG: 0,
        sugarG: 0,
        fibreG: 0,
        sodiumMg: 0,
        satFatG: 0,
      },
    } as unknown as StoreProduct);

  const productJsonLd = mockProduct ? buildProductJsonLd(mockProduct) : null;

  return (
    <>
      {productJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      ) : null}
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <ProductDetailPageClient product={product} />
      </Suspense>
    </>
  );
}

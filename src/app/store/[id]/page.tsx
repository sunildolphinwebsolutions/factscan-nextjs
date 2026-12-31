import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailPageClient from "@/components/explore-store/ProductDetailPageClient";
import {
  getAllStoreProducts,
  getProductById,
} from "@/components/explore-store/storeService";
import { ROUTES } from "@/lib/routes";
import {
  buildAbsoluteUrl,
  buildProductJsonLd,
  getProductLabel,
  serializeJsonLd,
} from "@/lib/seo";
import { getCachedProduct } from "@/services/exploreStore.server";

/**
 * Every product is fully rendered before it is sent (and then cached), so its
 * details are in the HTML and unknown products get a real 404 status.
 */
export const ensureStatic = "navigation";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

/** Mock products have text ids, API products numeric ones. */
async function loadProduct(id: string) {
  const product =
    getProductById(id) ??
    (/^[1-9]\d*$/.test(id) ? await getCachedProduct(id) : null);
  if (!product) notFound();
  return product;
}

/** API products are rendered on their first visit. */
export async function generateStaticParams() {
  return getAllStoreProducts().map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);

  const title = product.isUnscored
    ? `${product.name} (${product.brand}) — Nutrition & Ingredients`
    : `${product.name} (${product.brand}) — Grade ${product.grade} · ${product.score}/100`;
  const label = getProductLabel(product);
  const description = product.isUnscored
    ? `See nutrition, ingredients and allergen details for ${label} on FactsScan.`
    : `${label} has a FactsScan health score of ${product.score}/100 (Grade ${product.grade}). See its nutrition, ingredients and health warnings.`;
  const images = product.images?.length
    ? product.images.slice(0, 1)
    : ["/factsscan-logo.png"];
  const canonicalPath = ROUTES.store.product(product.id);

  // API products still show made-up highlights (ingredients, allergens); keep
  // them out of search results until that is fixed, but let the links be
  // followed (see AGENTS.md).
  const isApiProduct = !getProductById(id);

  return {
    title,
    description,
    ...(isApiProduct ? { robots: { index: false, follow: true } } : {}),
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
      images,
    },
    twitter: {
      card: "summary",
      title: `${title} | FactsScan`,
      description,
      images,
    },
  };
}

export default async function StoreProductDetailPage({
  params,
}: ProductPageProps) {
  const { id } = await params;
  const product = await loadProduct(id);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildProductJsonLd(product)),
        }}
      />
      <ProductDetailPageClient productId={id} initialProduct={product} />
    </>
  );
}

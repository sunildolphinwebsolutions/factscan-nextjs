import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { buildBrandSlug, parseBrandSlug, ROUTES } from "@/lib/routes";
import { buildAbsoluteUrl } from "@/lib/seo";
import { getCachedBrandPage } from "@/services/exploreStore.server";
import type { ExploreStoreBrandResponse } from "@/types/exploreStore";

/**
 * The brand page for a URL. Unknown brands and pages past the end are a 404;
 * an old or misspelled name in the slug redirects to the current URL.
 */
export async function loadBrandPage(
  slug: string,
  page: number
): Promise<ExploreStoreBrandResponse> {
  const brandId = parseBrandSlug(slug);
  if (brandId === null) notFound();

  const data = await getCachedBrandPage(brandId, page);
  if (!data || data.products.items.length === 0) notFound();

  if (slug !== buildBrandSlug(data.brand)) {
    permanentRedirect(ROUTES.brand(data.brand, page));
  }
  return data;
}

export async function buildBrandMetadata(
  slug: string,
  page: number
): Promise<Metadata> {
  const { brand } = await loadBrandPage(slug, page);
  const pageSuffix = page > 1 ? ` – Page ${page}` : "";
  const productCount = `${brand.total_products} ${brand.name} ${
    brand.total_products === 1 ? "product" : "products"
  }`;

  const title = `${brand.name} Products – Health Grades & Scores${pageSuffix}`;
  const description = `See ${productCount} with independent FactsScan health grades${
    brand.average_grade ? ` (average grade ${brand.average_grade})` : ""
  }. Check ingredients, nutrition and scores before you buy.${
    page > 1 ? ` Page ${page}.` : ""
  }`;
  const path = ROUTES.brand(brand, page);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | FactsScan`,
      description,
      url: buildAbsoluteUrl(path),
      type: "website",
      images: ["/factsscan-logo.png"],
    },
    twitter: {
      card: "summary",
      title: `${title} | FactsScan`,
      description,
      images: ["/factsscan-logo.png"],
    },
  };
}

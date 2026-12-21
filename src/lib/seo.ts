import { StoreProduct } from "@/components/explore-store/types";
import { ROUTES } from "@/lib/routes";

export const SITE_NAME = "FactsScan";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://factscan.in";

export function buildAbsoluteUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export function buildStoreCatalogJsonLd(products: StoreProduct[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Explore Store — FactsScan",
    description:
      "Search packaged foods, inspect independent health scores, grades, and warnings, and buy verified Grade A & B products.",
    url: buildAbsoluteUrl(ROUTES.store.root),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 20).map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: buildAbsoluteUrl(ROUTES.store.product(product.id)),
        name: `${product.brand} ${product.name}`,
      })),
    },
  };
}

export function buildProductJsonLd(product: StoreProduct) {
  const buyLinks = product.buyLinks ?? [];
  const lowestPrice =
    buyLinks.length > 0
      ? Math.min(...buyLinks.map((link) => link.price))
      : product.price;
  const highestPrice =
    buyLinks.length > 0
      ? Math.max(...buyLinks.map((link) => link.price))
      : product.price;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    description: `${product.brand} ${product.name} (${product.weight}) — FactsScan Health Score ${product.score}/100 (Grade ${product.grade}).`,
    sku: product.id,
    category: product.category,
    url: buildAbsoluteUrl(ROUTES.store.product(product.id)),
    offers:
      buyLinks.length > 1
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: lowestPrice,
            highPrice: highestPrice,
            offerCount: buyLinks.length,
            availability: "https://schema.org/InStock",
          }
        : {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.price,
            availability: "https://schema.org/InStock",
          },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "FactsScan Health Score",
        value: `${product.score}/100`,
      },
      {
        "@type": "PropertyValue",
        name: "FactsScan Health Grade",
        value: product.grade,
      },
    ],
  };
}

import { StoreProduct } from "@/components/explore-store/types";
import { ROUTES } from "@/lib/routes";
import type {
  ExploreStoreBrand,
  ExploreStorePagination,
} from "@/types/exploreStore";

export const SITE_NAME = "FactsScan";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://factsscan.com";

export function buildAbsoluteUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

/** JSON for a `<script>` tag; `<` is escaped so data cannot close the tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildBrandJsonLd(
  brand: ExploreStoreBrand,
  products: StoreProduct[],
  { current_page: page, per_page: perPage }: ExploreStorePagination
) {
  const url = buildAbsoluteUrl(ROUTES.brand(brand, page));
  const breadcrumbs = [
    { name: "Home", path: ROUTES.home },
    { name: "Explore Store", path: ROUTES.store.root },
    { name: brand.name, path: ROUTES.brand(brand) },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map(({ name, path }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: buildAbsoluteUrl(path),
        })),
      },
      {
        "@type": "CollectionPage",
        name: `${brand.name} products — ${SITE_NAME}`,
        url,
        about: { "@type": "Brand", name: brand.name },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: brand.total_products,
          itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: (page - 1) * perPage + index + 1,
            url: buildAbsoluteUrl(ROUTES.store.product(product.id)),
            name: product.name,
          })),
        },
      },
    ],
  };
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

/** "Brand Name", without repeating a brand that the name already includes. */
export function getProductLabel({ brand, name }: StoreProduct): string {
  return name.toLowerCase().includes(brand.toLowerCase())
    ? name
    : `${brand} ${name}`;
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
      ...(product.brandId
        ? {
            url: buildAbsoluteUrl(
              ROUTES.brand({ id: product.brandId, name: product.brand })
            ),
          }
        : {}),
    },
    ...(product.images?.length
      ? {
          image: product.images.map((src) => new URL(src, SITE_URL).toString()),
        }
      : {}),
    description: product.isUnscored
      ? `${getProductLabel(product)} on ${SITE_NAME}.`
      : `${getProductLabel(product)} — FactsScan Health Score ${product.score}/100 (Grade ${product.grade}).`,
    sku: product.id,
    category: product.category,
    url: buildAbsoluteUrl(ROUTES.store.product(product.id)),
    // API products have no price, so they get no offer.
    ...(product.price > 0
      ? {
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
        }
      : {}),
    additionalProperty: product.isUnscored
      ? undefined
      : [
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

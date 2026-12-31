import type { MetadataRoute } from "next";
import { getAllStoreProducts } from "@/components/explore-store/storeService";
import { IS_INDEXING_DISABLED } from "@/lib/indexing";
import { ROUTES } from "@/lib/routes";
import { buildAbsoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (IS_INDEXING_DISABLED) return [];

  const now = new Date();
  const productRoutes: MetadataRoute.Sitemap = getAllStoreProducts().map(
    (product) => ({
      url: buildAbsoluteUrl(ROUTES.store.product(product.id)),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [
    {
      url: buildAbsoluteUrl(ROUTES.home),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: buildAbsoluteUrl(ROUTES.store.root),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...productRoutes,
  ];
}


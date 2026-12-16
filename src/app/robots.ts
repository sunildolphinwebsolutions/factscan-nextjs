import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/routes";
import { buildAbsoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [ROUTES.home, ROUTES.store.root, `${ROUTES.store.root}/`],
        disallow: [ROUTES.store.basket, "/api/"],
      },
    ],
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
  };
}


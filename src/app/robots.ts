import type { MetadataRoute } from "next";
import { IS_INDEXING_DISABLED } from "@/lib/indexing";
import { ROUTES } from "@/lib/routes";
import { buildAbsoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (IS_INDEXING_DISABLED) {
    return {
      rules: [
        // Search engines must be able to open a page to see its `noindex`;
        // a blocked page can still be listed by its URL alone.
        { userAgent: ["Googlebot", "Bingbot"], allow: "/" },
        // Everyone else, including AI crawlers (GPTBot, ClaudeBot, CCBot...).
        { userAgent: "*", disallow: "/" },
      ],
    };
  }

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


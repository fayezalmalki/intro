import type { MetadataRoute } from "next";
import { PRIVATE_PATHS, SITE } from "@/lib/seo";

/** robots.txt: the marketing pages are open; the app and previews are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}

import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/**
 * sitemap.xml: the public pages, each with its other-language twin. The
 * programmatic families (companies, sectors, hiring, roles) join here as
 * their own sitemaps once they launch with v2.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pair = (en: string, ar: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly") =>
    [en, ar].map((url) => ({ url: `${SITE}${url}`, lastModified: now, changeFrequency, priority, alternates: { languages: { en: `${SITE}${en}`, ar: `${SITE}${ar}` } } }));
  return [
    ...pair("/", "/ar", 1, "weekly"),
    ...pair("/about", "/ar/about", 0.9, "monthly"),
    ...pair("/gtm?lang=en", "/gtm?lang=ar", 0.8, "monthly"),
    ...pair("/privacy?lang=en", "/privacy?lang=ar", 0.2, "yearly"),
    ...pair("/terms?lang=en", "/terms?lang=ar", 0.2, "yearly"),
  ];
}

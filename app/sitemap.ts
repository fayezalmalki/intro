import type { MetadataRoute } from "next";
import * as repo from "@/lib/db/repo";
import { SITE } from "@/lib/seo";
import { sharePath } from "@/lib/share";

/**
 * sitemap.xml: the public pages, each with its other-language twin. The
 * programmatic families (companies, sectors, hiring, roles) join here as
 * their own sitemaps once they launch with v2. Shared lookalike answers
 * (/r/<id>, companies only, lib/share.ts isIndexable) are listed after them.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  // The fixed pages never wait on the database: if it fails, the sitemap still answers.
  const shared = await repo.indexableShared().catch(() => []);
  const pair = (en: string, ar: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly") =>
    [en, ar].map((url) => ({ url: `${SITE}${url}`, lastModified: now, changeFrequency, priority, alternates: { languages: { en: `${SITE}${en}`, ar: `${SITE}${ar}` } } }));
  return [
    ...pair("/", "/ar", 1, "weekly"),
    ...pair("/about", "/ar/about", 0.9, "monthly"),
    ...pair("/gtm?lang=en", "/gtm?lang=ar", 0.8, "monthly"),
    ...pair("/privacy?lang=en", "/privacy?lang=ar", 0.2, "yearly"),
    ...pair("/terms?lang=en", "/terms?lang=ar", 0.2, "yearly"),
    ...shared.map((r) => ({ url: `${SITE}${sharePath(r.id)}`, lastModified: new Date(r.updatedAt), changeFrequency: "weekly" as const, priority: 0.5 })),
  ];
}

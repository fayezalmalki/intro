import type { MetadataRoute } from "next";
import { GTM_URLS, PRIVACY_URLS, SITE, TERMS_URLS } from "@/lib/seo";

/**
 * sitemap.xml: the public pages, each with its other-language twin. The
 * programmatic families (companies, sectors, hiring, roles) join here as
 * their own sitemaps once they launch with v2.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  type Freq = "weekly" | "monthly" | "yearly";
  // Every <loc> is the page's own canonical URL; a URL that canonicalises
  // elsewhere would show up in Search Console as "Alternate page".
  const pair = (urls: { en: string; ar: string }, priority: number, changeFrequency: Freq, xDefault = urls.en) =>
    [urls.en, urls.ar].map((url) => ({ url, lastModified: now, changeFrequency, priority, alternates: { languages: { en: urls.en, ar: urls.ar, "x-default": xDefault } } }));
  return [
    ...pair({ en: `${SITE}/`, ar: `${SITE}/ar` }, 1, "weekly"),
    ...pair({ en: `${SITE}/about`, ar: `${SITE}/ar/about` }, 0.9, "monthly"),
    ...pair({ en: `${SITE}/pricing`, ar: `${SITE}/ar/pricing` }, 0.8, "monthly"),
    ...pair({ en: `${SITE}/examples`, ar: `${SITE}/ar/examples` }, 0.8, "monthly"),
    ...pair(GTM_URLS.urls, 0.8, "monthly"),
    ...pair(PRIVACY_URLS.urls, 0.2, "yearly", PRIVACY_URLS.urls.ar),
    ...pair(TERMS_URLS.urls, 0.2, "yearly", TERMS_URLS.urls.ar),
  ];
}

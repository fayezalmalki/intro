import type { MetadataRoute } from "next";
import * as repo from "@/lib/db/repo";
import { GTM_URLS, PRIVACY_URLS, SITE, TERMS_URLS } from "@/lib/seo";
import { MIN_PLACES, placePath } from "@/lib/site/place-pages";

/**
 * sitemap.xml: the public pages, each with its other-language twin. The
 * programmatic families (companies, sectors, hiring, roles) join here as
 * their own sitemaps once they launch with v2.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  type Freq = "weekly" | "monthly" | "yearly";
  // Every <loc> is the page's own canonical URL; a URL that canonicalises
  // elsewhere would show up in Search Console as "Alternate page".
  const pair = (urls: { en: string; ar: string }, priority: number, changeFrequency: Freq, xDefault = urls.en) =>
    [urls.en, urls.ar].map((url) => ({ url, lastModified: now, changeFrequency, priority, alternates: { languages: { en: urls.en, ar: urls.ar, "x-default": xDefault } } }));
  return [
    ...pair({ en: `${SITE}/places`, ar: `${SITE}/ar/places` }, 0.7, "weekly"),
    ...(await placeEntries()),
    ...pair({ en: `${SITE}/`, ar: `${SITE}/ar` }, 1, "weekly"),
    ...pair({ en: `${SITE}/about`, ar: `${SITE}/ar/about` }, 0.9, "monthly"),
    ...pair({ en: `${SITE}/pricing`, ar: `${SITE}/ar/pricing` }, 0.8, "monthly"),
    ...pair({ en: `${SITE}/examples`, ar: `${SITE}/ar/examples` }, 0.8, "monthly"),
    ...pair(GTM_URLS.urls, 0.8, "monthly"),
    ...pair(PRIVACY_URLS.urls, 0.2, "yearly", PRIVACY_URLS.urls.ar),
    ...pair(TERMS_URLS.urls, 0.2, "yearly", TERMS_URLS.urls.ar),
  ];
}

/**
 * The directory pages (/places/<city>/<category>) that are built with at least
 * MIN_PLACES results, in each language that is; a thin one stays out.
 */
async function placeEntries(): Promise<MetadataRoute.Sitemap> {
  const built = await repo.placePageIndex().catch(() => []);
  const pages = new Map<string, { city: string; category: string; langs: Map<"en" | "ar", string> }>();
  for (const b of built) {
    if (b.count < MIN_PLACES) continue;
    const key = `${b.city}/${b.category}`;
    const page = pages.get(key) ?? { city: b.city, category: b.category, langs: new Map() };
    page.langs.set(b.lang, b.builtAt);
    pages.set(key, page);
  }
  return [...pages.values()].flatMap(({ city, category, langs }) => {
    const urls = Object.fromEntries([...langs.keys()].map((l) => [l, `${SITE}${placePath(city, category, l)}`]));
    const languages = { ...urls, ...(urls.en && { "x-default": urls.en }) };
    return [...langs].map(([lang, builtAt]) => ({ url: urls[lang], lastModified: new Date(builtAt), changeFrequency: "monthly" as const, priority: 0.6, alternates: { languages } }));
  });
}

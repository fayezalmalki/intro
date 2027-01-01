/**
 * Search rules for intro.sa (decided 30 Nov 2026).
 *
 * - No personal names on any page search engines can index. Companies,
 *   roles, counts, sectors and dated company signals are fine; names stay
 *   behind a click, masked, as in the app.
 * - Programmatic pages (companies, sectors, hiring, roles) are built from a
 *   seed queue overnight, never when a crawler visits, under a monthly data
 *   budget. A page with too little real data stays out of the index.
 * - Each page has an Arabic and an English URL, linked to each other.
 */
export const SITE = "https://intro.sa";
export const SEO_BUDGET_USD_PER_MONTH = 25;

/** The share preview image (1200x630) in each language; matches the front page. */
export const SHARE_IMAGE = { en: "/brand/share-en.png", ar: "/brand/share-ar.png" } as const;

/**
 * Open Graph and X card tags for a public page, so every page shares with its
 * own title, description, URL and the image in its language.
 */
export function shareMeta(lang: "ar" | "en", title: string, description: string, url: string) {
  const image = { url: SHARE_IMAGE[lang], width: 1200, height: 630, alt: title };
  return {
    openGraph: { title, description, url: url.startsWith("http") ? url : `${SITE}${url}`, siteName: lang === "ar" ? "انترو" : "Intro", locale: lang === "ar" ? "ar_SA" : "en_US", alternateLocale: lang === "ar" ? "en_US" : "ar_SA", type: "website" as const, images: [image] },
    twitter: { card: "summary_large_image" as const, title, description, images: [image.url] },
  };
}

/** App and preview paths that never belong in search. */
export const PRIVATE_PATHS = [
  "/api/", "/am", "/home", "/search", "/new", "/company/", "/person", "/leads", "/outreach", "/requests", "/billing", "/settings", "/team",
  "/welcome", "/activate", "/unlock", "/start", "/resume", "/login", "/signout", "/optout", "/v2", "/ar/v2", "/campaigns",
];

/**
 * Pages whose two languages share a path and differ by ?lang=. Each language
 * gets its own canonical URL, so Google indexes both instead of folding the
 * second into the first; the sitemap lists exactly these URLs.
 */
export function langPair(path: string, base: "en" | "ar") {
  const other = base === "en" ? "ar" : "en";
  const urls = { [base]: `${SITE}${path}`, [other]: `${SITE}${path}?lang=${other}` } as Record<"en" | "ar", string>;
  return { urls, alternates: (lang: "en" | "ar") => ({ canonical: urls[lang], languages: { en: urls.en, ar: urls.ar, "x-default": urls[base] } }) };
}

export const GTM_URLS = langPair("/gtm", "en");
export const PRIVACY_URLS = langPair("/privacy", "ar");
export const TERMS_URLS = langPair("/terms", "ar");

/** JSON-LD for the front door: who we are and the site. */
export function siteJsonLd(locale: "ar" | "en") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE}/#org`, name: "Intro", alternateName: "انترو", url: SITE, logo: `${SITE}/brand/wordmark-en.png`, email: "hello@intro.sa", areaServed: "SA" },
      { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: "Intro", alternateName: "انترو", inLanguage: locale, publisher: { "@id": `${SITE}/#org` } },
    ],
  };
}

/** JSON-LD for the landing: who we are, the product and its prices, and the FAQ shown on the page. */
export function landingJsonLd(input: { locale: "ar" | "en"; url: string; name: string; description: string; faq: { q: string; a: string }[]; packs: { name: string; sar: number; credits: number }[] }) {
  const org = { "@type": "Organization", "@id": `${SITE}/#org`, name: "Intro", alternateName: "انترو", url: SITE, logo: `${SITE}/brand/wordmark-en.png`, email: "hello@intro.sa", areaServed: "SA" };
  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: "Intro", inLanguage: ["ar", "en"], publisher: { "@id": `${SITE}/#org` } },
      {
        "@type": "SoftwareApplication", name: input.name, description: input.description, url: input.url, inLanguage: input.locale,
        applicationCategory: "BusinessApplication", operatingSystem: "Web", publisher: { "@id": `${SITE}/#org` },
        offers: [
          { "@type": "Offer", name: input.locale === "ar" ? "معاينة مجانية" : "Free preview", price: 0, priceCurrency: "SAR" },
          ...input.packs.map((p) => ({ "@type": "Offer", name: p.name, price: p.sar, priceCurrency: "SAR", description: `${p.credits} credits` })),
        ],
      },
      { "@type": "FAQPage", inLanguage: input.locale, mainEntity: input.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
}

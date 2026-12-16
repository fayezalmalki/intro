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

/** App and preview paths that never belong in search. */
export const PRIVATE_PATHS = [
  "/api/", "/am", "/home", "/search", "/new", "/company/", "/person", "/leads", "/outreach", "/requests", "/billing", "/settings",
  "/welcome", "/activate", "/unlock", "/start", "/resume", "/login", "/signout", "/optout", "/v2", "/ar/v2",
];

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

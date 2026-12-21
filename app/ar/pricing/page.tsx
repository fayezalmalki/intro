import type { Metadata } from "next";
import { headers } from "next/headers";
import { PricingPage } from "@/components/site/PricingPage";
import { getSessionUser } from "@/lib/auth";
import { PACKAGES } from "@/lib/billing/packages";
import { landingJsonLd } from "@/lib/seo";
import { pricingAr as t } from "@/lib/site/pricing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: t.meta.title, description: t.meta.description,
  alternates: { canonical: "https://intro.sa/ar/pricing", languages: { en: "https://intro.sa/pricing", ar: "https://intro.sa/ar/pricing", "x-default": "https://intro.sa/pricing" } },
  openGraph: { title: t.meta.title, description: t.meta.description, url: "https://intro.sa/ar/pricing", siteName: "Intro", locale: "ar_SA", type: "website", images: [{ url: "/brand/og-ar.png", width: 1200, height: 630, alt: t.meta.title }] },
  twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/brand/og-ar.png"] },
};

/** Public pricing: packs with what each buys, and a Buy button straight to checkout. Words: lib/site/pricing.ts. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  const ld = landingJsonLd({ locale: "ar", url: "https://intro.sa/ar/pricing", name: t.meta.title, description: t.meta.description, faq: t.faq.items, packs: PACKAGES.map((p) => ({ name: p.ar, sar: p.sar, credits: p.credits })) });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PricingPage t={t} signedIn={signedIn} />
    </>
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { Pitch } from "@/components/site/Pitch";
import { getSessionUser } from "@/lib/auth";
import { PACKAGES } from "@/lib/billing/packages";
import { landingJsonLd } from "@/lib/seo";
import { pitchEn as t } from "@/lib/site/pitch";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: t.meta.title, description: t.meta.description,
  alternates: { canonical: "https://intro.sa/about", languages: { en: "https://intro.sa/about", ar: "https://intro.sa/ar/about" } },
  openGraph: { title: t.meta.title, description: t.meta.description, url: "https://intro.sa/about", siteName: "Intro", locale: "en_US", type: "website", images: [{ url: "/brand/og-en.png", width: 1200, height: 630, alt: t.meta.title }] },
  twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/brand/og-en.png"] },
};

/** About Intro, English: the pitch that used to be the landing. Content: lib/site/pitch.ts; Arabic at /ar/about. The tools are at /. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  const ld = landingJsonLd({ locale: "en", url: "https://intro.sa/about", name: t.meta.title, description: t.meta.description, faq: t.faq.items, packs: PACKAGES.map((p) => ({ name: p.en, sar: p.sar, credits: p.credits })) });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Pitch t={t} signedIn={signedIn} />
    </>
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { Pitch } from "@/components/site/Pitch";
import { getSessionUser } from "@/lib/auth";
import { PACKAGES } from "@/lib/billing/packages";
import { landingJsonLd, shareMeta } from "@/lib/seo";
import { pitchAr as t } from "@/lib/site/pitch";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: t.meta.title, description: t.meta.description,
  alternates: { canonical: "https://intro.sa/ar/about", languages: { en: "https://intro.sa/about", ar: "https://intro.sa/ar/about", "x-default": "https://intro.sa/about" } },
  ...shareMeta("ar", t.meta.title, t.meta.description, "https://intro.sa/ar/about"),
};

/** About Intro, Arabic: the pitch that used to be the landing. English at /about. The tools are at /ar. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  const ld = landingJsonLd({ locale: "ar", url: "https://intro.sa/ar/about", name: t.meta.title, description: t.meta.description, faq: t.faq.items, packs: PACKAGES.map((p) => ({ name: p.ar, sar: p.sar, credits: p.credits })) });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Pitch t={t} signedIn={signedIn} />
    </>
  );
}

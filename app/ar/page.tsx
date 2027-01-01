import type { Metadata } from "next";
import { headers } from "next/headers";
import { Landing } from "@/components/site/Landing";
import { getSessionUser } from "@/lib/auth";
import { siteJsonLd, shareMeta } from "@/lib/seo";
import { LANDING } from "@/lib/site/landing";

export const dynamic = "force-dynamic";

const t = LANDING.ar.meta;

export const metadata: Metadata = {
  title: t.title, description: t.description,
  alternates: { canonical: "https://intro.sa/ar", languages: { en: "https://intro.sa/", ar: "https://intro.sa/ar", "x-default": "https://intro.sa/" } },
  ...shareMeta("ar", t.title, t.description, "https://intro.sa/ar"),
};

/** The front door, Arabic: the search box, the story, the tools and the offer. The older pitch is at /ar/about; English at /. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()).catch(() => null));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd("ar")).replace(/</g, "\\u003c") }} />
      <Landing lang="ar" signedIn={signedIn} />
    </>
  );
}

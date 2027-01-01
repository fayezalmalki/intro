import type { Metadata } from "next";
import { headers } from "next/headers";
import { Landing } from "@/components/site/Landing";
import { getSessionUser } from "@/lib/auth";
import { siteJsonLd, shareMeta } from "@/lib/seo";
import { LANDING } from "@/lib/site/landing";

export const dynamic = "force-dynamic";

const t = LANDING.en.meta;

export const metadata: Metadata = {
  title: t.title, description: t.description,
  alternates: { canonical: "https://intro.sa/", languages: { en: "https://intro.sa/", ar: "https://intro.sa/ar", "x-default": "https://intro.sa/" } },
  ...shareMeta("en", t.title, t.description, "https://intro.sa/"),
};

/** The front door, English: the search box, the story, the tools and the offer. The older pitch is at /about; Arabic at /ar. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()).catch(() => null));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd("en")).replace(/</g, "\\u003c") }} />
      <Landing lang="en" signedIn={signedIn} />
    </>
  );
}

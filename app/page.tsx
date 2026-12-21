import type { Metadata } from "next";
import { headers } from "next/headers";
import { Tools } from "@/components/site/Tools";
import { getSessionUser } from "@/lib/auth";
import { siteJsonLd } from "@/lib/seo";
import { TOOLS_PAGE } from "@/lib/site/tools";

export const dynamic = "force-dynamic";

const t = TOOLS_PAGE.en.meta;

export const metadata: Metadata = {
  title: t.title, description: t.description,
  alternates: { canonical: "https://intro.sa/", languages: { en: "https://intro.sa/", ar: "https://intro.sa/ar", "x-default": "https://intro.sa/" } },
  openGraph: { title: t.title, description: t.description, url: "https://intro.sa/", siteName: "Intro", locale: "en_US", type: "website", images: [{ url: "/brand/og-en.png", width: 1200, height: 630, alt: t.title }] },
  twitter: { card: "summary_large_image", title: t.title, description: t.description, images: ["/brand/og-en.png"] },
};

/** The front door, English: the tools. The pitch is at /about; Arabic at /ar. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()).catch(() => null));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd("en")).replace(/</g, "\\u003c") }} />
      <Tools lang="en" signedIn={signedIn} />
    </>
  );
}

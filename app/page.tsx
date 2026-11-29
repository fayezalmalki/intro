import type { Metadata } from "next";
import { headers } from "next/headers";
import { Pitch } from "@/components/site/Pitch";
import { getSessionUser } from "@/lib/auth";
import { pitchEn as t } from "@/lib/site/pitch";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: t.meta.title, description: t.meta.description,
  alternates: { canonical: "https://intro.sa/", languages: { en: "https://intro.sa/", ar: "https://intro.sa/ar" } },
  openGraph: { title: t.meta.title, description: t.meta.description, url: "https://intro.sa/", siteName: "Intro", locale: "en_US", type: "website", images: [{ url: "/brand/og-en.png", width: 1200, height: 630, alt: t.meta.title }] },
  twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/brand/og-en.png"] },
};

/** The English site. Content: lib/site/pitch.ts; Arabic at /ar. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  return <Pitch t={t} signedIn={signedIn} />;
}

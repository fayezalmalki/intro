import type { Metadata } from "next";
import { headers } from "next/headers";
import { Tools } from "@/components/site/Tools";
import { getSessionUser } from "@/lib/auth";
import * as repo from "@/lib/db/repo";
import { TOOLS_PAGE } from "@/lib/site/tools";

export const dynamic = "force-dynamic";

const t = TOOLS_PAGE.ar.meta;

export const metadata: Metadata = {
  title: t.title, description: t.description,
  alternates: { canonical: "https://intro.sa/ar", languages: { en: "https://intro.sa/", ar: "https://intro.sa/ar" } },
  openGraph: { title: t.title, description: t.description, url: "https://intro.sa/ar", siteName: "Intro", locale: "ar_SA", type: "website", images: [{ url: "/brand/og-ar.png", width: 1200, height: 630, alt: t.title }] },
  twitter: { card: "summary_large_image", title: t.title, description: t.description, images: ["/brand/og-ar.png"] },
};

/** The front door, Arabic: the tools. The pitch is at /ar/about; English at /. */
export default async function Page() {
  const [user, recent] = await Promise.all([getSessionUser(await headers()).catch(() => null), repo.recentShared().catch(() => [])]);
  return <Tools lang="ar" signedIn={Boolean(user)} recent={recent} />;
}

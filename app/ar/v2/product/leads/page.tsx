import type { Metadata } from "next";
import { headers } from "next/headers";
import { LeadsPage } from "@/components/site/v2/V2Pages";
import { getSessionUser } from "@/lib/auth";
import { v2Ar as t } from "@/lib/site/v2";
import { pagesAr as p } from "@/lib/site/v2-pages";

export const dynamic = "force-dynamic";

/** v2 preview page; kept out of search until v2 replaces the live site. */
export const metadata: Metadata = {
  title: "العملاء والمتابعة | انترو", description: p.leads.meta,
  robots: { index: false, follow: false },
  alternates: { languages: { en: "/v2/product/leads", ar: "/ar/v2/product/leads" } },
};

export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  return <LeadsPage t={t} p={p} signedIn={signedIn} />;
}

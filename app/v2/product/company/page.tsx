import type { Metadata } from "next";
import { headers } from "next/headers";
import { CompanyPage } from "@/components/site/v2/V2Pages";
import { getSessionUser } from "@/lib/auth";
import { v2En as t } from "@/lib/site/v2";
import { pagesEn as p } from "@/lib/site/v2-pages";

export const dynamic = "force-dynamic";

/** v2 preview page; kept out of search until v2 replaces the live site. */
export const metadata: Metadata = {
  title: "Open any company | Intro", description: p.company.meta,
  robots: { index: false, follow: false },
  alternates: { languages: { en: "/v2/product/company", ar: "/ar/v2/product/company" } },
};

export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  return <CompanyPage t={t} p={p} signedIn={signedIn} />;
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProductPage } from "@/components/site/v2/V2Pages";
import { getSessionUser } from "@/lib/auth";
import { v2Ar as t } from "@/lib/site/v2";
import { pagesAr as p } from "@/lib/site/v2-pages";

export const dynamic = "force-dynamic";

/** v2 preview page; kept out of search until v2 replaces the live site. */
export const metadata: Metadata = {
  title: "المنتج | انترو", description: p.product.meta,
  robots: { index: false, follow: false },
  alternates: { languages: { en: "/v2/product", ar: "/ar/v2/product" } },
};

export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  return <ProductPage t={t} p={p} signedIn={signedIn} />;
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { V2 } from "@/components/site/v2/V2";
import { getSessionUser } from "@/lib/auth";
import { v2Ar as t } from "@/lib/site/v2";

export const dynamic = "force-dynamic";

/** Landing v2 in Arabic, preview only: not linked from the site and kept out of search until it replaces "/ar". */
export const metadata: Metadata = {
  title: t.meta.title, description: t.meta.description,
  robots: { index: false, follow: false },
  alternates: { languages: { en: "/v2", ar: "/ar/v2" } },
};

export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()));
  return <V2 t={t} signedIn={signedIn} />;
}

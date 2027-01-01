import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GtmExplorer } from "@/components/site/GtmExplorer";
import { GtmShell } from "@/components/site/GtmShell";
import { cleanDomain } from "@/lib/pending";
import { shareMeta } from "@/lib/seo";

type P = { params: Promise<{ domain: string }>; searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const domain = cleanDomain(decodeURIComponent((await params).domain)) ?? "";
  const lang = (await searchParams).lang === "ar" ? "ar" : "en";
  const title = lang === "ar" ? `خطة السوق لـ ${domain} | انترو` : `GTM plan for ${domain} | Intro`;
  const description = lang === "ar" ? `من يشتري من ${domain} في السعودية، والشركات المستهدفة، وصاحب القرار في كل منها.` : `Who buys from ${domain} in Saudi Arabia, the companies to target, and who decides at each.`;
  return {
    title, description,
    alternates: { canonical: `/gtm/${domain}` },
    ...shareMeta(lang, title, description, `/gtm/${domain}${lang === "ar" ? "?lang=ar" : ""}`),
    // The plan renders in the browser for now; index it once it renders on the server.
    robots: { index: false, follow: true },
  };
}

export default async function GtmPage({ params, searchParams }: P) {
  const domain = cleanDomain(decodeURIComponent((await params).domain));
  if (!domain) notFound();
  const lang = (await searchParams).lang === "ar" ? "ar" : "en";
  const signupHref = `/login?lang=${lang}&next=${encodeURIComponent(`/company/${domain}?lang=${lang}`)}`;
  return (
    <GtmShell lang={lang} switchHref={`/gtm/${domain}?lang=${lang === "ar" ? "en" : "ar"}`}>
      <GtmExplorer lang={lang} domain={domain} signupHref={signupHref} />
    </GtmShell>
  );
}

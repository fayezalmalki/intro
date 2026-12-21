import type { Metadata } from "next";
import { headers } from "next/headers";
import { Examples } from "@/components/site/Examples";
import { ToolsShell } from "@/components/site/ToolsShell";
import { getSessionUser } from "@/lib/auth";
import { EXAMPLES_PAGE } from "@/lib/site/examples";

export const dynamic = "force-dynamic";

const t = EXAMPLES_PAGE.en;

export const metadata: Metadata = {
  title: t.meta.title, description: t.meta.description,
  alternates: { canonical: "https://intro.sa/examples", languages: { en: "https://intro.sa/examples", ar: "https://intro.sa/ar/examples", "x-default": "https://intro.sa/examples" } },
  openGraph: { title: t.meta.title, description: t.meta.description, url: "https://intro.sa/examples", siteName: "Intro", locale: "en_US", type: "website", images: [{ url: "/brand/og-en.png", width: 1200, height: 630, alt: t.meta.title }] },
};

/** Every starter, searchable: lib/site/examples.ts. */
export default async function Page() {
  const signedIn = Boolean(await getSessionUser(await headers()).catch(() => null));
  return (
    <ToolsShell lang="en" signedIn={signedIn} otherHref="/ar/examples">
      <section className="mb-8 flex max-w-[720px] flex-col gap-3">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{t.eyebrow}</span>
        <h1 className="display font-display text-[34px] leading-[1.1] font-medium tracking-[-1.2px] text-ink sm:text-[44px]">{t.heading}</h1>
        <p className="text-[16px] leading-[1.65] rtl:leading-[1.85]" style={{ color: "#5f5c54" }}>{t.sub}</p>
      </section>
      <Examples lang="en" />
    </ToolsShell>
  );
}

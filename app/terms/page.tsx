import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";
import { terms } from "@/lib/site/legal";
import { TERMS_URLS } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  return { title: lang === "en" ? "Terms | Intro" : "الشروط | انترو", description: terms[lang].intro, alternates: TERMS_URLS.alternates(lang) };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  return <Legal doc={terms[lang]} lang={lang} other={lang === "ar" ? { href: "/terms?lang=en", label: "English" } : { href: "/terms?lang=ar", label: "العربية" }} />;
}

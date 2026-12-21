import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";
import { privacy } from "@/lib/site/legal";
import { PRIVACY_URLS } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  return { title: lang === "en" ? "Privacy | Intro" : "الخصوصية | انترو", description: privacy[lang].intro, alternates: PRIVACY_URLS.alternates(lang) };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  return <Legal doc={privacy[lang]} lang={lang} other={lang === "ar" ? { href: "/privacy?lang=en", label: "English" } : { href: "/privacy?lang=ar", label: "العربية" }} />;
}

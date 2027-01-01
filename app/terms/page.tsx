import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";
import { terms } from "@/lib/site/legal";
import { TERMS_URLS, shareMeta } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  const title = lang === "en" ? "Terms of service | Intro" : "شروط الاستخدام | انترو";
  const description = lang === "en" ? "The terms for using Intro (intro.sa): accounts, credits and payments, acceptable use, and your data." : "شروط استخدام انترو (intro.sa): الحساب، والرصيد والدفع، والاستخدام المقبول، وبياناتك.";
  return { title, description, alternates: TERMS_URLS.alternates(lang), ...shareMeta(lang, title, description, TERMS_URLS.urls[lang]) };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  return <Legal doc={terms[lang]} lang={lang} other={lang === "ar" ? { href: "/terms?lang=en", label: "English" } : { href: "/terms?lang=ar", label: "العربية" }} />;
}

import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";
import { privacy } from "@/lib/site/legal";
import { PRIVACY_URLS, shareMeta } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  const title = lang === "en" ? "Privacy policy | Intro" : "سياسة الخصوصية | انترو";
  const description = lang === "en" ? "What Intro collects, why, how long it keeps it, and the choices you have under Saudi Arabia's Personal Data Protection Law (PDPL)." : "ما الذي يجمعه انترو ولماذا، وكم يحتفظ به، وخياراتك وفق نظام حماية البيانات الشخصية في المملكة العربية السعودية.";
  return { title, description, alternates: PRIVACY_URLS.alternates(lang), ...shareMeta(lang, title, description, PRIVACY_URLS.urls[lang]) };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = (await searchParams).lang === "en" ? "en" : "ar";
  return <Legal doc={privacy[lang]} lang={lang} other={lang === "ar" ? { href: "/privacy?lang=en", label: "English" } : { href: "/privacy?lang=ar", label: "العربية" }} />;
}

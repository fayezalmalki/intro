import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { CompanyView } from "@/components/app/CompanyView";
import { pickLang } from "@/components/site/AuthShell";
import { Icon } from "@/components/site/ui";
import * as repo from "@/lib/db/repo";
import { pageAccount } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Company · Intro" };

export default async function CompanyPage({ params, searchParams }: { params: Promise<{ domain: string }>; searchParams: Promise<{ lang?: string; role?: string; goal?: string }> }) {
  const domain = decodeURIComponent((await params).domain).toLowerCase().replace(/^www\./, "");
  const { lang: l, role, goal } = await searchParams;
  const account = await pageAccount(`/company/${domain}`);
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const credits = await repo.creditBalance(account.id);
  return (
    <AppShell account={account} lang={lang} on="company" credits={credits}>
      <a href={`/search?lang=${lang}&mode=companies`} className="mb-4 inline-flex items-center gap-1.5 text-[13.5px] text-muted hover:text-ink">
        <Icon name="arrow-right" size={14} className="rotate-180 rtl:rotate-0" />{lang === "ar" ? "البحث" : "Search"}
      </a>
      <CompanyView lang={lang} domain={domain} credits={credits} role={role?.slice(0, 80)} goal={goal} />
    </AppShell>
  );
}

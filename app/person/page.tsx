import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { PersonView } from "@/components/app/PersonView";
import { SearchTop } from "@/components/app/SearchTop";
import { pickLang } from "@/components/site/AuthShell";
import * as repo from "@/lib/db/repo";
import { pageAccount } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Person · Intro" };

/** /person?email= — a work email typed into search: who it is, and their peers. */
export default async function PersonPage({ searchParams }: { searchParams: Promise<{ email?: string; lang?: string }> }) {
  const { email = "", lang: l } = await searchParams;
  const account = await pageAccount(`/person?email=${encodeURIComponent(email)}`);
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const credits = await repo.creditBalance(account.id);
  return (
    <AppShell account={account} lang={lang} on="search" mode="people" credits={credits}>
      <div className="flex flex-col gap-6">
        <SearchTop lang={lang} active="people" heading={false} />
        <PersonView lang={lang} email={email.trim().toLowerCase()} credits={credits} />
      </div>
    </AppShell>
  );
}

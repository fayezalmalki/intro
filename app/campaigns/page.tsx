import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { CampaignBuilder } from "@/components/app/CampaignBuilder";
import { PageHeader } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { CITIES, goalById, suggestedGoals } from "@/lib/campaigns/goals";
import { purposeForUseCase } from "@/lib/campaigns/message";
import { findTargets } from "@/lib/campaigns/targets";
import { campaignUniverse } from "@/lib/campaigns/universe";
import * as repo from "@/lib/db/repo";
import { pageAccount } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Campaigns · Intro" };

/**
 * Campaigns: ready company lists by goal (a kind of company, a sector,
 * companies growing now, local businesses), each with who to reach there and
 * one message for the whole list. ?t=<goal> opens a goal (public links, shared
 * with careers.sa where the goal is the same); ?city= for local businesses.
 */
export default async function CampaignsPage({ searchParams }: { searchParams: Promise<{ lang?: string; t?: string; city?: string }> }) {
  const p = await searchParams;
  const qs = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]).toString();
  const account = await pageAccount(`/campaigns${qs ? `?${qs}` : ""}`);
  const lang = pickLang(p.lang, undefined, account.locale ?? "ar");
  const credits = await repo.creditBalance(account.id);
  const goal = goalById(p.t);
  const city = CITIES.find((c) => c.id === p.city) ?? CITIES[0];
  const initial = goal ? findTargets(await campaignUniverse("SA"), goal, { city: goal.query.places ? city.en : undefined, limit: 100 }) : null;
  const L = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <AppShell account={account} lang={lang} on="campaigns" credits={credits}>
      <div className="flex flex-col gap-8">
        <PageHeader
          title={L("Campaigns", "الحملات")}
          sub={L(
            "Pick a ready list of companies for your goal, choose who to reach at each, and write one message that fits them all.",
            "اختر قائمة شركات جاهزة لهدفك، وحدد من تتواصل معه في كل شركة، واكتب رسالة واحدة تناسبها كلها.",
          )}
        />
        <CampaignBuilder
          lang={lang}
          suggested={suggestedGoals(account.useCase)}
          goalId={goal?.id ?? null}
          cityId={city.id}
          initial={initial}
          purpose={purposeForUseCase(account.useCase)}
          sender={{ name: account.displayName, company: account.company ?? "" }}
        />
      </div>
    </AppShell>
  );
}

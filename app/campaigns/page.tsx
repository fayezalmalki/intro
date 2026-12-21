import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { CampaignBuilder } from "@/components/app/CampaignBuilder";
import { PageHeader } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { CAMPAIGN_GOALS, CITIES, CUSTOM_GOAL, goalById, suggestedGoals } from "@/lib/campaigns/goals";
import { cleanTargeting } from "@/lib/campaigns/targeting";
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
export default async function CampaignsPage({ searchParams }: { searchParams: Promise<{ lang?: string; t?: string; city?: string; list?: string }> }) {
  const p = await searchParams;
  const qs = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]).toString();
  const account = await pageAccount(`/campaigns${qs ? `?${qs}` : ""}`);
  const lang = pickLang(p.lang, undefined, account.locale ?? "ar");
  const [credits, lists, universe] = await Promise.all([repo.creditBalance(account.id), repo.listLeadLists(account.id), campaignUniverse("SA")]);
  // ?list=<id> opens one of the account's own lists: its goal, filter and kept companies.
  const list = p.list ? lists.find((l) => l.id === p.list) ?? null : null;
  const goal = list ? goalById(list.goal) ?? CUSTOM_GOAL : goalById(p.t);
  const filter = cleanTargeting(list?.targeting ?? {});
  const city = CITIES.find((c) => c.id === p.city) ?? CITIES[0];
  const initial = goal ? findTargets(universe, goal, { city: goal.query.places ? city.en : undefined, limit: 100, filter }) : null;
  // Every ready-made list's size right now: free, from the same directory.
  const counts = Object.fromEntries(CAMPAIGN_GOALS.map((g) => [g.id, findTargets(universe, g, { limit: 1 }).total]));
  const L = (en: string, ar: string) => (lang === "ar" ? ar : en);

  return (
    <AppShell account={account} lang={lang} on="campaigns" credits={credits}>
      <div className="flex flex-col gap-8">
        <PageHeader
          title={L("Campaigns", "الحملات")}
          sub={L(
            "Pick a ready list of companies or target your own by city, sector, size and type, save it as one of your lists, and write one message that fits them all.",
            "اختر قائمة شركات جاهزة أو استهدف بنفسك حسب المدينة والقطاع والحجم والنوع، واحفظها ضمن قوائمك، واكتب رسالة واحدة تناسبها كلها.",
          )}
        />
        <CampaignBuilder
          lang={lang}
          suggested={suggestedGoals(account.useCase)}
          goalId={goal?.id ?? null}
          cityId={city.id}
          initial={initial}
          counts={counts}
          lists={lists.map((l) => ({ id: l.id, name: l.name, goal: l.goal, targeting: l.targeting, companies: l.companies.length, leads: l.leads, expected: l.expected }))}
          openList={list ? { id: list.id, name: list.name, companies: list.companies, expected: list.expected } : null}
          initialFilter={filter}
          purpose={purposeForUseCase(account.useCase)}
          sender={{ name: account.displayName, company: account.company ?? "" }}
        />
      </div>
    </AppShell>
  );
}

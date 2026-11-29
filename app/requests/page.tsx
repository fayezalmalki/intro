import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { Badge, Btn, Card, Empty, PageHeader, Starter, Tip } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { Icon } from "@/components/site/ui";
import { GOAL_LABEL, REQUEST_STATUS } from "@/lib/app-copy";
import * as repo from "@/lib/db/repo";
import { discardRequestAction } from "@/lib/actions";
import { loadMyRequests } from "@/lib/db/loaders";
import { presetHref } from "@/lib/search/presets";
import { pageAccount } from "@/lib/session";
import { USE_CASES } from "@/lib/site/use-cases";
import type { Db } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Lists · Intro" };

const C = {
  en: {
    title: "Your full lists", sub: "Every goal you've handed us, and where it stands.", newReq: "New list",
    open: "Open", people: (n: number) => `${n} people`, sent: (n: number) => `${n} contacted`,
    kpis: { open: "Open", matched: "People found", sent: "Contacted", replies: "Reply rate" },
    empty: "No requests yet", emptySub: "Describe a goal in one sentence. We'll find the people, explain why each matters now, and draft the first message.",
    write: "Write a goal", orStart: "Or start from one of these",
    observer: "Activate sending to reach out under your name.", observerPending: "Activation is under review. We'll email you.",
    observerSub: "You can still create requests, see matches, and reveal verified emails.", activate: "Activate sending",
  },
  ar: {
    title: "قوائمك الكاملة", sub: "كل هدف عطيتنا إياه، ووين وصل.", newReq: "قائمة جديدة",
    open: "افتح", people: (n: number) => `${n} أشخاص`, sent: (n: number) => `تواصلت مع ${n}`,
    kpis: { open: "مفتوحة", matched: "أشخاص مرشّحون", sent: "تم التواصل", replies: "نسبة الرد" },
    empty: "ما عندك طلبات بعد", emptySub: "اكتب هدفك في جملة، ونلقى لك الأشخاص، ونوضح ليش كل واحد مهم الحين، ونكتب أول رسالة.",
    write: "اكتب هدفًا", orStart: "أو ابدأ من واحد من هذي",
    observer: "فعّل الإرسال عشان تتواصل باسمك.", observerPending: "طلب التفعيل قيد المراجعة، ونراسلك أول ما يتفعّل.",
    observerSub: "تقدر من الحين تنشئ القوائم وتشوف المطابقات وتكشف البريد الموثّق.", activate: "فعّل الإرسال",
  },
};

export default async function MyRequestsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang: l } = await searchParams;
  const account = await pageAccount("/requests");
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  const db = await loadMyRequests(account.id);
  const rows = [...db.requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // The request loader doesn't carry the ledger, so its balance read 0.
  const credits = await repo.creditBalance(account.id);

  return (
    <AppShell account={account} lang={lang} on="requests" credits={credits}>
      <div className="flex flex-col gap-6">
        <PageHeader title={t.title} sub={t.sub} actions={<Btn href={`/search?mode=list&lang=${lang}`} icon="plus">{t.newReq}</Btn>} />


        {rows.length === 0 ? (
          <Empty icon="file-text" title={t.empty} body={t.emptySub}>
            <Btn href={`/search?mode=list&lang=${lang}`} icon="sparkles">{t.write}</Btn>
            <span className="pt-2 text-[13px] font-medium text-subtle">{t.orStart}</span>
            <ul className="grid w-full gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {USE_CASES[lang].map((u, i) => <li key={u.id}><Starter href={presetHref(u.id, lang)} icon={u.icon} title={u.name} body={u.example} tone={i} /></li>)}
            </ul>
          </Empty>
        ) : (
          <>
            <Kpis db={db} t={t} />
            <ul className="flex flex-col gap-2">
              {rows.map((r) => {
                const none = noMatches(db, r.id);
                const s = none ? { tone: "accent" as const, en: "No matches, refine it", ar: "ما لقينا تطابق، عدّل القائمة" } : REQUEST_STATUS[r.status];
                const matched = matchedIn(db, r.id);
                const contacted = db.outreach.filter((o) => o.requestId === r.id && o.status !== "none").length;
                return (
                  <li key={r.id}>
                    <a data-testid="request-row" href={r.status === "intent_review" ? `/requests/${r.id}/confirm?lang=${lang}` : `/requests/${r.id}?lang=${lang}`}
                      className="flex flex-wrap items-center gap-3 rounded-[16px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line transition-colors hover:bg-surface-3">
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-[15px] font-medium text-ink" dir="auto">{lang === "ar" ? r.brief?.summaryAr ?? r.rawText : r.rawText}</span>
                        <span className="flex flex-wrap items-center gap-2 text-[12.5px] text-subtle">
                          {r.brief && <Badge>{GOAL_LABEL[r.brief.goalType]?.[lang] ?? r.brief.goalType}</Badge>}
                          {matched > 0 && <span>{t.people(matched)}</span>}
                          {contacted > 0 && <span>· {t.sent(contacted)}</span>}
                          <span>· {new Date(r.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB", { day: "numeric", month: "short", timeZone: "Asia/Riyadh" })}</span>
                        </span>
                      </span>
                      <Badge tone={s.tone} dot>{s[lang]}</Badge>
                      <Icon name="arrow-right" flip className="text-subtle" />
                    </a>
                    {r.status === "intent_review" && (
                      <form action={discardRequestAction} className="flex justify-end px-2 pt-1">
                        <input type="hidden" name="requestId" value={r.id} /><input type="hidden" name="lang" value={lang} />
                        <button type="submit" data-testid="discard-request" className="cursor-pointer text-[12.5px] text-subtle hover:text-accent-ink">{lang === "ar" ? "احذف المسودة" : "Discard draft"}</button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </AppShell>
  );
}

function Kpis({ db, t }: { db: Db; t: (typeof C)["en"] }) {
  const open = db.requests.filter((r) => r.status !== "closed").length;
  const matched = db.pipelines.filter((p) => p.status === "published").reduce((n, p) => n + p.items.length, 0);
  const sent = db.outreach.filter((o) => o.status !== "none");
  const answered = sent.filter((o) => ["replied", "accepted", "declined"].includes(o.status)).length;
  const items = [
    { k: t.kpis.open, v: String(open) },
    { k: t.kpis.matched, v: String(matched) },
    { k: t.kpis.sent, v: String(sent.length) },
    { k: t.kpis.replies, v: sent.length ? `${Math.round((answered / sent.length) * 100)}%` : "—" },
  ];
  return (
    <Card className="grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x rtl:sm:divide-x-reverse">
      {items.map((i) => (
        <div key={i.k} className="flex flex-col gap-1 p-4">
          <span className="text-[12.5px] text-subtle">{i.k}</span>
          <span className="font-display text-[26px] font-medium tracking-[-0.8px] text-ink">{i.v}</span>
        </div>
      ))}
    </Card>
  );
}

function matchedIn(db: Db, requestId: string): number {
  const published = db.pipelines
    .filter((p) => p.requestId === requestId && p.status === "published")
    .sort((a, b) => b.version - a.version)[0];
  return published?.items.length ?? 0;
}

/** Sourcing finished and found nobody: the latest pipeline exists and is empty. */
function noMatches(db: Db, requestId: string): boolean {
  const latest = db.pipelines.filter((p) => p.requestId === requestId).sort((a, b) => b.version - a.version)[0];
  return Boolean(latest) && latest.items.length === 0;
}

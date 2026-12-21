import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { pickLang } from "@/components/site/AuthShell";
import { Illustration } from "@/components/site/Illustration";
import { Icon, cx } from "@/components/site/ui";
import { LeadsWorkspace, type LeadsView, type WsLead } from "@/components/app/LeadsWorkspace";
import * as repo from "@/lib/db/repo";
import { loadMyRequests } from "@/lib/db/loaders";
import { pageAccount } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leads · Intro" };

const C = {
  en: {
    title: "Your leads", sub: (n: number, v: number) => `${n} saved · ${v} with a verified email`,
    empty: "Your relationships start here", emptySub: "Save anyone from search or a company page, then follow them from saved to meeting, with your notes and the date of your next step.", emptyWays: "Or bring the people you already know:", start: "Find people",
    export: "Export CSV", exportHint: "Your saved leads, for your own CRM or sheet. Exporting is free and contacts no one.",
    search: "Search name, company or title", all: "All", revealed: "Email revealed", locked: "Not revealed",
    none: "No leads match this filter.", clear: "Clear",
    head: { person: "Person", company: "Company", email: "Email", saved: "Saved" },
    lockedCell: "Not revealed", verified: "Verified", unconfirmed: "Unconfirmed", notFound: "Not found",
    suggestTitle: "Find more people like these", suggestBody: "A full list picks the best-fit people for your goal, with why now and a first line. 5 credits, refunded if we find no one.", suggestCta: "Start a full list",
    add: "Add a lead", import: "Import", outreach: "Outreach", board: "Board", list: "List", tag: "Tag", nextStep: "Next",
    imported: (n: number, k: number) => `Imported ${n} lead${n === 1 ? "" : "s"}${k ? ` · ${k} row(s) skipped (need a name and a company)` : ""}.`,
    emptyCrm: "Your leads work without sending anything from Intro.",
    lists: "Your lists", allLeads: "All leads", newList: "+ New list", listTargeting: "Its targeting",
    listEmpty: "No leads on this list yet. Select leads under All leads and use \"Add to list\", or save places to it.",
    due: "Follow-up due", stages: { saved: "", contacted: "Contacted", replied: "Replied", meeting: "Meeting", closed: "Closed" } as Record<string, string>,
  },
  ar: {
    title: "عملاؤك المحتملون", sub: (n: number, v: number) => `${n} محفوظ · ${v} ببريد موثّق`,
    empty: "علاقاتك تبدأ هنا", emptySub: "احفظ أي شخص من البحث أو صفحة شركة، وتابعه من «محفوظ» إلى «اجتماع»، مع ملاحظاتك وموعد خطوتك الجاية.", emptyWays: "أو أضف الأشخاص اللي تعرفهم:", start: "ابحث عن أشخاص",
    export: "تنزيل CSV", exportHint: "عملاؤك المحفوظون لأدواتك أو جدولك. التنزيل مجاني وما نتواصل مع أحد.",
    search: "ابحث بالاسم أو الشركة أو المنصب", all: "الكل", revealed: "بريد مكشوف", locked: "غير مكشوف",
    none: "ما فيه عملاء بهذا الفلتر.", clear: "مسح",
    head: { person: "الشخص", company: "الشركة", email: "البريد", saved: "تاريخ الحفظ" },
    lockedCell: "لم يُكشف بعد", verified: "موثّق", unconfirmed: "غير مؤكد", notFound: "ما لقيناه",
    suggestTitle: "تبي ناس زي هؤلاء؟", suggestBody: "القائمة الكاملة تختار أنسب الأشخاص لهدفك، ومع كل واحد ليش الحين وأول سطر. ٥ أرصدة، وترجع إذا ما لقينا أحد.", suggestCta: "ابدأ قائمة كاملة",
    add: "أضف عميلًا", import: "استيراد", outreach: "التواصل", board: "لوحة", list: "قائمة", tag: "وسم", nextStep: "التالي",
    imported: (n: number, k: number) => `استوردنا ${n} عميل${k ? ` · تخطينا ${k} صف (يلزم الاسم والشركة)` : ""}.`,
    emptyCrm: "قائمة عملائك تشتغل بدون ما ترسل شيئًا من انترو",
    lists: "قوائمك", allLeads: "كل العملاء", newList: "+ قائمة جديدة", listTargeting: "استهدافها",
    listEmpty: "ما فيه عملاء في هذه القائمة بعد. حدد عملاء من «كل العملاء» واختر «أضف إلى قائمة»، أو احفظ أنشطة فيها.",
    due: "حان موعد المتابعة", stages: { saved: "", contacted: "تواصلت", replied: "ردّ", meeting: "اجتماع", closed: "مغلق" } as Record<string, string>,
  },
};

type Show = "all" | "revealed" | "locked";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ lang?: string; q?: string; show?: string; view?: string; tag?: string; list?: string; imported?: string; skipped?: string }> }) {
  const { lang: l, q: rawQ, show: rawShow, view: rawView, tag, list: rawList, imported, skipped } = await searchParams;
  const account = await pageAccount("/leads");
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  const [everyone, credits, mine, lists] = await Promise.all([repo.listLeads(account.id), repo.creditBalance(account.id), loadMyRequests(account.id), repo.listLeadLists(account.id)]);
  // ?list=<id>: one list's own board; the counts and filters below are that list's.
  const list = rawList ? lists.find((x) => x.id === rawList) ?? null : null;
  const all = list ? everyone.filter((r) => r.listId === list.id) : everyone;
  const suggestList = all.length >= 5 && mine.requests.length === 0;

  const show: Show = rawShow === "revealed" || rawShow === "locked" ? rawShow : "all";
  const q = (rawQ ?? "").trim().toLowerCase().slice(0, 80);
  const revealedCount = all.filter((r) => r.email).length;
  const view: LeadsView = rawView === "list" || rawView === "companies" ? rawView : "board";
  const tags = [...new Set(all.flatMap((r) => r.tags ?? []))].sort();
  const rows = all
    .filter((r) => !tag || (r.tags ?? []).includes(tag))
    .filter((r) => (show === "revealed" ? r.email : show === "locked" ? !r.email : true))
    .filter((r) => !q || [r.person.latin, r.person.title, r.person.company, r.person.companyDomain].some((v) => v?.toLowerCase().includes(q)));
  const href = (s: Show, withQ = true, v: string = view, tg: string | undefined = tag, li: string | undefined = list?.id) =>
    `/leads?${new URLSearchParams({ lang, ...(v !== "board" && { view: v }), ...(s !== "all" && { show: s }), ...(withQ && q && { q }), ...(tg && { tag: tg }), ...(li && { list: li }) })}`;

  return (
    <AppShell account={account} lang={lang} on="leads" credits={credits}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h1 className="display font-display text-[30px] leading-[1.1] font-medium tracking-[-1px] text-ink">{list ? list.name : t.title}</h1>
            <p className="text-[15px] text-muted">{t.sub(all.length, revealedCount)}</p>
          </div>
          {everyone.length > 0 && <div className="flex flex-wrap gap-2">
            {all.length > 0 && (
              <a href="/api/leads/export" title={t.exportHint} className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">
                <Icon name="file-text" size={14} />{t.export}
              </a>
            )}
            <a href={`/leads/import?lang=${lang}`} className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="inbox" size={14} />{t.import}</a>
            <a href={`/leads/new?lang=${lang}`} data-testid="add-lead" className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="plus" size={14} />{t.add}</a>
            <a href={`/outreach?lang=${lang}`} data-testid="open-outreach" className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="send" size={14} />{t.outreach}</a>
            <a href={`/search?lang=${lang}`} className="flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-[14px] font-medium text-white hover:bg-brand-2"><Icon name="search" size={14} />{t.start}</a>
          </div>}
        </div>

        {lists.length > 0 && (
          <nav aria-label={t.lists} className="flex flex-wrap items-center gap-2" data-testid="lead-lists">
            <a href={href("all", false, view, undefined, "")} aria-current={!list ? "true" : undefined}
              className={cx("rounded-full px-3 py-1.5 text-[13px] font-medium", !list ? "bg-ink text-white" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface")}>
              {t.allLeads} <span className="opacity-70">{everyone.length}</span>
            </a>
            {lists.map((x) => (
              <a key={x.id} href={href("all", false, view, undefined, x.id)} aria-current={list?.id === x.id ? "true" : undefined}
                className={cx("rounded-full px-3 py-1.5 text-[13px] font-medium", list?.id === x.id ? "bg-ink text-white" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface")}>
                {x.name} <span className="opacity-70">{x.leads}</span>
              </a>
            ))}
            <a href={`/campaigns?lang=${lang}`} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-brand hover:bg-mint">{t.newList}</a>
            {list && <a href={`/campaigns?${new URLSearchParams({ list: list.id, lang })}`} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-brand hover:bg-mint">{t.listTargeting}</a>}
          </nav>
        )}

        {list && all.length === 0 ? (
          <p className="rounded-[14px] bg-white px-4 py-6 text-center text-[14.5px] text-muted outline outline-1 -outline-offset-1 outline-line" data-testid="list-empty">{t.listEmpty}</p>
        ) : all.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[24px] bg-white px-6 py-10 text-center outline outline-1 -outline-offset-1 outline-line" data-testid="leads-empty">
            <Illustration kind="relationships" width={300} className="-my-3" />
            <strong className="font-display text-[22px] font-medium text-ink">{t.empty}</strong>
            <span className="max-w-[520px] text-[14.5px] leading-[24px] text-muted">{t.emptySub}</span>
            <a href={`/search?lang=${lang}`} className="mt-2 flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-[14.5px] font-medium text-white hover:bg-brand-2"><Icon name="search" size={15} />{t.start}</a>
            <span className="mt-3 text-[13px] text-subtle">{t.emptyWays}</span>
            <div className="flex flex-wrap justify-center gap-2">
              <a href={`/leads/new?lang=${lang}`} data-testid="add-lead" className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="plus" size={14} />{t.add}</a>
              <a href={`/leads/import?lang=${lang}`} className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="inbox" size={14} />{t.import}</a>
            </div>
            <span className="max-w-[460px] text-[12.5px] text-subtle">{t.emptyCrm}</span>
          </div>
        ) : (
          <>
            {suggestList && (
              <a href={`/search?mode=list&lang=${lang}`} data-testid="suggest-list" className="flex flex-wrap items-center gap-3 rounded-[16px] bg-mint px-4 py-3.5 hover:bg-mint/80">
                <Icon name="file-text" size={16} className="text-brand" />
                <span className="flex min-w-0 flex-1 flex-col"><strong className="text-[14.5px] text-ink">{t.suggestTitle}</strong><span className="text-[13px] text-ink-2">{t.suggestBody}</span></span>
                <span className="text-[13.5px] font-medium text-brand">{t.suggestCta}</span>
              </a>
            )}
            {imported && <p role="status" className="rounded-[12px] bg-success-soft px-4 py-3 text-[14px] text-success-ink">{t.imported(Number(imported), Number(skipped ?? 0))}</p>}
            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {tags.map((tg) => (
                  <a key={tg} href={href(show, true, view, tag === tg ? undefined : tg)} className={cx("rounded-full px-3 py-1.5 text-[12.5px] font-medium", tag === tg ? "bg-brand text-white" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-line")}>#{tg}</a>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <form action="/leads" method="get" className="flex h-10 min-w-0 flex-1 basis-[240px] items-center gap-2 rounded-[12px] bg-white px-3 outline outline-1 -outline-offset-1 outline-line sm:max-w-[340px]">
                <input type="hidden" name="lang" value={lang} />
                {view !== "board" && <input type="hidden" name="view" value={view} />}
                {tag && <input type="hidden" name="tag" value={tag} />}
                {show !== "all" && <input type="hidden" name="show" value={show} />}
                <Icon name="search" size={14} className="text-subtle" />
                <input name="q" defaultValue={q} dir="auto" placeholder={t.search} aria-label={t.search} className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-subtle" />
                {q && <a href={href(show, false)} className="text-[12.5px] text-muted hover:text-ink">{t.clear}</a>}
              </form>
              <nav aria-label={t.title} className="flex gap-0.5 rounded-[12px] bg-surface p-1">
                {(["all", "revealed", "locked"] as const).map((s) => (
                  <a key={s} href={href(s)} aria-current={show === s ? "true" : undefined}
                    className={cx("rounded-[9px] px-3 py-1.5 text-[13px] font-medium", show === s ? "bg-white text-ink shadow-[0_1px_2px_#0000001a]" : "text-muted hover:text-ink")}>
                    {t[s]} <span className="text-subtle">{s === "all" ? all.length : s === "revealed" ? revealedCount : all.length - revealedCount}</span>
                  </a>
                ))}
              </nav>
            </div>
            {rows.length === 0 ? (
              <p className="rounded-[14px] bg-white px-4 py-6 text-center text-[14.5px] text-muted outline outline-1 -outline-offset-1 outline-line">{t.none}</p>
            ) : (
              // Keyed on the filter so a new search starts from the server's rows.
              <LeadsWorkspace key={`${q}|${show}|${tag ?? ""}|${list?.id ?? ""}`} lang={lang} initialView={view} leads={rows.map(toWs)} credits={credits} lists={lists.map((x) => ({ id: x.id, name: x.name }))} />
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

/** The plain shape the client workspace takes: no Date objects or joined rows. */
function toWs(r: repo.LeadRow): WsLead {
  return {
    id: r.id, name: r.person.latin, title: r.person.title, company: r.person.company, domain: r.person.companyDomain,
    stage: r.stage, email: r.email, emailStatus: r.emailStatus, value: r.value, tags: r.tags ?? [],
    signal: r.signals?.[0]?.title ?? null, nextStep: r.nextStep, nextStepAt: r.nextStepAt, followUpAt: r.followUpAt, createdAt: r.createdAt,
  };
}

import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { Badge, Card, PageHeader, Tip } from "@/components/app/ui";
import { Illustration } from "@/components/site/Illustration";
import { recentSignals } from "@/lib/watch";
import { pickLang } from "@/components/site/AuthShell";
import { Icon, cx } from "@/components/site/ui";
import * as repo from "@/lib/db/repo";
import { loadMyRequests } from "@/lib/db/loaders";
import { presetHref } from "@/lib/search/presets";
import { pageAccount } from "@/lib/session";
import { USE_CASES } from "@/lib/site/use-cases";
import { REQUEST_STATUS, creditsAr } from "@/lib/app-copy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Home · Intro" };

const C = {
  en: {
    hi: (n: string) => `Welcome back, ${n}`,
    hiNew: (n: string) => `You're in, ${n}`,
    sub: "Find the right people, see why they matter now, and reach out — all from here.",
    welcome: (n: number) => `You have ${n} free credits. A search or a verified email costs 1, and anything that comes back empty is refunded.`,
    setup: "Get set up", setupSub: (d: number, t: number) => `${d} of ${t} done`,
    steps: {
      profile: ["Complete your profile", "Done during sign-up"],
      search: ["Run your first search", "Companies, people or news — free"],
      lead: ["Save a lead", "Keep the people worth a conversation"],
      reveal: ["Reveal a verified email", "One credit; refunded if we find nothing"],
      request: ["Describe a goal", "We'll find the people and draft the first message"],
      pending: "Under review",
    },
    quick: "Who do you need to reach?", quickPh: "e.g. heads of procurement at private hospitals in Riyadh", quickGo: "Search",
    companies: "Companies", people: "People", person: "A person", news: "News",
    due: "Follow-ups due", dueSub: "Drafted and ready — open each one and send it from your email.", dueStep: (n: number) => (n === 0 ? "Follow-up 1" : "Last note"),
    flow: "How it connects", flowSub: "Everything you find lands in the same place.",
    flowSteps: { searches: ["Searches", "Find companies, people, a person or news"], leads: ["Leads saved", "Keep the people worth a conversation"], revealed: ["Verified emails", "Unlock how to reach them"], requests: ["Requests", "Hand us a whole goal to source"] },
    starters: "Try:", startersSub: "Each opens a ready search you can refine.",
    own: "Describe your own goal", ownSub: "One sentence; we'll take it from there",
    recentReq: "Your lists", recentLeads: "Your leads", all: "View all",
    noReq: "No lists yet — describe a goal and we'll find the people.", noLeads: "No leads yet — save people from search.",
    newReq: "New list", search: "Search",
    today: "Today", todaySub: "Follow-ups due, news and open jobs at your leads' companies, and next steps.", atCompany: (n: string[]) => n.length > 1 ? `${n[0]} +${n.length - 1}` : n[0], todayNone: "Nothing due today. Set a next step on a lead and it shows up here.", nextStep: "Next step", openLeads: "Open your leads",
  },
  ar: {
    hi: (n: string) => `أهلًا ${n}`,
    hiNew: (n: string) => `حيّاك ${n}`,
    sub: "اعثر على الأشخاص الصح، واعرف ليش يهمونك الحين، وابدأ التواصل، كل هذا من هنا.",
    welcome: (n: number) => `معك ${creditsAr(n)} مجانًا. البحث أو البريد الموثّق برصيد واحد، واللي يرجع فاضي يرجع رصيده.`,
    setup: "جهّز حسابك", setupSub: (d: number, t: number) => `أنجزت ${d} من ${t}`,
    steps: {
      profile: ["أكمل ملفك", "تم أثناء التسجيل"],
      search: ["أجرِ أول بحث", "جهات أو أشخاص أو أخبار، مجانًا"],
      lead: ["احفظ عميلًا محتملًا", "احتفظ بمن يستاهل تبدأ معه حديث"],
      reveal: ["اكشف بريدًا موثّقًا", "رصيد واحد، ويُسترجع إذا ما لقينا شيئًا"],
      request: ["اكتب هدفًا", "نلقى لك الأشخاص ونكتب أول رسالة"],
      pending: "قيد المراجعة",
    },
    quick: "مين تبي توصل له؟", quickPh: "مثال: رؤساء المشتريات في المستشفيات الخاصة بالرياض", quickGo: "ابحث",
    companies: "الجهات", people: "الأشخاص", person: "شخص محدد", news: "الأخبار",
    due: "متابعات حان وقتها", dueSub: "جاهزة ومكتوبة، افتح كل وحدة وأرسلها من بريدك.", dueStep: (n: number) => (n === 0 ? "المتابعة الأولى" : "آخر رسالة"),
    flow: "كيف يترابط كل شي", flowSub: "كل اللي تلقاه ينحفظ في مكان واحد.",
    flowSteps: { searches: ["البحوث", "شركات، أشخاص، شخص محدد أو أخبار"], leads: ["العملاء المحفوظون", "احتفظ باللي يستاهلون التواصل"], revealed: ["البريد الموثّق", "اعرف كيف توصلهم"], requests: ["الطلبات", "اعطنا هدفًا كاملًا ونجهّزه"] },
    starters: "جرّب:", startersSub: "كل هدف يفتح لك بحثًا جاهزًا تقدر تعدّله.",
    own: "اكتب هدفك الخاص", ownSub: "جملة وحدة، والباقي علينا",
    recentReq: "قوائمك", recentLeads: "عملاؤك المحتملون", all: "عرض الكل",
    noReq: "ما عندك قوائم بعد. اكتب هدفك ونلقى لك الأشخاص.", noLeads: "ما عندك عملاء محتملون بعد. احفظهم من البحث.",
    newReq: "قائمة جديدة", search: "ابحث",
    today: "اليوم", todaySub: "متابعات حان وقتها، وأخبار ووظائف جديدة في شركات عملائك، وخطواتك الجاية", atCompany: (n: string[]) => n.length > 1 ? `${n[0]} +${n.length - 1}` : n[0], todayNone: "ما عندك شيء اليوم. حدّد خطوة جاية لأي عميل وتطلع لك هنا", nextStep: "الخطوة الجاية", openLeads: "افتح عملاءك",
  },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ lang?: string; welcome?: string }> }) {
  const { lang: l, welcome } = await searchParams;
  const account = await pageAccount("/home");
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  const [stats, credits, recentLeads, mine, due] = await Promise.all([
    repo.journeyStats(account.id), repo.creditBalance(account.id), repo.listLeads(account.id), loadMyRequests(account.id), repo.dueFollowUps(account.id),
  ]);
  const recentRequests = [...mine.requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const first = account.displayName.split(/\s+/)[0];

  const checklist = [
    { key: "profile", done: Boolean(account.onboardedAt), href: "/welcome" },
    { key: "search", done: stats.searches > 0, href: `/search?lang=${lang}` },
    { key: "lead", done: stats.leads > 0, href: `/search?lang=${lang}` },
    { key: "reveal", done: stats.revealed > 0, href: stats.leads > 0 ? `/leads?lang=${lang}` : `/search?lang=${lang}` },
    { key: "request", done: stats.requests > 0, href: `/search?mode=list&lang=${lang}` },
  ] as const;
  const done = checklist.filter((c) => c.done).length;
  const nextStep = checklist.find((c) => !c.done);
  // Today: follow-ups due, then next steps dated today or earlier (Riyadh day).
  const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d);
  const todayKey = day(new Date());
  // New at the companies of open leads (refreshed daily by the watch): one item per company.
  const byCompany = new Map<string, { signal: NonNullable<(typeof recentLeads)[number]["signals"]>[number]; names: string[]; lead: (typeof recentLeads)[number] }>();
  for (const l of recentLeads) {
    if (l.stage === "closed") continue;
    const s = recentSignals(l.signals)[0];
    if (!s) continue;
    const k = (l.person.companyDomain || l.person.company).toLowerCase();
    const cur = byCompany.get(k);
    if (cur) { cur.names.push(l.person.latin); if (String(s.date) > String(cur.signal.date)) cur.signal = s; }
    else byCompany.set(k, { signal: s, names: [l.person.latin], lead: l });
  }
  type Item = { key: string; icon: "mail" | "clock" | "briefcase" | "newspaper"; hot: boolean; title: string; sub: string; href: string };
  const today: Item[] = [
    ...due.map((l): Item => ({ key: `f-${l.id}`, icon: "mail", hot: true, title: t.dueStep(l.followUps), sub: `${l.person.latin} · ${l.person.company}`, href: `/leads/${l.id}?lang=${lang}` })),
    ...[...byCompany.values()].sort((a, b) => String(b.signal.date).localeCompare(String(a.signal.date))).map(({ signal, names, lead }): Item => ({
      key: `s-${lead.id}`, icon: signal.kind === "hiring" ? "briefcase" : "newspaper", hot: signal.kind === "hiring", title: signal.title,
      sub: `${t.atCompany(names)} · ${lead.person.company}`,
      href: lead.person.companyDomain ? `/company/${lead.person.companyDomain}?lang=${lang}` : `/leads/${lead.id}?lang=${lang}`,
    })),
    ...recentLeads.filter((l) => l.nextStepAt && l.stage !== "closed" && day(new Date(l.nextStepAt)) <= todayKey && !due.some((d) => d.id === l.id))
      .sort((a, b) => String(a.nextStepAt).localeCompare(String(b.nextStepAt)))
      .map((l): Item => ({ key: `n-${l.id}`, icon: "clock", hot: false, title: l.nextStep || t.nextStep, sub: `${l.person.latin} · ${l.person.company}`, href: `/leads/${l.id}?lang=${lang}` })),
  ];

  return (
    <AppShell account={account} lang={lang} on="home" credits={credits}>
      <div className="flex flex-col gap-8">
        <PageHeader
          title={welcome ? t.hiNew(first) : t.hi(first)}
          sub={t.sub}
        />

        {welcome && <Tip icon="sparkles" title={lang === "ar" ? "حسابك جاهز" : "Your account is ready"}>{t.welcome(credits)}</Tip>}

        <form action="/search" method="get" className="flex flex-col gap-2.5 rounded-[20px] bg-white p-3 shadow-[0_18px_40px_-28px_#1416134d] outline outline-1 -outline-offset-1 outline-line sm:flex-row sm:items-center">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="run" value="1" />
          <label className="flex h-12 flex-1 items-center gap-2.5 rounded-[14px] bg-surface-2 px-3.5">
            <Icon name="search" className="text-subtle" />
            <input name="q" required dir="auto" placeholder={t.quickPh} aria-label={t.quick} className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-subtle" />
          </label>
          <div className="flex flex-wrap gap-2">
            {(["people", "companies", "person", "news"] as const).map((m, i) => (
              <label key={m} className="flex h-12 cursor-pointer items-center rounded-[14px] px-3.5 text-[13.5px] font-medium text-ink-2 outline outline-1 -outline-offset-1 outline-line has-[:checked]:bg-mint has-[:checked]:text-brand has-[:checked]:outline-brand/40">
                <input type="radio" name="mode" value={m} defaultChecked={i === 0} className="sr-only" />{t[m]}
              </label>
            ))}
            <button type="submit" className="flex h-12 cursor-pointer items-center gap-2 rounded-[14px] bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-2">{t.quickGo}</button>
          </div>
        </form>

        <div className="-mt-4 flex flex-wrap items-center gap-2" data-testid="starters">
          <span className="text-[13px] text-subtle">{t.starters}</span>
          {USE_CASES[lang].map((u) => (
            <a key={u.id} href={presetHref(u.id, lang)} title={u.example} className="flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-medium text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-surface">
              <Icon name={u.icon} size={13} className="text-brand" />{u.name}
            </a>
          ))}
          <a href={`/search?mode=list&lang=${lang}`} className="flex h-8 items-center gap-1.5 rounded-full bg-mint px-3 text-[13px] font-medium text-brand hover:bg-mint/70"><Icon name="sparkles" size={13} />{t.own}</a>
        </div>

        <div className={cx("grid items-start gap-4 [&>*]:min-w-0", done < checklist.length && "lg:grid-cols-[minmax(0,1fr)_340px]")}>
          <Card as="section" aria-labelledby="today-heading" data-testid="today" className="flex flex-col gap-3 p-5">
            <div className="flex flex-col gap-0.5">
              <h2 id="today-heading" className="text-[17px] font-semibold text-ink">{t.today}{today.length > 0 && ` · ${today.length}`}</h2>
              <span className="text-[13.5px] text-muted">{today.length ? t.todaySub : t.todayNone}</span>
            </div>
            {today.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {today.slice(0, 8).map((it) => (
                  <li key={it.key}>
                    <a href={it.href} className={cx("flex items-center gap-3 rounded-[14px] px-3.5 py-3 hover:bg-surface-3", it.hot ? "bg-accent-soft/60" : "bg-surface-2")}>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white"><Icon name={it.icon} size={15} className={it.hot ? "text-accent-ink" : "text-brand"} /></span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[14px] font-medium text-ink" dir="auto">{it.title}</span>
                        <span className="truncate text-[12.5px] text-muted" dir="auto">{it.sub}</span>
                      </span>
                      <Icon name="arrow-right" size={14} flip className="shrink-0 text-faint" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <a href={`/leads?lang=${lang}`} className="flex w-fit items-center gap-1.5 text-[13.5px] font-medium text-brand"><Icon name="users" size={14} />{t.openLeads}</a>
            )}
          </Card>

          {done < checklist.length && (
            <section aria-labelledby="setup-heading" data-testid="setup" className="flex flex-col gap-3 rounded-[20px] bg-mint/70 p-5">
              <Illustration kind="market" width={300} className="-my-2 self-center" />
              <div className="flex items-center justify-between gap-3">
                <h2 id="setup-heading" className="text-[17px] font-semibold text-ink">{t.setup}</h2>
                <span className="flex items-center gap-2 text-[12.5px] text-muted">{t.setupSub(done, checklist.length)}
                  <span className="flex w-16 gap-1">{checklist.map((c, i) => <span key={i} className={cx("h-1.5 flex-1 rounded-full", c.done ? "bg-brand" : "bg-white")} />)}</span>
                </span>
              </div>
              <ol className="flex flex-col gap-1">
                {checklist.map((c) => {
                  const [title, body] = t.steps[c.key];
                  const next = c.key === nextStep?.key;
                  return (
                    <li key={c.key}>
                      <a href={c.href} className={cx("flex items-start gap-2.5 rounded-[12px] px-2.5 py-2", next ? "bg-white" : "hover:bg-white/60")}>
                        <span className={cx("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full", c.done ? "bg-brand text-white" : "bg-white text-subtle")}><Icon name={c.done ? "check" : "circle"} size={10} /></span>
                        <span className="flex flex-col">
                          <span className={cx("text-[13.5px] font-medium", c.done ? "text-subtle line-through decoration-faint" : "text-ink")}>{title}</span>
                          {next && <span className="text-[12px] leading-[17px] text-muted">{body}</span>}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <Card as="section" className="flex min-w-0 flex-col gap-3 p-5">
            <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold text-ink">{t.recentReq}</h2><a href={`/requests?lang=${lang}`} className="text-[13px] font-medium text-brand">{t.all}</a></div>
            {recentRequests.length === 0 ? <p className="text-[14px] text-muted">{t.noReq}</p> : (
              <ul className="flex flex-col gap-1.5">
                {recentRequests.map((r) => {
                  const s = REQUEST_STATUS[r.status];
                  return (
                    <li key={r.id}>
                      <a href={r.status === "intent_review" ? `/requests/${r.id}/confirm` : `/requests/${r.id}`} className="flex items-center gap-3 rounded-[12px] px-3 py-2.5 hover:bg-surface-3">
                        <span className="min-w-0 flex-1 truncate text-[14px] text-ink" dir="auto">{r.rawText}</span>
                        <Badge tone={s.tone} dot>{s[lang]}</Badge>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card as="section" className="flex min-w-0 flex-col gap-3 p-5">
            <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold text-ink">{t.recentLeads}</h2><a href={`/leads?lang=${lang}`} className="text-[13px] font-medium text-brand">{t.all}</a></div>
            {recentLeads.length === 0 ? <p className="text-[14px] text-muted">{t.noLeads}</p> : (
              <ul className="flex flex-col gap-1.5">
                {recentLeads.slice(0, 4).map((r) => (
                  <li key={r.id}>
                    <a href={`/leads/${r.id}?lang=${lang}`} className="flex items-center gap-3 rounded-[12px] px-3 py-2.5 hover:bg-surface-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-[12px] font-semibold text-ink">{r.person.latin[0]}</span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[14px] font-medium text-ink" dir="auto">{r.person.latin}</span>
                        <span className="truncate text-[12.5px] text-muted" dir="auto">{r.person.title} · {r.person.company}</span>
                      </span>
                      {r.email && <Badge tone="success">{lang === "ar" ? "بريد موثّق" : "Email"}</Badge>}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

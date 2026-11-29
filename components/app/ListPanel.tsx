import { SubmitButton } from "@/components/app/SubmitButton";
import { Card, PageHeader, Tip } from "@/components/app/ui";
import { Icon, cx } from "@/components/site/ui";
import { IntakeForm } from "@/components/app/IntakeForm";
import { createRequest, createStructuredRequest } from "@/lib/actions";
import { loadRequestContext } from "@/lib/db/loaders";
import { picksFromBrief } from "@/lib/intake";
import { canReadRequest } from "@/lib/session";
import type { Account } from "@/lib/types";
import { USE_CASES } from "@/lib/site/use-cases";


const C = {
  en: {
    title: "What do you want to make happen?",
    sub: "Pick your goal, sectors and who to reach. We rank the best-fit people and explain each one, with why now and a first line. Just browsing? Search is instant.",
    sendSentence: "Send the sentence", sentence: "Rather describe it in a sentence?", sentenceSub: "We'll turn it into picks you can check and edit.",
    editing: "Edit your request", needSector: "Pick at least one sector so we know where to look.",
    label: "Your goal",
    placeholder: "e.g. We sell claims-automation software and want meetings with decision makers at Saudi insurers",
    go: "Continue", going: "Understanding your goal…",
    guide: "A strong request names three things",
    who: ["Who", "the role and seniority, like “heads of procurement” or “C-level”"],
    where: ["Where", "the sector and market, like “private hospitals in Riyadh”"],
    why: ["Why", "what you want from them: a meeting, a pilot, a role, an intro"],
    starters: "Or start from a goal", next: "What happens next",
    flow: ["You confirm the brief built from your picks", "We find companies, people and this week's news", "You get ranked people with a reason and a first line"],
    browse: "Prefer to browse?", browseCta: "Search companies and people directly",
  },
  ar: {
    title: "وش تبي تحقق؟",
    sub: "قائمة كاملة: اختر هدفك والقطاعات ومين تبي توصل له، ونرتّب لك أنسب الأشخاص ونشرح كل واحد، مع ليش الحين وأول سطر. تبي تتصفح بس؟ البحث فوري.",
    sendSentence: "أرسل الجملة", sentence: "تفضّل تكتبه في جملة؟", sentenceSub: "نحوّله لاختيارات تراجعها وتعدّلها.",
    editing: "عدّل طلبك", needSector: "اختر قطاعًا واحدًا على الأقل عشان نعرف وين نبحث.",
    label: "هدفك",
    placeholder: "مثال: نبيع برمجيات لأتمتة المطالبات ونبي اجتماعات مع أصحاب القرار في شركات التأمين السعودية",
    go: "متابعة", going: "نفهم هدفك…",
    guide: "الطلب القوي يذكر ثلاثة أشياء",
    who: ["مين", "المنصب والأقدمية، مثل «رؤساء المشتريات» أو «الإدارة التنفيذية»"],
    where: ["وين", "القطاع والسوق، مثل «المستشفيات الخاصة في الرياض»"],
    why: ["ليش", "وش تبي منهم: اجتماع، أو تجربة، أو وظيفة، أو تعارف"],
    starters: "أو ابدأ من هدف", next: "وش يصير بعدها",
    flow: ["تأكد الملخص المبني من اختياراتك", "نلقى الجهات والأشخاص وأخبار هذا الأسبوع", "توصلك قائمة مرتبة، ومع كل شخص سبب وأول سطر"],
    browse: "تفضّل تتصفح بنفسك؟", browseCta: "ابحث عن الجهات والأشخاص مباشرة",
  },
};

/**
 * Full list: the goal form (structured picks, or a sentence), as the "Full
 * list" tab of /search. `q` carries a sentence typed elsewhere; `edit` reopens
 * an unconfirmed list; `need=sector` explains why it came back.
 */
export async function ListPanel({ account, lang, params }: { account: Account; lang: "ar" | "en"; params: { q?: string; edit?: string; need?: string } }) {
  const t = C[lang];
  const prefill = params.q?.trim() ?? "";
  const editing = params.edit
    ? (await loadRequestContext(params.edit)).requests.find((r) => r.id === params.edit && canReadRequest(account, r.accountId) && !r.confirmedAt)
    : undefined;
  const initial = picksFromBrief(editing?.brief, editing ? editing.rawText : prefill);

  return (
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <PageHeader title={editing ? t.editing : t.title} sub={t.sub} />
          {params.need === "sector" && <Tip icon="target" tone="peach">{t.needSector}</Tip>}
          <Card className="p-4 sm:p-6">
            <IntakeForm lang={lang} action={createStructuredRequest} initial={initial} requestId={editing?.id} />
          </Card>

          <details className="group rounded-[16px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line sm:p-5" open={Boolean(prefill) && initial.sectors.length === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <span className="flex flex-col gap-0.5">
                <span className="text-[14.5px] font-semibold text-ink">{t.sentence}</span>
                <span className="text-[12.5px] text-subtle">{t.sentenceSub}</span>
              </span>
              <Icon name="chevron-down" size={16} className="text-muted transition-transform group-open:rotate-180" />
            </summary>
            <form action={createRequest} className="mt-4 flex flex-col gap-3">
              <label htmlFor="rawText" className="text-[13px] font-medium text-subtle">{t.label}</label>
              <textarea
                id="rawText" name="rawText" rows={4} required dir="auto"
                defaultValue={prefill} placeholder={t.placeholder}
                className="w-full resize-y rounded-[14px] bg-surface-2 p-4 text-[15.5px] leading-[25px] text-ink outline-none placeholder:text-faint focus:outline-2 focus:outline-brand"
              />
              <div className="flex justify-end">
                <SubmitButton pending={t.going} icon="arrow-right" testId="create-request-text">{t.sendSentence}</SubmitButton>
              </div>
            </form>
          </details>

          <section className="flex flex-col gap-3">
            <h2 className="text-[15px] font-semibold text-ink">{t.starters}</h2>
            <div className="flex flex-wrap gap-2">
              {USE_CASES[lang].map((u) => (
                <a key={u.id} href={`/search?mode=list&lang=${lang}&q=${encodeURIComponent(u.seed)}`}
                  className={cx("flex items-center gap-2 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors", prefill === u.seed ? "bg-mint text-brand outline outline-1 -outline-offset-1 outline-brand/40" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface")}>
                  <Icon name={u.icon} size={14} />{u.name}
                </a>
              ))}
            </div>
          </section>

        </div>

        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-[14px] font-semibold text-ink">{t.guide}</h2>
            {[t.who, t.where, t.why].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <span className="mt-0.5 h-fit rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-semibold text-brand">{k}</span>
                <span className="text-[13.5px] leading-[20px] text-muted rtl:leading-[23px]">{v}</span>
              </div>
            ))}
          </Card>
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-[14px] font-semibold text-ink">{t.next}</h2>
            <ol className="flex flex-col gap-2.5">
              {t.flow.map((f, i) => (
                <li key={f} className="flex gap-3 text-[13.5px] leading-[20px] text-muted rtl:leading-[23px]">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface text-[12px] font-semibold text-ink">{i + 1}</span>{f}
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
  );
}

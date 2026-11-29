import Link from "next/link";
import { Console, DirectionBadge, ar, Forbidden } from "@/components/Chrome";
import { accountForPage } from "@/lib/session";
import { loadQueue } from "@/lib/db/loaders";
import { queueFacts } from "@/lib/db/repo";
import type { IntroRequest, RequestStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATE: Record<RequestStatus, { label: string; dot: string }> = {
  intent_review: { label: "بانتظار تأكيد العميل", dot: "var(--line)" },
  in_sourcing: { label: "مسودة جاهزة", dot: "var(--accent)" },
  pipeline_ready: { label: "منشورة", dot: "var(--accent-line)" },
  outreach: { label: "التواصل جارٍ", dot: "var(--accent-line)" },
  closed: { label: "مغلق", dot: "var(--line)" },
};

export default async function QueuePage() {
  // Defence in depth. The actions each check the role too — that is the real
  // boundary — but a requester who reaches this URL should be told so, not
  // shown a crash page.
  const account = await accountForPage("account_manager");
  if (!account) return <Forbidden area="لوحة مدير الحساب مخصصة لمديري الحسابات." />;
  const [db, facts] = await Promise.all([loadQueue(), queueFacts()]);
  const rows = [...db.requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Only a managed account's draft with people in it waits for an account
  // manager. Self-serve lists publish themselves; an empty draft means the
  // search found no one and the credits went back, so nothing is pending.
  const review = (r: IntroRequest) => r.status === "in_sourcing" && facts.managed.has(r.accountId) && (facts.draftItems[r.id] ?? 0) > 0;
  const empty = (r: IntroRequest) => r.status === "in_sourcing" && r.id in facts.draftItems && facts.draftItems[r.id] === 0;
  const waiting = rows.filter(review).length;
  const late = rows.filter((r) => review(r) && remainingMs(r) < 0).length;
  const published = rows.filter((r) => r.status === "pipeline_ready" || r.status === "outreach").length;
  const noMatches = rows.filter(empty).length;

  return (
    <Console on="queue" account={account}>
      <div className="wrap">
        <div className="console-bar">
          <h1>الطلبات</h1>
        </div>
        <p className="sm muted" style={{ margin: "-8px 0 16px" }}>
          القوائم الذاتية تُنشر لوحدها. المراجعة مطلوبة فقط لحسابات الخدمة المُدارة ({ar(facts.managed.size)} حاليًا).
        </p>

        {/* The three counts used to run inline beside the heading, where the
            one that matters — work that has gone past its promise — sat third
            in a muted row. On cards it is a figure in the danger colour. */}
        <div className="kpis" style={{ marginBottom: 24 }}>
          <div className="kpi">
            <div className="kpi-label">تحتاج مراجعة</div>
            <div className="kpi-figure">{ar(waiting)}</div>
            <div className="kpi-sub">{waiting ? "مسودات لحسابات مُدارة" : "لا شيء ينتظرك"}</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">تجاوزت الوقت</div>
            <div className="kpi-figure" style={{ color: late > 0 ? "var(--danger)" : undefined }}>
              {ar(late)}
            </div>
            <div className="kpi-sub">{late > 0 ? "تحتاج تحرّك الآن" : "كل شيء داخل الوقت"}</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">منشورة</div>
            <div className="kpi-figure">{ar(published)}</div>
            <div className="kpi-sub">وصلت للعميل</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">بدون نتائج</div>
            <div className="kpi-figure">{ar(noMatches)}</div>
            <div className="kpi-sub">رجع الرصيد · من {ar(rows.length)} طلب</div>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="card stack g10">
            <strong>الطابور فاضي.</strong>
            <span className="sm muted">
              ابدأ بطلب من <Link href="/">واجهة العميل</Link> — يوصل هنا أول ما يأكد العميل الطلب.
            </span>
          </div>
        ) : (
          <div className="tbl">
            <div className="tr head">
              <span>الطلب</span>
              <span>مقدّم الطلب</span>
              <span>الهدف</span>
              <span>الحالة</span>
              <span>الموعد</span>
              <span />
            </div>
            {rows.map((r) => {
              const s = empty(r) ? { label: "بدون نتائج · رجع الرصيد", dot: "var(--line)" } : r.status === "in_sourcing" && !review(r) ? { label: "قيد البحث", dot: "var(--line)" } : STATE[r.status];
              const version = Math.max(
                0,
                ...db.pipelines.filter((p) => p.requestId === r.id && p.status === "published").map((p) => p.version),
              );
              return (
                <div className="tr" key={r.id}>
                  <div className="stack g4">
                    <strong className="sm">{clip(r.brief?.summaryAr ?? r.rawText, 46)}</strong>
                    <span className="xs dim">«{r.rawText}»</span>
                  </div>
                  <div className="row g8">
                    <div className="avatar sm">{r.requesterInitial}</div>
                    <span className="sm muted">{r.requesterName}</span>
                  </div>
                  <span>
                    <DirectionBadge goal={r.brief?.goalType ?? "person"} />
                  </span>
                  <div className="row g6">
                    <span className="dot" style={{ background: s.dot }} />
                    <span className="sm muted">
                      {s.label}
                      {version > 0 ? ` · النسخة ${ar(version)}` : ""}
                    </span>
                  </div>
                  <span className="sm" style={{ color: review(r) && remainingMs(r) < 0 ? "var(--danger)" : "var(--accent)" }}>
                    {review(r) ? sla(r) : "—"}
                  </span>
                  <Link href={`/am/requests/${r.id}`} className="btn btn-sm btn-strong">
                    {review(r) ? "راجع" : "افتح"}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Console>
  );
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd() + "…";
}

function remainingMs(r: IntroRequest): number {
  return new Date(r.dueAt).getTime() - Date.now();
}

function sla(r: IntroRequest): string {
  if (r.status !== "in_sourcing") return "—";
  const ms = remainingMs(r);
  const h = Math.floor(Math.abs(ms) / 3600_000);
  const m = Math.floor((Math.abs(ms) % 3600_000) / 60_000);
  return ms < 0 ? `متأخر ${ar(h)} س ${ar(m)} د` : `متبقٍ ${ar(h)} س ${ar(m)} د`;
}

import { Icon, cx } from "@/components/site/ui";

export type SignalItem = { url: string; title: string; source: string; date?: string; kind?: "news" | "hiring"; snippet?: string };
type Lang = "ar" | "en";

const KIND = {
  hiring: { icon: "briefcase", ar: "يوظّفون", en: "Hiring", tone: "bg-accent-soft text-accent-ink" },
  news: { icon: "newspaper", ar: "خبر", en: "News", tone: "bg-mint text-brand" },
} as const;

/** "12 Nov" in Riyadh time, so the server and the browser print the same day. */
function day(iso: string | undefined, lang: Lang) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB", { day: "numeric", month: "short", timeZone: "Asia/Riyadh" });
}

/** Dated signals about a company: what kind, what happened, when and where it was seen. */
export function SignalList({ items, lang, compact }: { items: SignalItem[]; lang: Lang; compact?: boolean }) {
  return (
    <ul className="flex flex-col gap-1.5" data-testid="signal-list">
      {items.map((n, i) => {
        const k = KIND[n.kind ?? "news"];
        const body = (
          <>
            <span className={cx("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[8px]", k.tone)}>
              <Icon name={k.icon} size={14} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex min-w-0 items-baseline gap-2">
                <span className={cx("shrink-0 text-[11.5px] font-semibold", n.kind === "hiring" ? "text-accent-ink" : "text-brand")}>{k[lang]}</span>
                <span className={cx("min-w-0 flex-1 text-[13.5px] text-ink", compact ? "truncate" : "line-clamp-2")} dir="auto">{n.title}</span>
              </span>
              {!compact && n.snippet && <span className="line-clamp-1 text-[12.5px] text-muted" dir="auto">{n.snippet}</span>}
              <span className="flex items-center gap-1.5 text-[12px] text-subtle">
                {n.kind === "hiring" && n.source && <Icon name="map-pin" size={11} />}
                <span className="truncate" dir="auto">{n.source}</span>
                {n.date && <span className="shrink-0">· {day(n.date, lang)}</span>}
              </span>
            </span>
          </>
        );
        const cls = "flex items-start gap-3 rounded-[12px] bg-surface-2 px-3 py-2.5";
        return (
          <li key={`${n.url}-${i}`}>
            {n.url ? <a href={n.url} target="_blank" rel="noreferrer" className={cx(cls, "hover:bg-surface")}>{body}</a> : <div className={cls}>{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

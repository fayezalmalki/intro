"use client";

import { sharePath } from "@/lib/share";
import { RESULT_PAGE, TOOLS, TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { ShareBar, ToolAnswer } from "./ToolAnswer";
import { startUrl, type Answer } from "./use-tool";
import { Icon, cx } from "./ui";

/** A tool's answer in its frame: which tool ran, for what, share, close. Used under the hero search and in the tools grid. */
export function AnswerPanel({ answer, lang, signedIn, onClose, className, testId }: {
  answer: Answer; lang: ToolLang; signedIn: boolean; onClose: () => void; className?: string; testId: string;
}) {
  const { kind, q, result } = answer;
  const title = TOOLS.find((t) => t.kind === kind)?.copy[lang].title;
  return (
    <section aria-label={title ?? q} aria-live="polite" data-testid={testId} className={cx("rounded-[20px] bg-white p-5 text-start text-ink outline outline-1 -outline-offset-1 outline-rule sm:p-6", className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {title && <span className="rounded-full bg-wash px-3 py-1 text-[13px] font-medium text-brand">{title}</span>}
        <span dir="auto" className="min-w-0 flex-1 truncate text-[14px] text-muted">{q}</span>
        {"shareId" in result && result.shareId && kind !== "places" && kind !== "wide" && (
          <div className="max-sm:order-last max-sm:w-full">
            <ShareBar path={sharePath(result.shareId)} lang={lang} text={RESULT_PAGE[lang].post(RESULT_PAGE[lang].heading[kind](q))} />
          </div>
        )}
        <button type="button" onClick={onClose} aria-label={TOOLS_PAGE[lang].run.close} className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink">
          <Icon name="x" size={15} />
        </button>
      </div>
      <ToolAnswer result={result} lang={lang} startUrl={startUrl(kind, q, lang)} signedIn={signedIn} />
    </section>
  );
}

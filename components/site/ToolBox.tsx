"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import type { Tool, ToolLang } from "@/lib/site/tools";
import { TOOLS_PAGE } from "@/lib/site/tools";
import { AnswerPanel } from "./AnswerPanel";
import { useTool } from "./use-tool";
import { Icon, type IconKey, cx } from "./ui";

/**
 * One free tool on the front door: its name, one sentence and its own input.
 * It runs in place against the public, capped endpoints and shows its answer
 * in a full-width panel right after the box; the GTM plan opens its own page
 * (/gtm/<domain>), which is already public and cached.
 *
 * The answer is a sibling of the box, not a child, so the box keeps its size:
 * the grid packs densely, and the answer spans the row below it.
 *
 * Every answer is also kept as a shareable page (/r/<id>, see lib/share.ts).
 */
const RUN_EVENT = "intro:run-tool";

const ICON: Record<Tool["kind"], IconKey> = { gtm: "target", places: "map-pin", people: "user-check", company: "book", similar: "building" };

/**
 * Runs a tool box on this page from elsewhere on it (a flow's "Try step 1
 * free"): the box scrolls into view and runs `q`, or, with no `q`, puts the
 * cursor in its input for the visitor's own website.
 */
export function runTool(slug: string, q?: string) {
  window.dispatchEvent(new CustomEvent(RUN_EVENT, { detail: { slug, q } }));
}

export function ToolBox({ tool, lang, signedIn, wide }: { tool: Tool; lang: ToolLang; signedIn: boolean; /** Spans the full row (the odd one out). */ wide?: boolean }) {
  const t = tool.copy[lang];
  const kind = tool.kind;
  const [q, setQ] = useState("");
  const { busy, answer, run, clear } = useTool(lang);
  const box = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function submit(e: FormEvent<HTMLFormElement>) {
    if (kind === "gtm") return; // a plain GET to /gtm, which redirects to the plan
    e.preventDefault();
    void run(kind, q);
  }

  // Asked to run from a flow above (runTool).
  useEffect(() => {
    const on = (e: Event) => {
      const { slug, q: text } = (e as CustomEvent<{ slug: string; q?: string }>).detail;
      if (slug !== tool.slug) return;
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (text && kind !== "gtm") { setQ(text); void run(kind, text); }
      else input.current?.focus({ preventScroll: true });
    };
    window.addEventListener(RUN_EVENT, on);
    return () => window.removeEventListener(RUN_EVENT, on);
  }, [tool.slug, kind, run]);

  // An example linked here (/?run=places&q=…, lib/site/examples.ts): run it on arrival.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const text = p.get("q")?.trim();
    if (p.get("run") !== tool.slug || !text || kind === "gtm") return;
    setQ(text);
    void run(kind, text);
    box.current?.scrollIntoView({ block: "start" });
  }, [tool.slug, kind, run]);

  return (
    <Fragment>
      <article ref={box} id={tool.slug} data-testid={`tool-${tool.slug}`}
        className={cx("flex scroll-mt-24 flex-col rounded-[20px] bg-white p-6 outline outline-1 -outline-offset-1 outline-rule sm:p-7", wide && "md:col-span-2 lg:flex-row lg:items-center lg:gap-10")}>
        <div className={cx("flex gap-4", wide && "lg:flex-1")}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-wash text-brand"><Icon name={ICON[kind]} size={19} /></span>
          <div>
            <h3 className="text-[19px] leading-[1.35] font-medium text-ink">{t.title}</h3>
            <p className="mt-1.5 max-w-[52ch] text-[15px] leading-[1.65] text-muted rtl:leading-[1.85]">{t.desc}</p>
          </div>
        </div>
        <form action={kind === "gtm" ? "/gtm" : undefined} method="get" onSubmit={submit} className={cx("mt-auto flex items-center gap-2 pt-6", wide && "lg:mt-0 lg:flex-1 lg:pt-0")}>
          {kind === "gtm" && <input type="hidden" name="lang" value={lang} />}
          <input
            ref={input} name={kind === "gtm" ? "d" : "q"} required value={q} onChange={(e) => setQ(e.target.value)} maxLength={300}
            dir={tool.domainInput ? "ltr" : "auto"} inputMode={tool.domainInput ? "url" : undefined} autoComplete="off" placeholder={t.placeholder}
            aria-label={t.title} data-testid={`tool-${tool.slug}-q`}
            className={cx("h-11 min-w-0 flex-1 rounded-[12px] bg-paper px-3.5 text-[16px] text-ink outline outline-1 -outline-offset-1 outline-rule placeholder:text-subtle focus:outline-2 focus:outline-brand rtl:text-right", tool.domainInput && "font-latin")}
          />
          <button type="submit" disabled={busy} data-testid={`tool-${tool.slug}-go`} className="flex h-11 shrink-0 cursor-pointer items-center rounded-[12px] bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-2 disabled:opacity-60">
            {busy ? TOOLS_PAGE[lang].run.busy : t.go}
          </button>
        </form>
      </article>
      {answer && <AnswerPanel answer={answer} lang={lang} signedIn={signedIn} onClose={clear} testId={`tool-${tool.slug}-answer`} className="md:col-span-2" />}
    </Fragment>
  );
}

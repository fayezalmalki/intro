"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { FLOWS, FLOWS_PAGE, type FlowVisual, type FlowsPageCopy } from "@/lib/site/flows";
import { TOOLS, type ToolLang } from "@/lib/site/tools";
import { runTool } from "./ToolBox";
import { Icon, cx } from "./ui";

const STEP_MS = 5200;
const MINT = "#9fd3b9";
const PAPER = "#f4f4f1";
const DIM = "rgba(244,244,241,0.62)";
const LINE = "rgba(244,244,241,0.12)";

/**
 * "See it run" on the front door: pick a goal (sell beans to cafés, map a
 * sector…) and watch the whole flow Intro runs for it, step by step, each
 * step with the thing it would show: a map of places, the people who decide,
 * the message, the plan. It plays on its own until the visitor touches it;
 * the CTA starts a real request seeded with the flow's goal.
 */
export function Flows({ lang }: { lang: ToolLang }) {
  const t = FLOWS_PAGE[lang];
  const flows = FLOWS[lang];
  const [fi, setFi] = useState(0);
  const [si, setSi] = useState(0);
  const [playing, setPlaying] = useState(true);
  const flow = flows[fi];
  const step = flow.steps[si];

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (si < flow.steps.length - 1) setSi(si + 1);
      else { setSi(0); setFi((fi + 1) % flows.length); }
    }, STEP_MS);
    return () => clearTimeout(id);
  }, [playing, fi, si, flow.steps.length, flows.length]);

  const pickFlow = (i: number) => { setFi(i); setSi(0); setPlaying(false); };
  const pickStep = (i: number) => { setSi(i); setPlaying(false); };
  const startUrl = `/start?${new URLSearchParams({ lang, to: "new", q: flow.seed })}`;
  // A chip naming a live tool links to its box below, so each step leads to the tool that runs it.
  const toolFor = (name: string) => TOOLS.find((x) => x.status === "live" && x.copy[lang].title === name);
  const tryStep = () => { if (flow.tryTool) { setPlaying(false); runTool(flow.tryTool.slug, flow.tryTool.q); } };

  return (
    <section aria-labelledby="flows-h" className="mb-16 sm:mb-20" data-testid="flows">
      <div className="mb-6 flex max-w-[720px] flex-col gap-3">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{t.eyebrow}</span>
        <h2 id="flows-h" className="display font-display text-[28px] leading-[1.12] font-medium tracking-[-0.9px] text-ink sm:text-[36px] sm:tracking-[-1.2px]">{t.heading}</h2>
        <p className="text-[15.5px] leading-[1.65] rtl:leading-[1.85]" style={{ color: "#5f5c54" }}>{t.sub}</p>
      </div>

      <div role="tablist" aria-label={t.eyebrow} className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {flows.map((f, i) => (
          <button
            key={f.id} type="button" role="tab" aria-selected={i === fi} onClick={() => pickFlow(i)} data-testid={`flow-${f.id}`}
            className="shrink-0 cursor-pointer rounded-full px-4 py-2 text-[14px] whitespace-nowrap transition-colors"
            style={i === fi ? { background: "#141613", color: PAPER } : { color: "#3b3a35", outline: "1px solid #d6d2c6" }}
          >
            {f.chip}
          </button>
        ))}
      </div>

      <div className="relative grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" style={{ background: "#141613", color: PAPER, border: "1px solid #2a2d28" }}>
        <div aria-hidden className="pointer-events-none absolute -top-[160px] h-[420px] w-[420px] rounded-full -start-[160px]" style={{ background: "radial-gradient(circle, rgba(95,174,140,0.26) 0%, rgba(95,174,140,0) 68%)" }} />

        {/* The goal and its steps */}
        <div className="relative flex flex-col p-6 sm:p-8">
          <h3 className="display font-display text-[22px] leading-[1.2] font-medium tracking-[-0.5px] sm:text-[24px]">{flow.title}</h3>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13.5px]">
            <dt className="font-mono text-[10.5px] tracking-[0.16em] uppercase leading-[2]" style={{ color: MINT }}>{flow.sellLabel ?? t.sellLabel}</dt><dd style={{ color: DIM }}>{flow.sell}</dd>
            <dt className="font-mono text-[10.5px] tracking-[0.16em] uppercase leading-[2]" style={{ color: MINT }}>{flow.toLabel ?? t.toLabel}</dt><dd style={{ color: DIM }}>{flow.to}</dd>
          </dl>

          <ol className="mt-6 flex flex-col">
            {flow.steps.map((s, i) => {
              const on = i === si;
              return (
                <li key={s.label} className="relative">
                  <button type="button" onClick={() => pickStep(i)} aria-current={on ? "step" : undefined} data-testid={`flow-step-${i}`}
                    className="flex w-full cursor-pointer items-start gap-3 py-3 text-start" style={{ borderTop: `1px solid ${LINE}` }}>
                    <span className="font-mono text-[11px] leading-[1.9] tabular-nums" style={{ color: on ? MINT : "rgba(244,244,241,0.55)" }}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-2">
                        <span className="text-[15.5px] font-medium" style={{ opacity: on ? 1 : 0.72 }}>{s.title}</span>
                        <span className="font-mono text-[10px] tracking-[0.16em] uppercase" style={{ color: on ? MINT : "rgba(244,244,241,0.55)" }}>{s.label}</span>
                      </span>
                      {on && (
                        <span className="mt-1.5 flex flex-col gap-2.5">
                          <span className="text-[13.5px] leading-[1.6] rtl:leading-[1.8]" style={{ color: DIM }}>{s.body}</span>
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] tracking-[0.14em] uppercase" style={{ color: "rgba(244,244,241,0.45)" }}>{t.uses}</span>
                            {s.uses.map((u) => {
                              const tool = toolFor(u);
                              const chip = "rounded-full px-2.5 py-0.5 text-[12px]";
                              const style = { background: "rgba(159,211,185,0.12)", color: MINT };
                              return tool
                                ? <a key={u} href={tool.kind === "gtm" ? `/gtm?lang=${lang}` : `#${tool.slug}`} className={cx(chip, "underline decoration-[rgba(159,211,185,0.4)] underline-offset-2 hover:decoration-current")} style={style}>{u}</a>
                                : <span key={u} className={chip} style={style}>{u}</span>;
                            })}
                          </span>
                        </span>
                      )}
                    </span>
                  </button>
                  {on && playing && <span key={`${fi}-${si}`} aria-hidden className="flow-progress absolute start-0 top-0 h-px" style={{ background: MINT, animationDuration: `${STEP_MS}ms` }} />}
                </li>
              );
            })}
          </ol>

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            {flow.tryTool ? (
              <button type="button" onClick={tryStep} data-testid="flow-try" className="flex h-11 cursor-pointer items-center gap-1.5 rounded-[12px] px-4 text-[14.5px] font-medium" style={{ background: PAPER, color: "#141613" }}>
                {t.tryStep}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
              </button>
            ) : (
              <a href={startUrl} data-testid="flow-cta" className="flex h-11 items-center gap-1.5 rounded-[12px] px-4 text-[14.5px] font-medium" style={{ background: PAPER, color: "#141613" }}>
                {t.cta}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
              </a>
            )}
            <button type="button" onClick={() => setPlaying(!playing)} className="flex h-11 cursor-pointer items-center gap-1.5 rounded-[12px] px-3 text-[13.5px]" style={{ color: DIM, outline: `1px solid ${LINE}` }} aria-pressed={!playing}>
              <Icon name={playing ? "timer" : "play"} size={14} />{playing ? t.pause : t.play}
            </button>
          </div>
          {flow.tryTool && (
            <p className="mt-3 text-[13px]" style={{ color: DIM }}>
              {t.tryHint} ·{" "}
              <a href={startUrl} data-testid="flow-cta" className="underline underline-offset-2 hover:text-[#f4f4f1]">{t.whole}</a>
            </p>
          )}
          <p className="mt-2 text-[12.5px]" style={{ color: "rgba(244,244,241,0.55)" }}>{flow.outcome}</p>
        </div>

        {/* What the step shows */}
        <div className="relative flex min-h-[420px] flex-col gap-4 p-5 sm:p-7 lg:border-s" style={{ background: "#1b1e1a", borderColor: "#2a2d28" }}>
          <div className="flex items-center gap-2.5 rounded-[12px] px-3.5 py-2.5" style={{ background: "rgba(244,244,241,0.05)", outline: `1px solid ${LINE}` }}>
            <Icon name="sparkles" size={14} className="shrink-0" />
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase" style={{ color: "rgba(244,244,241,0.45)" }}>{t.ask}</span>
            <span key={`${fi}-${si}-q`} className="flow-type min-w-0 flex-1 truncate text-[14px]">{step.prompt}</span>
          </div>
          <div key={`${fi}-${si}`} className="flow-in flex-1">
            <Visual v={step.visual} t={t} />
          </div>
          <div className="flex items-center gap-2 text-[11.5px]" style={{ color: "rgba(244,244,241,0.4)" }}>
            <span className="h-[6px] w-[6px] rounded-full" style={{ background: "#e2583e" }} />
            <span className="font-mono tracking-[0.12em] uppercase">{t.example}</span>
            <span className="flex-1" />
            <span className="font-mono tabular-nums">{t.step} {si + 1}/{flow.steps.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** "**bold**" marks the parts written from what Intro found. */
function Marked({ text }: { text: string }) {
  return <>{text.split("**").map((part, i) => (i % 2 ? <mark key={i} className="rounded-[4px] px-1" style={{ background: "rgba(159,211,185,0.16)", color: PAPER }}>{part}</mark> : <Fragment key={i}>{part}</Fragment>))}</>;
}

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-[12px] p-3.5", className)} style={{ background: "rgba(244,244,241,0.04)", outline: `1px solid ${LINE}` }}>{children}</div>;
}

function Visual({ v, t }: { v: FlowVisual; t: FlowsPageCopy }) {
  switch (v.kind) {
    case "map":
      return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] sm:aspect-auto sm:min-h-[260px]" style={{ background: "#20241f", outline: `1px solid ${LINE}` }} dir="ltr">
            <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              {[12, 30, 47, 66, 84].map((y) => <line key={`h${y}`} x1="0" x2="100" y1={y} y2={y + 6} stroke="rgba(244,244,241,0.07)" strokeWidth="0.6" />)}
              {[15, 38, 60, 81].map((x) => <line key={`v${x}`} y1="0" y2="100" x1={x} x2={x - 5} stroke="rgba(244,244,241,0.07)" strokeWidth="0.6" />)}
              <path d="M0 78 C 25 70, 45 88, 100 74" fill="none" stroke="rgba(244,244,241,0.14)" strokeWidth="2.2" />
              <path d="M58 0 C 52 30, 70 55, 62 100" fill="none" stroke="rgba(244,244,241,0.12)" strokeWidth="1.6" />
              <circle cx="48" cy="44" r="30" fill="rgba(159,211,185,0.06)" stroke="rgba(159,211,185,0.25)" strokeDasharray="1.5 1.5" strokeWidth="0.4" />
            </svg>
            {v.pins.map((p, i) => (
              <span key={p.name} className="flow-pin absolute flex flex-col items-center" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%, -100%)", animationDelay: `${i * 160}ms` }}>
                <span className="rounded-full px-1.5 text-[10.5px] font-medium whitespace-nowrap" style={{ background: PAPER, color: "#141613" }}>{i + 1}</span>
                <span className="h-2 w-px" style={{ background: PAPER }} />
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#e2583e" }} />
              </span>
            ))}
            <span className="absolute start-3 bottom-2.5 flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase" style={{ color: DIM }}><Icon name="map-pin" size={11} />{v.city}</span>
          </div>
          <ul className="flex flex-col gap-2">
            {v.pins.map((p, i) => (
              <li key={p.name}><Card className="flex items-start gap-3 !p-3">
                <span className="mt-0.5 rounded-full px-1.5 text-[10.5px] font-medium" style={{ background: PAPER, color: "#141613" }}>{i + 1}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[14px] font-medium">{p.name}</span>
                  <span className="text-[12px]" style={{ color: DIM }}>{p.meta}</span>
                </span>
                {p.tag && <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px]" style={{ background: "rgba(159,211,185,0.12)", color: MINT }}>{p.tag}</span>}
              </Card></li>
            ))}
          </ul>
        </div>
      );
    case "people":
      return (
        <ul className="flex flex-col gap-2">
          {v.rows.map((r) => (
            <li key={r.name + r.org}><Card className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-medium" style={{ background: "rgba(159,211,185,0.16)", color: MINT }}>{r.initials}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14.5px] font-medium">{r.name}</span>
                <span className="truncate text-[12.5px]" style={{ color: DIM }}>{r.role} · {r.org}</span>
              </span>
              {r.decides && <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px]" style={{ background: "rgba(226,88,62,0.14)", color: "#f0a08f" }}>{t.decides}</span>}
              <Icon name="lock" size={13} className="shrink-0 opacity-50" />
            </Card></li>
          ))}
        </ul>
      );
    case "companies":
      return (
        <ul className="flex flex-col gap-2">
          {v.rows.map((r) => (
            <li key={r.name}><Card className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]" style={{ background: "rgba(244,244,241,0.07)" }}><Icon name="building" size={15} /></span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14.5px] font-medium">{r.name}</span>
                <span className="truncate text-[12.5px]" style={{ color: DIM }}>{r.meta}</span>
              </span>
              {r.tag && <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px]" style={{ background: "rgba(159,211,185,0.12)", color: MINT }}>{r.tag}</span>}
              <span className="shrink-0 font-mono text-[11.5px] tabular-nums" style={{ color: DIM }}>{r.size}</span>
            </Card></li>
          ))}
        </ul>
      );
    case "profile":
      return (
        <Card className="flex flex-col gap-4 !p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full" style={{ background: "rgba(159,211,185,0.16)", color: MINT }}><Icon name={v.points.length ? "target" : "user-search"} size={17} /></span>
            <span className="flex flex-col"><span className="text-[16px] font-medium">{v.name}</span><span className="text-[12.5px]" style={{ color: DIM }}>{v.headline}</span></span>
          </div>
          {v.timeline.length > 0 && (
            <ol className="flex flex-col gap-3 ps-1">
              {v.timeline.map((r) => (
                <li key={r.when} className="flex gap-3 text-[13.5px]">
                  <span className="w-[76px] shrink-0 font-mono text-[11.5px] leading-[1.8]" style={{ color: MINT }}>{r.when}</span>
                  <span style={{ color: PAPER }}>{r.what}</span>
                </li>
              ))}
            </ol>
          )}
          {v.points.length > 0 && (
            <ol className="flex flex-col gap-2.5">
              {v.points.map((p, i) => (
                <li key={p} className="flex gap-3 text-[14px] leading-[1.55]">
                  <span className="font-mono text-[11.5px] leading-[1.9]" style={{ color: MINT }}>{i + 1}</span><span>{p}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      );
    case "message":
      return (
        <Card className="flex flex-col gap-3 !p-5">
          <div className="flex flex-col gap-1.5 pb-3 text-[13px]" style={{ borderBottom: `1px solid ${LINE}` }}>
            <span><span className="font-mono text-[10.5px] tracking-[0.14em] uppercase" style={{ color: "rgba(244,244,241,0.45)" }}>{t.msgTo}</span>&nbsp; {v.to}</span>
            <span><span className="font-mono text-[10.5px] tracking-[0.14em] uppercase" style={{ color: "rgba(244,244,241,0.45)" }}>{t.msgSubject}</span>&nbsp; <span className="font-medium">{v.subject}</span></span>
          </div>
          <p className="text-[14.5px] leading-[1.75] rtl:leading-[1.95]" style={{ color: "rgba(244,244,241,0.85)" }}><Marked text={v.body} /></p>
          <div className="flex justify-end">
            <span className="flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium" style={{ background: PAPER, color: "#141613" }}><Icon name="send" size={13} />{t.send}</span>
          </div>
        </Card>
      );
    case "plan":
      return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 sm:grid-cols-3">
          {v.columns.map((c) => (
            <div key={c.title} className="flex flex-col gap-2 rounded-[12px] p-3" style={{ background: "rgba(244,244,241,0.03)", outline: `1px solid ${LINE}` }}>
              <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase" style={{ color: MINT }}>{c.title}</span>
              {c.items.map((it) => (
                <span key={it} className="rounded-[10px] px-3 py-2.5 text-[13.5px]" style={{ background: "rgba(244,244,241,0.07)" }}>{it}</span>
              ))}
            </div>
          ))}
        </div>
      );
  }
}

"use client";

import { useState } from "react";
import type { V2Copy } from "@/lib/site/v2";
import { Icon, cx } from "../ui";

/** "Pick a goal": the goal chips swap a sample run (brief, run log, two people). */
export function V2Goal({ g, locale }: { g: V2Copy["goal"]; locale: V2Copy["locale"] }) {
  const [key, setKey] = useState(g.goals[0].key);
  const goal = g.goals.find((x) => x.key === key) ?? g.goals[0];
  const listHref = `/start?${new URLSearchParams({ lang: locale, to: "new", q: goal.goal })}`;
  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label={g.heading} className="flex flex-wrap gap-2">
        {g.goals.map((x) => (
          <button key={x.key} type="button" role="tab" aria-selected={x.key === key} onClick={() => setKey(x.key)}
            className={cx("h-10 cursor-pointer rounded-full px-4 text-[14px] font-medium outline outline-1 -outline-offset-1", x.key === key ? "bg-[#0f2a20] text-white outline-[#0f2a20]" : "bg-white text-ink outline-line hover:bg-surface")}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" role="tabpanel">
        <div className="flex flex-col gap-4 rounded-[20px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line">
          <span className="text-[13px] font-semibold text-muted">{g.brief}</span>
          <dl className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-[14.5px]">
            <dt className="text-muted">{g.labels.goal}</dt><dd className="font-medium text-ink">{goal.goal}</dd>
            <dt className="text-muted">{g.labels.sector}</dt><dd className="text-ink">{goal.sector}</dd>
            <dt className="text-muted">{g.labels.roles}</dt>
            <dd className="flex flex-wrap gap-1.5">{goal.roles.map((r) => <span key={r} className="rounded-full bg-surface px-2.5 py-0.5 text-[13px] text-ink">{r}</span>)}</dd>
          </dl>
          <a href={listHref} className="mt-2 flex h-11 w-fit items-center gap-2 rounded-full bg-brand px-5 text-[14.5px] font-medium text-white hover:bg-brand-2" data-testid="v2-goal-cta">{g.cta}</a>
          <span className="-mt-2 text-[12.5px] text-subtle">{g.ctaNote}</span>
        </div>
        <div className="v2-grain overflow-hidden rounded-[20px] p-5 text-white" key={goal.key}>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-[13.5px] font-semibold"><span className="size-2 rounded-full bg-[var(--v2-signal)]" />{g.run}</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11.5px] text-white/75">{g.sample}</span>
          </div>
          <ol className="v2-log mt-4 flex flex-col gap-2">
            {g.steps.map((st) => (
              <li key={st} className="flex items-center gap-2.5 text-[13.5px] text-white/85"><Icon name="check" size={13} className="text-[#7fd0a5]" />{st}</li>
            ))}
            {goal.people.map((p) => (
              <li key={p.name} className="mt-1 flex items-start gap-3 rounded-[14px] bg-white p-3 text-ink">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint text-[13px] font-semibold text-brand">{p.name[0]}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[14px] font-semibold">{p.name}</span>
                  <span className="text-[12.5px] text-muted">{p.role}{locale === "ar" ? "، " : ", "}{p.company}</span>
                  <span className="text-[13px] text-ink-2">{p.why}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[var(--v2-signal-soft)] px-2 py-0.5 text-[11.5px] font-medium text-[#7a4b06]">{p.source}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

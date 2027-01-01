"use client";

import { useState } from "react";
import { LANDING } from "@/lib/site/landing";
import type { ToolLang } from "@/lib/site/tools";
import { Icon, cx } from "./ui";

/** The Read section's example: one company, three ways to look at it. */
export function ReadTabs({ lang }: { lang: ToolLang }) {
  const t = LANDING[lang].read;
  const [on, setOn] = useState(0);
  const tab = t.tabs[on];
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div role="tablist" aria-label={t.heading} className="flex flex-wrap justify-center gap-2">
        {t.tabs.map((x, i) => (
          <button key={x.id} id={`read-tab-${x.id}`} type="button" role="tab" aria-selected={i === on} aria-controls="read-panel" tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              const forward = (e.key === "ArrowRight") !== (lang === "ar");
              const next = (i + (forward ? 1 : t.tabs.length - 1)) % t.tabs.length;
              setOn(next);
              document.getElementById(`read-tab-${t.tabs[next].id}`)?.focus();
            }}
            className={cx("h-11 cursor-pointer rounded-[12px] px-4 text-[15px] transition-colors sm:px-5", i === on ? "bg-brand text-white" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-rule hover:bg-paper")}>{x.label}</button>
        ))}
      </div>
      <div id="read-panel" role="tabpanel" aria-labelledby={`read-tab-${tab.id}`} className="grid w-full gap-8 rounded-[24px] bg-white p-6 text-start outline outline-1 -outline-offset-1 outline-wash-2 sm:p-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
        <div>
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-sand text-[#8a5a3c]"><Icon name="coffee" size={24} /></span>
            <span className="flex flex-col"><span className="text-[19px] font-medium text-ink">{t.org}</span><span className="text-[14px] text-muted">{t.orgMeta}</span></span>
          </div>
          <dl className="mt-5">
            {t.facts.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-t border-rule py-3.5 text-[15px]"><dt className="text-muted">{k}</dt><dd className="text-end text-ink">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div key={tab.id} className="flow-in flex flex-col lg:border-s lg:border-rule lg:ps-12">
          <p className="flex items-center gap-2 text-[14px] text-muted"><Icon name="globe" size={15} />{tab.source}</p>
          <p className="mt-4 text-[21px] leading-[1.5] font-medium text-pretty text-ink sm:text-[24px] rtl:leading-[1.7]">{tab.main}</p>
          <p className="mt-6 flex items-center gap-2 border-t border-rule pt-6 text-[14px] font-medium text-accent-ink"><Icon name="sparkles" size={15} />{tab.angleLabel}</p>
          <p className="mt-3 text-[18px] font-medium text-ink">{tab.angle}</p>
          <p className="mt-2 text-[15.5px] leading-[1.7] text-muted rtl:leading-[1.9]">{tab.why}</p>
        </div>
      </div>
    </div>
  );
}

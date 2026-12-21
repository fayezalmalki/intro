import { TOOLS, TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { FLOWS_PAGE } from "@/lib/site/flows";
import { EXAMPLES, EXAMPLES_PAGE, STARTER_IDS } from "@/lib/site/examples";
import { ExampleCard } from "./Examples";
import { Icon } from "./ui";
import { CampaignShowcase } from "./CampaignShowcase";
import { Flows } from "./Flows";
import { ToolBox } from "./ToolBox";
import { ToolsShell } from "./ToolsShell";

/**
 * The front door (/ and /ar): the tools, not a pitch. Each box runs signed
 * out; the pitch lives at /about, and signing in is one link away for whoever
 * wants the app. The look follows ffm.sa: warm paper ground, dark boxes with a
 * soft glow, small mono labels. Above the tools, "See it run" plays whole
 * flows (components/site/Flows.tsx) so visitors see where the steps lead.
 */
export function Tools({ lang, signedIn }: { lang: ToolLang; signedIn: boolean }) {
  const t = TOOLS_PAGE[lang];
  const live = TOOLS.filter((tool) => tool.status === "live");
  return (
    <ToolsShell lang={lang} signedIn={signedIn} current="tools">
      <section className="mb-10 flex max-w-[720px] flex-col gap-4 sm:mb-14">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{t.eyebrow}</span>
        <h1 className="display font-display text-[36px] leading-[1.08] font-medium tracking-[-1.4px] text-ink sm:text-[52px] sm:tracking-[-2px]">{t.heading}</h1>
        <p className="text-[16.5px] leading-[1.65] sm:text-[18px] rtl:leading-[1.85]" style={{ color: "#5f5c54" }}>{t.sub}</p>
      </section>

      <Flows lang={lang} />

      {/* Generic starters: one click runs a real tool, prefilled; the full list is at /examples. */}
      <section aria-labelledby="starters-h" className="mb-16 sm:mb-20" data-testid="starters">
        <h2 id="starters-h" className="display font-display mb-4 text-[22px] leading-[1.2] font-medium tracking-[-0.5px] text-ink sm:text-[24px]">{EXAMPLES_PAGE[lang].starters}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STARTER_IDS.map((id) => EXAMPLES.find((e) => e.id === id)!).map((e) => <li key={e.id}><ExampleCard e={e} lang={lang} /></li>)}
        </ul>
        <a href={lang === "ar" ? "/ar/examples" : "/examples"} data-testid="examples-link" className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-medium text-white" style={{ background: "#1d3d33" }}>
          {EXAMPLES_PAGE[lang].seeAll}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
        </a>
      </section>

      <CampaignShowcase lang={lang} />

      <div className="mb-6 flex max-w-[720px] flex-col gap-2">
        <h2 className="display font-display text-[24px] leading-[1.15] font-medium tracking-[-0.6px] text-ink sm:text-[28px]">{FLOWS_PAGE[lang].tools}</h2>
        <p className="text-[15px] leading-[1.65]" style={{ color: "#5f5c54" }}>{FLOWS_PAGE[lang].toolsSub}</p>
      </div>
      <div className="grid grid-flow-row-dense gap-4 sm:grid-cols-2" data-testid="tools-grid">
        {live.map((tool, i) => <ToolBox key={tool.slug} tool={tool} lang={lang} signedIn={signedIn} wide={live.length % 2 === 1 && i === live.length - 1} />)}
      </div>
      {/* Tools still being built: one quiet line, not boxes that take a third of the grid. */}
      <div className="mt-6 flex flex-col gap-2 text-[14px] leading-[1.6]" style={{ color: "#5f5c54" }} data-testid="tools-soon">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase">{t.soon}</span>
        <ul className="flex flex-col gap-1">
          {TOOLS.filter((tool) => tool.status === "soon").map((tool) => (
            <li key={tool.slug}><span className="font-medium text-ink">{tool.copy[lang].title}</span> · {tool.copy[lang].desc}</li>
          ))}
        </ul>
      </div>
    </ToolsShell>
  );
}

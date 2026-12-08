import { sharePath, type SharedResult } from "@/lib/share";
import { RESULT_PAGE, TOOLS, TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { ToolBox } from "./ToolBox";
import { ToolsShell } from "./ToolsShell";

/**
 * The front door (/ and /ar): the tools, not a pitch. Each box runs signed
 * out; the pitch lives at /about, and signing in is one link away for whoever
 * wants the app. The look follows ffm.sa: warm paper ground, dark boxes with a
 * soft glow, small mono labels.
 */
export function Tools({ lang, signedIn, recent = [] }: { lang: ToolLang; signedIn: boolean; recent?: SharedResult[] }) {
  const t = TOOLS_PAGE[lang];
  const rp = RESULT_PAGE[lang];
  return (
    <ToolsShell lang={lang} signedIn={signedIn} current="tools">
      <section className="mb-10 flex max-w-[720px] flex-col gap-4 sm:mb-14">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{t.eyebrow}</span>
        <h1 className="display font-display text-[36px] leading-[1.08] font-medium tracking-[-1.4px] text-ink sm:text-[52px] sm:tracking-[-2px]">{t.heading}</h1>
        <p className="text-[16.5px] leading-[1.65] sm:text-[18px] rtl:leading-[1.85]" style={{ color: "#5f5c54" }}>{t.sub}</p>
      </section>

      <div className="grid grid-flow-row-dense gap-4 sm:grid-cols-2" data-testid="tools-grid">
        {TOOLS.map((tool) => <ToolBox key={tool.slug} tool={tool} lang={lang} signedIn={signedIn} />)}
      </div>

      {recent.length > 0 && (
        <section className="mt-14 flex flex-col gap-4" data-testid="recent-results">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{rp.recent}</span>
            <p className="text-[14.5px]" style={{ color: "#6e6b63" }}>{rp.recentSub}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((r) => {
              const tool = TOOLS.find((x) => x.kind === r.tool);
              return (
                <li key={r.id}>
                  <a
                    href={`${sharePath(r.id)}?lang=${lang}`}
                    className="flex h-full flex-col gap-2 p-5 transition-colors hover:border-[#5fae8c]"
                    style={{ background: "#fbfaf7", border: "1px solid #e3e0d8" }}
                  >
                    <span className="font-mono text-[10.5px] tracking-[0.16em] uppercase" style={{ color: "#5f8e76" }}>{tool?.copy[lang].title}</span>
                    <span className="text-[16px] leading-[1.35] font-medium text-ink">{rp.heading[r.tool](r.query)}</span>
                    <span className="mt-auto font-mono text-[11px] tracking-[0.08em] uppercase" style={{ color: "#6e6b63" }}>{rp.total(r.data.total)}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </ToolsShell>
  );
}

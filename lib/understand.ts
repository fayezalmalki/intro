import "server-only";
import { env } from "cloudflare:workers";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { goalFromRules, type Goal } from "./goal";

const Schema = z.object({
  goal: z.enum(["job", "sell", "partner", "invest", "other"]),
  companyDomain: z.string(),
  functions: z.array(z.string()).max(4),
});

const SYSTEM = `Read one line someone typed into a B2B people-search box (Arabic or English).
Return:
- goal: job (they want to be hired), sell (find customers), partner, invest (raise money), or other.
- companyDomain: the company's website domain if a specific company is named (e.g. "Tabby" → "tabby.ai", "STC" → "stc.com.sa"); empty string if none or unsure.
- functions: the teams or roles they want to reach, as short English job-title words ("product", "engineering", "head of marketing"); empty if none.
Only use what the line says; never invent a company.`;

/**
 * "Get hired at tabby.ai in product" → { goal: "job", domain: "tabby.ai", titles: ["product"] }.
 * Rules first (free, instant); Claude Haiku only when the rules find no company.
 */
export async function understandGoal(text: string): Promise<Goal> {
  const rules = goalFromRules(text);
  if (rules.domain) return rules;
  const apiKey = (env as unknown as { ANTHROPIC_API_KEY?: string }).ANTHROPIC_API_KEY;
  if (!apiKey) return rules;
  try {
    const client = new Anthropic({ apiKey });
    const r = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      output_config: { effort: "low", format: zodOutputFormat(Schema) },
      system: SYSTEM,
      messages: [{ role: "user", content: text.slice(0, 300) }],
    });
    const out = r.stop_reason === "refusal" ? null : r.parsed_output;
    if (!out) return rules;
    const domain = out.companyDomain.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
    return {
      goal: out.goal === "other" ? rules.goal : out.goal,
      domain: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) ? domain : undefined,
      titles: out.functions.length ? out.functions.map((f) => f.toLowerCase()).slice(0, 4) : rules.titles,
      by: "claude",
    };
  } catch (error) {
    console.error(`[understand] claude failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    return rules;
  }
}

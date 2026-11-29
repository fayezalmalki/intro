import "server-only";
import { env } from "cloudflare:workers";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { SECTOR_OPTIONS } from "./search/markets";
import { WHO } from "./onboarding";

const SECTOR_IDS = SECTOR_OPTIONS.map((s) => s.id).filter((s) => s !== "Venture Capital & Private Equity") as [string, ...string[]];
const WHO_IDS = WHO.sell.map((w) => w.id) as [string, ...string[]];

const Schema = z.object({
  sectors: z.array(z.enum(SECTOR_IDS)).max(3),
  who: z.enum(WHO_IDS),
  whyAr: z.string(),
  whyEn: z.string(),
});

export type Buyers = z.infer<typeof Schema>;

const SYSTEM = `You help a Saudi B2B company find its first customers.
Given what a company does, pick the 1–3 sectors most likely to BUY from it
(not the company's own sector unless it sells to peers), and the role that
usually decides the purchase. whyAr / whyEn: one short sentence each, plain,
no hype, explaining the pick from the description. Arabic in Saudi dialect-
friendly MSA. Only use what the description supports; if it is too thin,
return an empty sectors list.`;

/**
 * "Who buys from you" for a company read from its website. Null when Claude
 * isn't configured or can't tell — onboarding then just asks, as before.
 */
export async function suggestBuyers(company: { name: string; description?: string; industry?: string }): Promise<Buyers | null> {
  const apiKey = (env as unknown as { ANTHROPIC_API_KEY?: string }).ANTHROPIC_API_KEY;
  if (!apiKey || !(company.description || company.industry)) return null;
  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      output_config: { effort: "low", format: zodOutputFormat(Schema) },
      system: SYSTEM,
      messages: [{ role: "user", content: `Company: ${company.name}\nIndustry: ${company.industry ?? "unknown"}\nWhat it does: ${(company.description ?? "").slice(0, 1200)}` }],
    });
    const out = response.stop_reason === "refusal" ? null : response.parsed_output;
    return out && out.sectors.length ? out : null;
  } catch (error) {
    console.error(`[buyers] suggestion failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    return null;
  }
}

import { env } from "cloudflare:workers";
import Anthropic from "@anthropic-ai/sdk";
import { apiAccount } from "@/lib/search/http";

export const dynamic = "force-dynamic";

/** GET → { ok, model, error? }: one tiny Claude Haiku call, so an admin can see the key works. Admins only. */
export async function GET(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  if (account.role !== "admin") return Response.json({ error: "forbidden" }, { status: 403 });
  const apiKey = (env as unknown as { ANTHROPIC_API_KEY?: string }).ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json({ ok: false, error: "ANTHROPIC_API_KEY is not set" });
  try {
    const r = await new Anthropic({ apiKey }).messages.create({ model: "claude-haiku-5-5", max_tokens: 64, output_config: { effort: "low" }, messages: [{ role: "user", content: "Reply with the single word: ok" }] });
    const text = r.content.find((b) => b.type === "text");
    return Response.json({ ok: true, model: r.model, reply: text && "text" in text ? text.text.slice(0, 20) : "" });
  } catch (error) {
    const e = error as { status?: number; name?: string; message?: string };
    return Response.json({ ok: false, error: `${e.name ?? "Error"} ${e.status ?? ""} ${String(e.message ?? error).slice(0, 200)}` });
  }
}

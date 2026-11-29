import "server-only";
import { env } from "cloudflare:workers";
import * as repo from "./db/repo";
import { PREVIEW_CAPS, dayStart } from "./preview";
import { TregProvider } from "./sourcing/treg";
import { devToolsEnabled } from "./env";
import type { Account } from "./types";

/**
 * The free-preview gate for signed-in lookups: today's account cap, and the
 * treg client (null offline in development, so callers can return samples).
 */
export async function previewGate(account: Account): Promise<{ treg: TregProvider | null; scope: string; key: string } | Response> {
  const scope = `acct:${account.id}`;
  if ((await repo.previewsSince(scope, dayStart())) >= PREVIEW_CAPS.account) return Response.json({ error: "preview_cap" }, { status: 429 });
  const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
  if (!token && !devToolsEnabled) return Response.json({ error: "unavailable" }, { status: 503 });
  return { treg: token ? new TregProvider(token) : null, scope, key: `${scope}:${dayStart().slice(0, 10)}` };
}

import "server-only";
import { env } from "cloudflare:workers";
import * as repo from "./db/repo";
import { PREVIEW_CAPS, dayStart, ipScope } from "./preview";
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

/**
 * The same gate for a public tool, signed in or not. Signed in, it is
 * previewGate. Signed out, the visitor's hashed IP and the global anonymous
 * pool are both checked (PREVIEW_CAPS.ip and .anon), exactly as /api/preview
 * does for the landing, and every scope is returned so the caller records the
 * run against each.
 */
export async function publicPreviewGate(request: Request, account: Account | null): Promise<{ treg: TregProvider | null; scopes: string[]; key: string } | Response> {
  if (account) {
    const gate = await previewGate(account);
    return gate instanceof Response ? gate : { treg: gate.treg, scopes: [gate.scope], key: gate.key };
  }
  const salt = (env as unknown as { BETTER_AUTH_SECRET?: string }).BETTER_AUTH_SECRET ?? "intro";
  const scopes = [await ipScope(request.headers.get("cf-connecting-ip") ?? "local", salt), "anon"];
  const limits = [PREVIEW_CAPS.ip, PREVIEW_CAPS.anon];
  for (let i = 0; i < scopes.length; i++) {
    if ((await repo.previewsSince(scopes[i], dayStart())) >= limits[i]) return Response.json({ error: "signup_for_more" }, { status: 429 });
  }
  const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
  if (!token && !devToolsEnabled) return Response.json({ error: "unavailable" }, { status: 503 });
  return { treg: token ? new TregProvider(token) : null, scopes, key: `${scopes[0]}:${dayStart().slice(0, 10)}` };
}

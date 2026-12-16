import { env } from "cloudflare:workers";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TURNSTILE_ACTION } from "@/lib/turnstile";

const sent = vi.hoisted(() => ({ codes: [] as string[] }));
vi.mock("@/lib/mailer", () => ({ sendOtpEmail: async (email: string) => void sent.codes.push(email) }));

const vars = env as unknown as Record<string, string | undefined>;
const verdict = (body: unknown) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } })));

// A fresh address each time, so the rate limit (3 a minute per IP) stays out of it.
let caller = 0;
async function askForCode(path: string, token?: string) {
  const { getAuth } = await import("@/lib/auth");
  return getAuth().handler(new Request(`https://intro.sa/api/auth${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://intro.sa", "cf-connecting-ip": `203.0.113.${++caller}`, ...(token ? { "x-captcha-response": token } : {}) },
    body: JSON.stringify({ email: "fixture@example.test", type: "sign-in" }),
  }));
}

describe("bot check before a sign-in code", () => {
  beforeAll(() => {
    vars.BETTER_AUTH_SECRET = "fixture-secret-fixture-secret-fixture";
    vars.BETTER_AUTH_URL = "https://intro.sa";
    vars.TURNSTILE_SECRET = "fixture";
  });
  afterAll(() => {
    delete vars.TURNSTILE_SECRET;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    sent.codes = [];
  });

  it.each(["/email-otp/send-verification-otp", "/email-otp/request-password-reset", "/forget-password/email-otp", "/email-otp/request-email-change"])("refuses %s without a token", async (path) => {
    expect((await askForCode(path)).status).toBe(400);
    expect(sent.codes).toEqual([]);
  });

  it.each([
    ["a rejected token", { success: false }],
    ["a token for another form", { success: true, action: "other", hostname: "intro.sa" }],
    ["a token from another site", { success: true, action: TURNSTILE_ACTION, hostname: "example.com" }],
  ])("refuses %s", async (_name, body) => {
    verdict(body);
    expect((await askForCode("/email-otp/send-verification-otp", "token")).status).toBe(403);
    expect(sent.codes).toEqual([]);
  });

  it("sends the code for a good token", async () => {
    verdict({ success: true, action: TURNSTILE_ACTION, hostname: "intro.sa" });
    expect((await askForCode("/email-otp/send-verification-otp", "token")).status).toBe(200);
    expect(sent.codes).toEqual(["fixture@example.test"]);
  });
});

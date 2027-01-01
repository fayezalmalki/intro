import vinext from "vinext/server/fetch-handler";
import { staticAsset } from "./static-asset";

export { AccountGate } from "./account-gate";
export { RequestWorkflow } from "./request-workflow";

/** Hosts that redirect to the apex (see cloudflare.config.ts `domains`). */
const ALIASES = new Set(["www.intro.sa", "app.intro.sa"]);

/**
 * The Worker entry. HTTP goes to vinext (the Next.js app); Durable Object and
 * Workflow classes are re-exported here so the runtime can find them. Later
 * phases add the email, queue and scheduled handlers alongside `fetch`.
 */
export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (ALIASES.has(url.hostname)) {
      url.hostname = "intro.sa";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/_next/static/")) return staticAsset(request, (env as { ASSETS: Fetcher }).ASSETS);
    return vinext.fetch!(request, env, ctx);
  },
  /** Daily at 06:00 UTC (09:00 Riyadh): expired credits, follow-up reminders, the company watch (news and jobs for saved leads), the directory pages (/places), and an admin alert if anything failed. */
  async scheduled(_controller, _env, ctx) {
    const { sendDueReminders } = await import("../lib/reminders");
    const { sendAdminAlerts } = await import("../lib/alerts");
    const { refreshWatched } = await import("../lib/watch");
    const { expireDueCredits } = await import("../lib/db/repo");
    const { issueMissingInvoices, settleOpenOrders } = await import("../lib/billing/settle");
    const { buildPlacePages } = await import("../lib/place-pages-build");
    ctx.waitUntil(Promise.allSettled([
      // Late payments first, so a pack bought yesterday carries the balance over before anything expires.
      settleOpenOrders().catch((error) => console.error("[billing] settling open orders failed", error)).then(() => issueMissingInvoices()).catch((error) => console.error("[billing] issuing missing invoices failed", error)).then(() => expireDueCredits()).then((r) => console.log(`[credits] expired ${r.credits} credits on ${r.accounts} accounts`)),
      refreshWatched().then((r) => console.log(`[watch] refreshed ${r.companies} companies, ${r.failed} failed`)),
      buildPlacePages().then((r) => console.log(`[place-pages] built ${r.pages} pages, ${r.failed} failed`)),
      sendDueReminders().then((r) => console.log(`[reminders] ${r.leads} follow-ups across ${r.accounts} accounts`)),
      sendAdminAlerts().then((sent) => console.log(`[alerts] ${sent ? "sent" : "nothing to report"}`)),
    ]));
  },
} satisfies ExportedHandler;

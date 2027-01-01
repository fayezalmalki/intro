import "server-only";
import { workingIn } from "../db/team";
import * as repo from "../db/repo";
import { sendReceipt } from "../mailer";
import { fetchInvoice, moyasarKey, type Invoice } from "./moyasar";
import { moyasarIsLive } from "./moyasar";
import { PACKAGES } from "./packages";
import { issueTaxInvoice, seller } from "./tax-invoice";

/** Only real money gets a tax invoice, and only once the seller's VAT details are set. */
async function issueFor(order: repo.CreditOrder) {
  const from = seller();
  if (!from || !moyasarIsLive()) return null;
  try {
    return await issueTaxInvoice(order, from);
  } catch (error) {
    // The daily job tries again; the customer's credits don't wait for it.
    console.error("[billing] tax invoice failed", error);
    return null;
  }
}

/** Issues invoices that failed at payment time. Looks back 3 days, so switching invoicing on never back-dates old sales. */
export async function issueMissingInvoices(): Promise<number> {
  if (!seller() || !moyasarIsLive()) return 0;
  let issued = 0;
  for (const order of await repo.paidWithoutInvoice(new Date(Date.now() - 3 * 86_400_000))) if (await issueFor(order)) issued += 1;
  return issued;
}

/**
 * Settles an order on what Moyasar says, and emails a receipt the one time it
 * grants credits. The return page, Moyasar's callback and the catch-up below
 * all come through here, so it doesn't matter which one arrives first.
 */
export async function settle(order: repo.CreditOrder, invoice: Invoice) {
  return repo.settleOrder(order, invoice, undefined, async () => {
    const taxInvoice = await issueFor(order);
    try {
      const people = await workingIn(order.accountId);
      const to = people.find((p) => p.id === order.boughtById) ?? people[0];
      if (!to) return;
      const locale = to.locale === "en" ? "en" : "ar";
      await sendReceipt({
        to: to.email, name: to.displayName, locale, orderId: order.id, credits: order.credits, sar: order.amountHalalas / 100, taxInvoice: taxInvoice?.number,
        pack: PACKAGES.find((p) => p.id === order.package)?.[locale] ?? order.package, expiresAt: await repo.creditExpiry(order.accountId),
      });
    } catch (error) {
      // The credits are in; a failed email must not look like a failed payment.
      console.error("[billing] receipt email failed", error);
    }
  });
}

/**
 * Catches payments whose confirmation never arrived: the customer closed the
 * tab before returning and Moyasar's callback was lost. Runs for one account
 * when its billing page opens, and for everyone in the daily cron.
 */
export async function settleOpenOrders(accountId?: string): Promise<number> {
  const key = moyasarKey();
  if (!key) return 0;
  const orders = await repo.openOrders({ accountId, since: new Date(Date.now() - 3 * 86_400_000), limit: accountId ? 3 : 100 });
  let paid = 0;
  for (const order of orders) {
    try {
      const invoice = await fetchInvoice(key, order.invoiceId!);
      if (invoice && (await settle(order, invoice)) === "paid") paid += 1;
    } catch (error) {
      console.error("[billing] could not check an open order", error);
    }
  }
  return paid;
}

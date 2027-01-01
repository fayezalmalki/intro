import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { Card, PageHeader } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { formatDate } from "@/lib/billing/expiry";
import { PACKAGES } from "@/lib/billing/packages";
import { taxInvoiceFor } from "@/lib/billing/tax-invoice";
import { TaxInvoiceView } from "@/components/app/TaxInvoice";
import * as repo from "@/lib/db/repo";
import { canManageTeam, pageAccount, personId } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Receipt · Intro", robots: { index: false, follow: false } };

/** One paid order, laid out to print or save as PDF: its tax invoice when one was issued, else a payment receipt. */
export default async function Receipt({ searchParams }: { searchParams: Promise<{ order?: string; lang?: string }> }) {
  const { order: id, lang: l } = await searchParams;
  const account = await pageAccount(`/billing/receipt?order=${encodeURIComponent(id ?? "")}`);
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const ar = lang === "ar";
  const order = id ? await repo.getOrder(id) : null;
  const allowed = order && ((order.accountId === account.id && canManageTeam(account)) || order.boughtById === personId(account) || order.accountId === personId(account));
  if (!order || !allowed || order.status !== "paid") notFound();
  const credits = await repo.creditBalance(account.id);
  const back = <a href={`/billing?lang=${lang}`} className="text-[13.5px] font-medium text-brand print:hidden">{ar ? "الرصيد والمدفوعات" : "Back to billing"}</a>;
  const invoice = await taxInvoiceFor(order.id);
  if (invoice) return <AppShell account={account} lang={lang} on="billing" credits={credits}><TaxInvoiceView invoice={invoice} lang={lang} back={back} /></AppShell>;
  const pack = PACKAGES.find((p) => p.id === order.package)?.[lang] ?? order.package;
  const rows: [string, string][] = [
    [ar ? "رقم الطلب" : "Order", order.id],
    [ar ? "التاريخ" : "Date", formatDate(order.paidAt ?? order.createdAt, lang)],
    ...(account.company ? [[ar ? "الشركة" : "Company", account.company] as [string, string]] : []),
    [ar ? "الباقة" : "Pack", pack],
    [ar ? "الرصيد" : "Credits", order.credits.toLocaleString("en")],
    [ar ? "طريقة الدفع" : "Paid through", ar ? "ميسّر" : "Moyasar"],
    ...(order.invoiceId ? [[ar ? "مرجع الدفع" : "Payment reference", order.invoiceId] as [string, string]] : []),
  ];
  return (
    <AppShell account={account} lang={lang} on="billing" credits={credits}>
      <div className="mx-auto flex max-w-[620px] flex-col gap-5">
        <PageHeader title={ar ? "إيصال دفع" : "Payment receipt"} sub="intro.sa" actions={back} />
        <Card className="flex flex-col gap-4 p-6" as="section">
          <dl className="flex flex-col divide-y divide-line-2 text-[14.5px]" data-testid="receipt">
            {rows.map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-ink [overflow-wrap:anywhere]" dir="auto">{v}</dd></div>)}
            <div className="flex justify-between gap-6 pt-4 text-[17px] font-semibold text-ink"><dt>{ar ? "المبلغ المدفوع" : "Amount paid"}</dt><dd>{(order.amountHalalas / 100).toFixed(2)} {ar ? "ريال" : "SAR"}</dd></div>
          </dl>
          <p className="text-[12.5px] text-subtle">{ar ? "هذا إيصال دفع وليس فاتورة ضريبية. لحفظه، اطبع الصفحة أو احفظها ملف PDF من متصفحك." : "This is a payment receipt, not a tax invoice. To keep it, print this page or save it as a PDF from your browser."}</p>
        </Card>
      </div>
    </AppShell>
  );
}

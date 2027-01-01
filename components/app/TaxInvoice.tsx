import type { ReactNode } from "react";
import { renderSVG } from "uqr";
import { Card, PageHeader } from "./ui";
import { VAT_RATE, type TaxInvoice } from "@/lib/billing/tax-invoice";

const sar = (halalas: number) => (halalas / 100).toFixed(2);
/** Riyadh time, the same in both languages. */
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

/** A Saudi tax invoice. Arabic is always shown, as the law requires, with English beside it. */
export function TaxInvoiceView({ invoice: i, lang, back }: { invoice: TaxInvoice; lang: "ar" | "en"; back: ReactNode }) {
  const full = i.type === "full";
  const title = { ar: full ? "فاتورة ضريبية" : "فاتورة ضريبية مبسطة", en: full ? "Tax invoice" : "Simplified tax invoice" };
  const label = (ar: string, en: string) => <span className="text-muted"><bdi lang="ar" dir="rtl">{ar}</bdi> · <bdi lang="en" dir="ltr">{en}</bdi></span>;
  const row = (ar: string, en: string, v: ReactNode) => <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5"><dt>{label(ar, en)}</dt><dd className="text-ink [overflow-wrap:anywhere]" dir="auto">{v}</dd></div>;
  const { buyer } = i;
  return (
    <div className="mx-auto flex max-w-[680px] flex-col gap-5">
      <PageHeader title={`${title.ar} · ${title.en}`} sub={i.number} actions={back} />
      <Card className="flex flex-col gap-6 p-6" as="section">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex flex-col gap-1 text-[14.5px]">
            <strong className="text-[16px] text-ink" lang="ar">{i.seller.nameAr}</strong>
            <span className="text-ink"><bdi lang="en">{i.seller.nameEn}</bdi></span>
            <span className="text-ink-2"><bdi>{i.seller.address}</bdi></span>
            <span>{label("الرقم الضريبي", "VAT number")} <span className="text-ink" dir="ltr">{i.seller.vat}</span></span>
          </div>
          <div className="w-[128px] shrink-0" role="img" aria-label={lang === "ar" ? "رمز الفاتورة" : "Invoice QR code"} data-qr={i.qr} dangerouslySetInnerHTML={{ __html: renderSVG(i.qr, { border: 2 }) }} />
        </div>
        <dl className="flex flex-col divide-y divide-line-2 text-[14.5px]" data-testid="tax-invoice">
          {row("رقم الفاتورة", "Invoice number", i.number)}
          {row("تاريخ الإصدار", "Issued", <span dir="ltr">{when(i.issuedAt)}</span>)}
          {row("تاريخ الدفع", "Paid", <span dir="ltr">{when(i.paidAt)}</span>)}
          {buyer.name && row("العميل", "Customer", buyer.name)}
          {buyer.vat && row("الرقم الضريبي للعميل", "Customer VAT number", <span dir="ltr">{buyer.vat}</span>)}
          {buyer.address && row("عنوان العميل", "Customer address", buyer.address)}
          {row("الوصف", "Description", <span className="flex flex-col"><span lang="ar" dir="rtl">{i.line.ar}</span><span lang="en" dir="ltr">{i.line.en}</span></span>)}
          {row("الكمية", "Quantity", i.line.quantity)}
          {row("سعر الوحدة بدون الضريبة", "Unit price before VAT", <span dir="ltr">{sar(i.net)} SAR</span>)}
          {row("المبلغ الخاضع للضريبة", "Taxable amount", <span dir="ltr">{sar(i.net)} SAR</span>)}
          {row(`ضريبة القيمة المضافة ${VAT_RATE}%`, `VAT ${VAT_RATE}%`, <span dir="ltr">{sar(i.vat)} SAR</span>)}
          <div className="flex flex-wrap justify-between gap-x-6 pt-4 text-[17px] font-semibold text-ink"><dt>الإجمالي شامل الضريبة · Total with VAT</dt><dd dir="ltr">{sar(i.total)} SAR</dd></div>
        </dl>
        <p className="text-[12.5px] text-subtle print:hidden">{lang === "ar" ? "لحفظ الفاتورة، اطبع الصفحة أو احفظها ملف PDF من متصفحك." : "To keep this invoice, print this page or save it as a PDF from your browser."}</p>
      </Card>
    </div>
  );
}

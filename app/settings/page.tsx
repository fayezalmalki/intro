import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { SubmitButton } from "@/components/app/SubmitButton";
import { Card, PageHeader, Tip } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { Icon } from "@/components/site/ui";
import { deleteAccountAction, signOutOthersAction, updateSettingsAction } from "@/lib/actions";
import { mailboxConfigured } from "@/lib/mailbox";
import * as repo from "@/lib/db/repo";
import { getTeam } from "@/lib/db/team";
import { pageAccount, personId } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings · Intro" };

const C = {
  en: {
    title: "Settings", sub: "Your profile, the emails we send you, and your data.",
    profile: "Profile", profileSub: "Used in the first lines we draft for you.", name: "Name", jobTitle: "Role", company: "Company", website: "Company website", linkedin: "LinkedIn profile",
    language: "Language", ar: "العربية", en: "English",
    emails: "Emails", results: "When a request's list is ready", reminders: "Daily reminder of follow-ups and next steps due",
    signIn: (e: string) => `You sign in with ${e} using a one-time code.`,
    save: "Save", saving: "Saving…", saved: "Saved.",
    security: "Sign-in", securitySub: "Used Intro on a shared or lost device? Sign it out from here.", signOutOthers: "Sign out other devices", signOut: "Sign out", othersDone: "Every other device is signed out.",
    data: "Your data", dataSub: "Download everything we hold about you as one file: profile, leads, notes, lists and credits.", download: "Download my data",
    danger: "Delete account", dangerSub: "Deletes your account, leads, notes, requests and credits for good. Payment records are kept as the law requires. This can't be undone.", dangerTeam: (n: number) => `${n} ${n === 1 ? "person works" : "people work"} in your account as a team. They lose its leads, lists and credits too.`,
    confirmLabel: (e: string) => `Type ${e} to confirm`, deleteGo: "Delete my account", deleting: "Deleting…", mismatch: "That isn't your email, so nothing was deleted.",
    legal: "Privacy policy", terms: "Terms",
    mailbox: "Send from your email", mailboxSub: "Connect Gmail or Google Workspace to send outreach from your own address. Intro asks only for permission to send: it can't read, search or delete your mail. Replies come to your inbox.",
    connect: "Connect Gmail", reconnect: "Reconnect", disconnect: "Disconnect", connectedAs: (e: string) => `Sending as ${e}`, brokenAs: (e: string) => `${e}: Google stopped accepting Intro's access. Reconnect to keep sending.`,
    mailboxOff: "Connecting a mailbox isn't switched on yet.",
    mailboxNote: { connected: "Gmail connected.", denied: "Gmail wasn't connected: the request was cancelled.", scope: "Gmail wasn't connected: the permission to send was left unticked.", failed: "Gmail couldn't be connected. Try again.", unavailable: "Connecting Gmail isn't switched on yet.", disconnected: "Gmail disconnected, and Intro's access was revoked at Google." } as Record<string, string>,
  },
  ar: {
    title: "الإعدادات", sub: "ملفك، والرسائل اللي نرسلها لك، وبياناتك.",
    profile: "ملفك", profileSub: "نستخدمه في أول سطر نكتبه لك.", name: "الاسم", jobTitle: "المنصب", company: "الشركة", website: "موقع الشركة", linkedin: "ملف لينكدإن",
    language: "اللغة", ar: "العربية", en: "English",
    emails: "الرسائل", results: "لما تجهز قائمة أي طلب", reminders: "تذكير يومي بالمتابعات والخطوات المستحقة",
    signIn: (e: string) => `تدخل بـ ${e} برمز يُستخدم مرة وحدة.`,
    save: "احفظ", saving: "نحفظ…", saved: "تم الحفظ.",
    security: "تسجيل الدخول", securitySub: "استخدمت انترو على جهاز مشترك أو مفقود؟ سجّل خروجه من هنا.", signOutOthers: "سجّل خروج الأجهزة الأخرى", signOut: "تسجيل الخروج", othersDone: "سجّلنا خروج كل الأجهزة الأخرى.",
    data: "بياناتك", dataSub: "نزّل كل اللي عندنا عنك: ملفك وعملاؤك وملاحظاتك وقوائمك ورصيدك، في ملف.", download: "نزّل بياناتي",
    danger: "حذف الحساب", dangerSub: "يحذف حسابك وعملاءك وملاحظاتك وقوائمك ورصيدك نهائيًا. سجلات الدفع نحتفظ فيها كما يلزم النظام. ما يمكن التراجع.", dangerTeam: (n: number) => `يعمل معك في هذا الحساب فريق (${n}). سيفقدون عملاءه وقوائمه ورصيده أيضًا.`,
    confirmLabel: (e: string) => `اكتب ${e} للتأكيد`, deleteGo: "احذف حسابي", deleting: "نحذف…", mismatch: "هذا مو بريدك، ما حذفنا شيء.",
    legal: "سياسة الخصوصية", terms: "الشروط",
    mailbox: "أرسل من بريدك", mailboxSub: "اربط Gmail أو Google Workspace عشان ترسل رسائل التواصل من عنوانك. انترو يطلب صلاحية الإرسال فقط: ما يقدر يقرأ بريدك ولا يبحث فيه ولا يحذف منه. الردود توصل بريدك.",
    connect: "اربط Gmail", reconnect: "اربطه من جديد", disconnect: "افصل", connectedAs: (e: string) => `ترسل باسم ${e}`, brokenAs: (e: string) => `${e}: Google أوقف وصول انترو. اربطه من جديد عشان تكمل الإرسال.`,
    mailboxOff: "ربط البريد غير مفعّل بعد.",
    mailboxNote: { connected: "انربط Gmail.", denied: "ما انربط Gmail: انلغى الطلب.", scope: "ما انربط Gmail: ما تم اختيار صلاحية الإرسال.", failed: "ما قدرنا نربط Gmail. جرّب مرة ثانية.", unavailable: "ربط Gmail غير مفعّل بعد.", disconnected: "فصلنا Gmail وألغينا وصول انترو عند Google." } as Record<string, string>,
  },
};

const input = "h-11 w-full rounded-[12px] bg-surface-2 px-3.5 text-[15px] text-ink outline-none placeholder:text-faint focus:outline-2 focus:outline-brand";
const quiet = "h-10 cursor-pointer rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface";
const lbl = "flex flex-col gap-1.5 text-[13px] font-medium text-subtle";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ lang?: string; saved?: string; confirm?: string; mailbox?: string; others?: string }> }) {
  const { lang: l, saved, confirm, mailbox: mailboxNote, others } = await searchParams;
  const account = await pageAccount("/settings");
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  const [credits, conn] = await Promise.all([repo.creditBalance(account.id), repo.getMailConnection(personId(account))]);
  const teammates = (await getTeam(personId(account))).members.length;
  const mailboxOn = mailboxConfigured();
  const note = mailboxNote ? t.mailboxNote[mailboxNote] : undefined;
  const connectHref = `/api/mail/google/start?next=${encodeURIComponent(`/settings?lang=${lang}`)}`;
  return (
    <AppShell account={account} lang={lang} on="settings" credits={credits}>
      <div className="mx-auto flex max-w-[760px] flex-col gap-6">
        <PageHeader title={t.title} sub={t.sub} />
        {saved && <p role="status" className="rounded-[12px] bg-success-soft px-4 py-3 text-[14px] text-success-ink">{t.saved}</p>}

        <Card className="p-5 sm:p-6">
          <form action={updateSettingsAction} className="flex flex-col gap-6">
            <section className="flex flex-col gap-4">
              <div><h2 className="text-[16px] font-semibold text-ink">{t.profile}</h2><p className="text-[13px] text-subtle">{t.profileSub}</p></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={lbl}>{t.name}<input name="displayName" required defaultValue={account.displayName} dir="auto" className={input} /></label>
                <label className={lbl}>{t.jobTitle}<input name="jobTitle" defaultValue={account.jobTitle ?? ""} dir="auto" className={input} /></label>
                {/* A team's company is its owner's to edit. */}
                {!account.team && <><label className={lbl}>{t.company}<input name="company" defaultValue={account.company ?? ""} dir="auto" className={input} /></label>
                <label className={lbl}>{t.website}<input name="companyWebsite" defaultValue={account.companyWebsite ?? ""} dir="ltr" className={input} /></label></>}
                <label className={`${lbl} sm:col-span-2`}>{t.linkedin}<input name="linkedinUrl" defaultValue={account.linkedinUrl ?? ""} dir="ltr" className={input} /></label>
              </div>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1.5 text-[13px] font-medium text-subtle">{t.language}</legend>
                <div className="flex gap-2">
                  {(["ar", "en"] as const).map((x) => (
                    <label key={x} className="flex cursor-pointer items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-[14px] text-ink has-[:checked]:bg-brand has-[:checked]:text-white">
                      <input type="radio" name="locale" value={x} defaultChecked={account.locale === x} className="sr-only" />{t[x]}
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>
            <section className="flex flex-col gap-3 border-t border-line pt-5">
              <h2 className="text-[16px] font-semibold text-ink">{t.emails}</h2>
              {([["notifyResults", t.results, account.notifyResults], ["notifyReminders", t.reminders, account.notifyReminders]] as const).map(([name, text, on]) => (
                <label key={name} className="flex cursor-pointer items-center gap-3 text-[14.5px] text-ink">
                  <input type="checkbox" name={name} defaultChecked={on ?? true} data-testid={name} className="size-4 accent-[var(--color-brand,#1D3D33)]" />{text}
                </label>
              ))}
              <p className="text-[12.5px] text-subtle" dir="auto">{t.signIn(account.email)}</p>
            </section>
            <div className="flex justify-end border-t border-line pt-4"><SubmitButton pending={t.saving} icon="check" testId="save-settings">{t.save}</SubmitButton></div>
          </form>
        </Card>

        <Card className="flex flex-col gap-3 p-5 sm:p-6" data-testid="mailbox-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex max-w-[480px] flex-col gap-1"><h2 className="text-[16px] font-semibold text-ink">{t.mailbox}</h2><p className="text-[13.5px] text-muted">{t.mailboxSub}</p></div>
            <div className="flex items-center gap-2">
              {conn && (
                <form action="/api/mail/disconnect" method="post">
                  <input type="hidden" name="next" value={`/settings?lang=${lang}`} />
                  <button type="submit" data-testid="mailbox-disconnect" className="h-10 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">{t.disconnect}</button>
                </form>
              )}
              {mailboxOn && (!conn || conn.status !== "active") && (
                <a href={connectHref} data-testid="mailbox-connect" className="flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-[14px] font-medium text-white hover:bg-brand-2"><Icon name="mail" size={14} />{conn ? t.reconnect : t.connect}</a>
              )}
            </div>
          </div>
          {conn && <p className="text-[13.5px] text-ink-2" dir="auto">{conn.status === "active" ? t.connectedAs(conn.email) : t.brokenAs(conn.email)}</p>}
          {!conn && !mailboxOn && <p className="text-[12.5px] text-subtle">{t.mailboxOff}</p>}
          {note && <p role="status" className="rounded-[12px] bg-surface px-3.5 py-2.5 text-[13.5px] text-ink-2">{note}</p>}
        </Card>

        <Card className="flex flex-col gap-3 p-5 sm:p-6">
          <div id="security" className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex max-w-[400px] flex-col gap-1"><h2 className="text-[16px] font-semibold text-ink">{t.security}</h2><p className="text-[13.5px] text-muted">{t.securitySub}</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <form action={signOutOthersAction}><input type="hidden" name="lang" value={lang} /><button type="submit" data-testid="sign-out-others" className={quiet}>{t.signOutOthers}</button></form>
              <form action="/signout" method="post"><button type="submit" data-testid="settings-sign-out" className={quiet}>{t.signOut}</button></form>
            </div>
          </div>
          {others && <p role="status" className="rounded-[12px] bg-success-soft px-3.5 py-2.5 text-[13.5px] text-success-ink">{t.othersDone}</p>}
        </Card>

        <Card className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="flex max-w-[460px] flex-col gap-1"><h2 className="text-[16px] font-semibold text-ink">{t.data}</h2><p className="text-[13.5px] text-muted">{t.dataSub}</p></div>
          <a href="/api/me/export" data-testid="export-data" className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="file-text" size={14} />{t.download}</a>
        </Card>

        <Card className="p-5 outline-accent-soft sm:p-6">
          <form id="delete" action={deleteAccountAction} className="flex flex-col gap-3">
            <input type="hidden" name="lang" value={lang} />
            <h2 className="text-[16px] font-semibold text-accent-ink">{t.danger}</h2>
            <p className="text-[13.5px] text-muted">{t.dangerSub}</p>
            {teammates > 0 && <Tip icon="users" tone="peach">{t.dangerTeam(teammates)}</Tip>}
            {confirm && <Tip icon="ban" tone="peach">{t.mismatch}</Tip>}
            <label className={lbl}>{t.confirmLabel(account.email)}<input name="confirm" autoComplete="off" dir="ltr" data-testid="delete-confirm" className={input} /></label>
            <div className="flex justify-end"><SubmitButton pending={t.deleting} icon="ban" testId="delete-account">{t.deleteGo}</SubmitButton></div>
          </form>
        </Card>

        <p className="text-center text-[12.5px] text-subtle">
          <a href={`/privacy?lang=${lang}`} className="hover:text-ink">{t.legal}</a> · <a href={`/terms?lang=${lang}`} className="hover:text-ink">{t.terms}</a>
        </p>
      </div>
    </AppShell>
  );
}

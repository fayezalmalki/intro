import type { Metadata } from "next";
import { SubmitButton } from "@/components/app/SubmitButton";
import { AuthShell, pickLang, primaryBtn, withLang } from "@/components/site/AuthShell";
import { Icon } from "@/components/site/ui";
import { getInvite } from "@/lib/db/team";
import { pageAccount } from "@/lib/session";
import { acceptInviteAction } from "@/lib/team-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Join a team · Intro", robots: { index: false, follow: false } };

const C = {
  en: {
    title: (n: string) => `Join ${n}`, sub: (who: string) => `${who} invited you to work with them on Intro. You'll share the team's leads, lists and credits.`,
    own: "Your own account, leads and credits stay separate. You can switch back any time from Team.", accept: "Join the team", joining: "Joining…",
    gone: "This invite isn't valid any more", goneSub: "It was used, cancelled or expired. Ask the person who invited you to send a new one.", home: "Go to Intro",
    other: "This invite is for another email", otherSub: (e: string) => `You're signed in as ${e}. Sign out, then open the link again and sign in with the address that received it.`, out: "Sign out",
  },
  ar: {
    title: (n: string) => `انضم إلى ${n}`, sub: (who: string) => `دعاك ${who} للعمل معه في انترو. ستشاركون عملاء الفريق وقوائمه ورصيده.`,
    own: "يبقى حسابك الخاص وعملاؤه ورصيده منفصلًا، ويمكنك الرجوع إليه متى شئت من صفحة الفريق.", accept: "انضم إلى الفريق", joining: "ننضم…",
    gone: "لم تعد هذه الدعوة صالحة", goneSub: "استُخدمت أو أُلغيت أو انتهت مدتها. اطلب من صاحب الدعوة إرسال دعوة جديدة.", home: "افتح انترو",
    other: "هذه الدعوة لبريد آخر", otherSub: (e: string) => `دخلت بالبريد ${e}. سجّل الخروج، ثم افتح الرابط مجددًا وادخل بالبريد الذي وصلته الدعوة.`, out: "تسجيل الخروج",
  },
};

/** Where the invite email lands, after sign-in (and a first-time profile). Joining takes a click. */
export default async function JoinTeam({ searchParams }: { searchParams: Promise<{ invite?: string; lang?: string }> }) {
  const { invite: id = "", lang: l } = await searchParams;
  const account = await pageAccount(`/team/join?${new URLSearchParams({ invite: id, ...(l && { lang: l }) })}`);
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  const found = id ? await getInvite(id) : null;
  const mine = found?.invite.email === account.email.toLowerCase();
  const [title, sub] = !found ? [t.gone, t.goneSub] : !mine ? [t.other, t.otherSub(account.email)]
    : [t.title(found.team.company || found.team.displayName), t.sub(found.team.displayName)];
  return (
    <AuthShell lang={lang} wide switchHref={withLang("/team/join", { invite: id }, lang === "ar" ? "en" : "ar")}>
      <div className="flex flex-col items-start gap-5">
        <span className="flex size-12 items-center justify-center rounded-[14px] bg-mint text-brand"><Icon name={mine ? "users" : "lock"} size={22} /></span>
        <div className="flex flex-col gap-2">
          <h1 dir="auto" className="display font-display text-[28px] leading-[1.15] font-medium tracking-[-1px] text-ink">{title}</h1>
          <p dir="auto" className="text-[15px] leading-[24px] text-muted rtl:leading-[27px]">{sub}</p>
          {mine && <p className="text-[13.5px] leading-[21px] text-subtle">{t.own}</p>}
        </div>
        {!found && <a href={`/home?lang=${lang}`} className={primaryBtn}>{t.home}</a>}
        {found && !mine && <form action="/signout" method="post" className="w-full"><button type="submit" className={primaryBtn}>{t.out}</button></form>}
        {mine && <form action={acceptInviteAction}><input type="hidden" name="lang" value={lang} /><input type="hidden" name="invite" value={id} /><SubmitButton pending={t.joining} testId="join-team">{t.accept}</SubmitButton></form>}
      </div>
    </AuthShell>
  );
}

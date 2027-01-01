import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { SubmitButton } from "@/components/app/SubmitButton";
import { Badge, Card, PageHeader } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { Icon } from "@/components/site/ui";
import { formatDate } from "@/lib/billing/expiry";
import * as repo from "@/lib/db/repo";
import { TEAM_SEATS, getTeam, teamsOf } from "@/lib/db/team";
import { canManageTeam, pageAccount, personId } from "@/lib/session";
import { cancelInviteAction, inviteAction, removeMemberAction, setMemberRoleAction, switchWorkspaceAction } from "@/lib/team-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Team · Intro" };

const C = {
  en: {
    title: "Team", sub: "Work on the same leads, lists and credits. Everyone signs in with their own email and sends from their own Gmail.",
    people: "People", seats: (n: number) => `${n} of ${TEAM_SEATS}`, you: "You",
    role: { owner: "Owner", manager: "Manager", member: "Member" },
    makeManager: "Make manager", makeMember: "Make member", remove: "Remove", leave: "Leave team",
    invite: "Invite someone", email: "Their work email", asRole: "Role", send: "Send invite", sending: "Sending…", full: `This team has all ${TEAM_SEATS} people. Remove someone to invite another.`,
    roleHelp: "Members use the leads, lists and credits. Managers can also top up, see payments, and invite people.",
    waiting: "Waiting to join", until: (d: string) => `Invite valid until ${d}`, cancel: "Cancel", again: "Send again",
    spaces: "Where you're working", spacesSub: "Your own account stays yours: its leads and credits don't move into a team.", own: "My own account", here: "Open now", open: "Switch",
    note: {
      invited: "Invite sent.", not_sent: "The invite is saved, but the email didn't go out. Press Send again below.", cancelled: "Invite cancelled.", role: "Role changed.", removed: "Removed. What they saved stays with the team.", left: "You left the team.",
      joined: "You're in. You now see the team's leads, lists and credits.", bad_email: "That doesn't look like an email address.", already: "That person is already in this team.", full: `The team is full: up to ${TEAM_SEATS} people.`, too_many: "That's a lot of invites for one day. Try again tomorrow.",
    } as Record<string, string>,
  },
  ar: {
    title: "الفريق", sub: "اعملوا على العملاء والقوائم والرصيد نفسها. يدخل كل شخص ببريده، ويرسل من حسابه في Gmail.",
    people: "الأعضاء", seats: (n: number) => `${n} من ${TEAM_SEATS}`, you: "أنت",
    role: { owner: "المالك", manager: "مدير", member: "عضو" },
    makeManager: "اجعله مديرًا", makeMember: "اجعله عضوًا", remove: "إزالة", leave: "غادر الفريق",
    invite: "ادعُ شخصًا", email: "بريد العمل", asRole: "الدور", send: "أرسل الدعوة", sending: "نرسل…", full: `اكتمل الفريق بـ ${TEAM_SEATS} أشخاص. أزل أحدهم لدعوة غيره.`,
    roleHelp: "يستخدم الأعضاء العملاء والقوائم والرصيد. ويمكن للمدير أيضًا الشحن والاطلاع على المدفوعات ودعوة الآخرين.",
    waiting: "بانتظار الانضمام", until: (d: string) => `الدعوة صالحة حتى ${d}`, cancel: "إلغاء", again: "أرسلها مجددًا",
    spaces: "أين تعمل الآن", spacesSub: "حسابك الخاص يبقى لك: لا ينتقل عملاؤه ولا رصيده إلى أي فريق.", own: "حسابي الخاص", here: "مفتوح الآن", open: "انتقل",
    note: {
      invited: "أرسلنا الدعوة.", not_sent: "حفظنا الدعوة لكن البريد لم يُرسل. اضغط «أرسلها مجددًا» بالأسفل.", cancelled: "أُلغيت الدعوة.", role: "تغيّر الدور.", removed: "تمت الإزالة، وما حفظه يبقى مع الفريق.", left: "غادرت الفريق.",
      joined: "انضممت إلى الفريق، وترى الآن عملاءه وقوائمه ورصيده.", bad_email: "هذا لا يبدو عنوان بريد صحيحًا.", already: "هذا الشخص في الفريق أصلًا.", full: `اكتمل الفريق: الحد ${TEAM_SEATS} أشخاص.`, too_many: "أرسلتم دعوات كثيرة اليوم. حاول غدًا.",
    } as Record<string, string>,
  },
};
const PROBLEM = new Set(["not_sent", "bad_email", "already", "full", "too_many"]);
const small = "h-9 cursor-pointer rounded-full bg-white px-3.5 text-[13px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface";
const field = "h-11 w-full rounded-[12px] bg-surface-2 px-3.5 text-[15px] text-ink outline-none focus:outline-2 focus:outline-brand";

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ lang?: string; note?: string }> }) {
  const { lang: l, note } = await searchParams;
  const account = await pageAccount("/team");
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  const me = personId(account);
  const isOwner = !account.team;
  const manages = canManageTeam(account);
  const [credits, { owner, members, invites }, teams] = await Promise.all([repo.creditBalance(account.id), getTeam(account.id), teamsOf(me)]);
  const people = [{ person: owner, role: "owner" as const }, ...members];
  const used = people.length + invites.length;
  const message = note ? t.note[note] : undefined;
  const langField = <input type="hidden" name="lang" value={lang} />;

  return (
    <AppShell account={account} lang={lang} on="team" credits={credits}>
      <div className="mx-auto flex max-w-[760px] flex-col gap-6">
        <PageHeader title={account.team ? <span dir="auto">{account.team.name}</span> : t.title} sub={t.sub} />
        {message && <p role="status" data-testid="team-note" className={`rounded-[12px] px-4 py-3 text-[14px] ${PROBLEM.has(note!) ? "bg-accent-soft text-accent-ink" : "bg-success-soft text-success-ink"}`}>{message}</p>}

        {teams.length > 0 && (
          <Card as="section" className="flex flex-col gap-3 p-5 sm:p-6">
            <div><h2 className="text-[16px] font-semibold text-ink">{t.spaces}</h2><p className="text-[13px] text-subtle">{t.spacesSub}</p></div>
            <ul className="flex flex-col divide-y divide-line-2">
              {[{ id: me, name: t.own }, ...teams].map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate text-[14.5px] text-ink" dir="auto">{w.name}</span>
                  {w.id === account.id ? <Badge tone="brand">{t.here}</Badge> : (
                    <form action={switchWorkspaceAction}>{langField}<input type="hidden" name="team" value={w.id} /><button type="submit" className={small} data-testid="switch-workspace">{t.open}</button></form>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card as="section" className="flex flex-col gap-2 p-5 sm:p-6">
          <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold text-ink">{t.people}</h2><span className="text-[13px] text-subtle">{t.seats(used)}</span></div>
          <ul className="flex flex-col divide-y divide-line-2" data-testid="team-people">
            {people.map(({ person, role }) => {
              const self = person.id === me;
              const canRemove = role !== "owner" && !self && (isOwner || (manages && role === "member"));
              return (
                <li key={person.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar text-[13px] font-semibold text-ink">{person.initial}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[14.5px] font-medium text-ink"><bdi>{person.displayName}</bdi>{self && <span className="font-normal text-subtle"> · {t.you}</span>}</span>
                    <span className="truncate font-latin text-[12.5px] text-subtle rtl:text-right" dir="ltr">{person.email}</span>
                  </span>
                  <Badge tone={role === "member" ? "neutral" : "brand"}>{t.role[role]}</Badge>
                  {isOwner && role !== "owner" && (
                    <form action={setMemberRoleAction}>{langField}<input type="hidden" name="member" value={person.id} /><input type="hidden" name="role" value={role === "manager" ? "member" : "manager"} />
                      <button type="submit" className={small}>{role === "manager" ? t.makeMember : t.makeManager}</button></form>
                  )}
                  {(canRemove || (self && role !== "owner")) && (
                    <form action={removeMemberAction}>{langField}<input type="hidden" name="member" value={person.id} /><button type="submit" className={small} data-testid={self ? "leave-team" : "remove-member"}>{self ? t.leave : t.remove}</button></form>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        {manages && invites.length > 0 && (
          <Card as="section" className="flex flex-col gap-2 p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold text-ink">{t.waiting}</h2>
            <ul className="flex flex-col divide-y divide-line-2">
              {invites.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex min-w-0 flex-1 flex-col"><span className="truncate font-latin text-[14.5px] text-ink rtl:text-right" dir="ltr">{i.email}</span><span className="text-[12.5px] text-subtle">{t.role[i.role]} · {t.until(formatDate(i.expiresAt, lang))}</span></span>
                  {(isOwner || i.role === "member") && <form action={inviteAction}>{langField}<input type="hidden" name="email" value={i.email} /><input type="hidden" name="role" value={i.role} /><button type="submit" className={small}>{t.again}</button></form>}
                  <form action={cancelInviteAction}>{langField}<input type="hidden" name="invite" value={i.id} /><button type="submit" className={small}>{t.cancel}</button></form>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {manages && (
          <Card as="section" className="flex flex-col gap-4 p-5 sm:p-6">
            <div><h2 className="text-[16px] font-semibold text-ink">{t.invite}</h2><p className="text-[13px] leading-[20px] text-subtle">{t.roleHelp}</p></div>
            {used >= TEAM_SEATS ? <p className="text-[14px] text-muted">{t.full}</p> : (
              <form action={inviteAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                {langField}
                <label className="flex flex-1 flex-col gap-1.5 text-[13px] font-medium text-subtle">{t.email}<input name="email" type="email" required dir="ltr" autoComplete="off" placeholder="name@company.sa" data-testid="invite-email" className={`${field} font-latin rtl:text-right`} /></label>
                {isOwner && <label className="flex flex-col gap-1.5 text-[13px] font-medium text-subtle">{t.asRole}<select name="role" data-testid="invite-role" className={`${field} sm:w-[130px]`}><option value="member">{t.role.member}</option><option value="manager">{t.role.manager}</option></select></label>}
                <SubmitButton pending={t.sending} icon="send" testId="invite-send">{t.send}</SubmitButton>
              </form>
            )}
          </Card>
        )}
        {!manages && <p className="flex items-center gap-2 text-[13px] text-subtle"><Icon name="lock" size={13} />{t.roleHelp}</p>}
      </div>
    </AppShell>
  );
}

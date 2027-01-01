"use server";

import { redirect } from "next/navigation";
import * as team from "./db/team";
import { sendTeamInvite } from "./mailer";
import { NotPermitted, canManageTeam, currentAccount, personId } from "./session";
import type { Account } from "./types";

/**
 * Team management. Each action is a POST anyone can make, so the rules live
 * here and not on the page: the owner does everything; a manager invites and
 * removes members; a member can only leave.
 */
const isOwner = (account: Account) => !account.team;
const langOf = (f: FormData) => (f.get("lang") === "en" ? "en" : "ar");
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

async function manager(action: string): Promise<Account> {
  const account = await currentAccount();
  if (!canManageTeam(account)) throw new NotPermitted(action);
  return account;
}

export async function inviteAction(formData: FormData): Promise<void> {
  const account = await manager("invite people to this team");
  const lang = langOf(formData);
  // Managers add members; only the owner adds another manager.
  const role = isOwner(account) && formData.get("role") === "manager" ? "manager" : "member";
  const result = await team.inviteToTeam({ teamId: account.id, email: str(formData, "email"), role, actor: account.displayName });
  if (!result.ok) redirect(`/team?lang=${lang}&note=${result.reason}`);
  const sent = await sendTeamInvite({
    to: result.invite.email, from: account.displayName, team: account.team?.name ?? account.company ?? account.displayName, inviteId: result.invite.id, locale: lang,
  }).then(() => true, () => false);
  redirect(`/team?lang=${lang}&note=${sent ? "invited" : "not_sent"}`);
}

export async function cancelInviteAction(formData: FormData): Promise<void> {
  const account = await manager("cancel an invite");
  await team.cancelInvite(account.id, str(formData, "invite"), account.displayName);
  redirect(`/team?lang=${langOf(formData)}&note=cancelled`);
}

export async function setMemberRoleAction(formData: FormData): Promise<void> {
  const account = await currentAccount();
  if (!isOwner(account)) throw new NotPermitted("change a member's role");
  await team.setMemberRole(account.id, str(formData, "member"), formData.get("role") === "manager" ? "manager" : "member", account.displayName);
  redirect(`/team?lang=${langOf(formData)}&note=role`);
}

/** Removes a member, or leaves the team when it is yourself. */
export async function removeMemberAction(formData: FormData): Promise<void> {
  const account = await currentAccount();
  const memberId = str(formData, "member");
  const leaving = memberId === personId(account);
  if (!leaving && !isOwner(account)) {
    const target = (await team.getTeam(account.id)).members.find((m) => m.person.id === memberId);
    if (!canManageTeam(account) || target?.role === "manager") throw new NotPermitted("remove this person");
  }
  await team.removeMember(account.id, memberId, account.displayName);
  redirect(`/team?lang=${langOf(formData)}&note=${leaving ? "left" : "removed"}`);
}

export async function acceptInviteAction(formData: FormData): Promise<void> {
  const account = await currentAccount();
  const lang = langOf(formData);
  const invite = str(formData, "invite");
  const ok = await team.acceptInvite(invite, { id: personId(account), email: account.email });
  redirect(ok ? `/team?lang=${lang}&note=joined` : `/team/join?lang=${lang}&invite=${encodeURIComponent(invite)}`);
}

export async function switchWorkspaceAction(formData: FormData): Promise<void> {
  const account = await currentAccount();
  const to = str(formData, "team");
  await team.switchWorkspace(personId(account), to && to !== personId(account) ? to : null);
  redirect(`/home?lang=${langOf(formData)}`);
}

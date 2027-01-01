import { and, eq, gt, sql } from "drizzle-orm";
import type { Database } from "./index";
import { db as defaultDb } from "./index";
import { accounts, auditEvents, teamInvites, teamMembers } from "./schema";

/**
 * Teams: who may work in an account besides its owner (schema.ts teamMembers).
 * Callers in lib/team-actions.ts decide who may do what; the limits and the
 * "only the invited email" rule are held here.
 */

export type TeamRole = "manager" | "member";
type AccountRow = typeof accounts.$inferSelect;
export type Invite = typeof teamInvites.$inferSelect;

/** People in a team, its owner and the invites still waiting included. */
export const TEAM_SEATS = 10;
export const INVITE_DAYS = 14;
/** Invite emails a team can trigger in a day, so the form can't be used to send bulk mail. */
const INVITES_PER_DAY = 20;

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
const nowIso = () => new Date().toISOString();
const clean = (email: string) => email.trim().toLowerCase();

/** The team someone is working in, if they still belong to it. */
export async function activeTeam(personId: string, teamId: string, database: Database = defaultDb): Promise<{ team: AccountRow; role: TeamRole } | null> {
  const [row] = await database.select({ team: accounts, role: teamMembers.role }).from(teamMembers)
    .innerJoin(accounts, eq(teamMembers.teamId, accounts.id))
    .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.memberId, personId))).limit(1);
  return row ?? null;
}

export async function getTeam(teamId: string, database: Database = defaultDb) {
  const [[owner], members, invites] = await Promise.all([
    database.select().from(accounts).where(eq(accounts.id, teamId)).limit(1),
    database.select({ person: accounts, role: teamMembers.role }).from(teamMembers)
      .innerJoin(accounts, eq(teamMembers.memberId, accounts.id)).where(eq(teamMembers.teamId, teamId)).orderBy(teamMembers.createdAt),
    database.select().from(teamInvites).where(and(eq(teamInvites.teamId, teamId), gt(teamInvites.expiresAt, nowIso()))).orderBy(teamInvites.createdAt),
  ]);
  return { owner, members, invites };
}

/** Teams this person was invited into and joined. Their own account is always there too. */
export async function teamsOf(personId: string, database: Database = defaultDb): Promise<{ id: string; name: string }[]> {
  const rows = await database.select({ id: accounts.id, company: accounts.company, name: accounts.displayName }).from(teamMembers)
    .innerJoin(accounts, eq(teamMembers.teamId, accounts.id)).where(eq(teamMembers.memberId, personId)).orderBy(teamMembers.createdAt);
  return rows.map((r) => ({ id: r.id, name: r.company || r.name }));
}

/** The people who should hear about an account's work: its owner, and members currently working in it. */
export async function workingIn(teamId: string, database: Database = defaultDb): Promise<AccountRow[]> {
  const { owner, members } = await getTeam(teamId, database);
  return [...(owner ? [owner] : []), ...members.filter((m) => m.person.activeTeamId === teamId).map((m) => m.person)];
}

export type InviteResult = { ok: true; invite: Invite } | { ok: false; reason: "bad_email" | "already" | "full" | "too_many" };

/** Invites an address, or renews the invite it already has. */
export async function inviteToTeam(input: { teamId: string; email: string; role: TeamRole; actor: string }, database: Database = defaultDb): Promise<InviteResult> {
  const email = clean(input.email);
  if (email.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return { ok: false, reason: "bad_email" };
  const { owner, members, invites } = await getTeam(input.teamId, database);
  if (!owner || clean(owner.email) === email || members.some((m) => clean(m.person.email) === email)) return { ok: false, reason: "already" };
  if (!invites.some((i) => i.email === email) && 1 + members.length + invites.length >= TEAM_SEATS) return { ok: false, reason: "full" };
  const [sent] = await database.select({ n: sql<number>`count(*)` }).from(auditEvents)
    .where(and(eq(auditEvents.entity, input.teamId), eq(auditEvents.action, "team.invited"), gt(auditEvents.at, inDays(-1))));
  if (Number(sent?.n ?? 0) >= INVITES_PER_DAY) return { ok: false, reason: "too_many" };
  const [[invite]] = await database.batch([
    database.insert(teamInvites).values({ teamId: input.teamId, email, role: input.role, expiresAt: inDays(INVITE_DAYS) })
      .onConflictDoUpdate({ target: [teamInvites.teamId, teamInvites.email], set: { role: input.role, expiresAt: inDays(INVITE_DAYS) } }).returning(),
    database.insert(auditEvents).values({ actor: input.actor, entity: input.teamId, action: "team.invited", detail: `${email} (${input.role})` }),
  ]);
  return { ok: true, invite };
}

export async function getInvite(id: string, database: Database = defaultDb): Promise<{ invite: Invite; team: AccountRow } | null> {
  const [row] = await database.select({ invite: teamInvites, team: accounts }).from(teamInvites)
    .innerJoin(accounts, eq(teamInvites.teamId, accounts.id))
    .where(and(eq(teamInvites.id, id), gt(teamInvites.expiresAt, nowIso()))).limit(1);
  return row ?? null;
}

/** Joins the team and starts working in it. Only for the address that was invited, proven by sign-in. */
export async function acceptInvite(inviteId: string, person: { id: string; email: string }, database: Database = defaultDb): Promise<boolean> {
  const found = await getInvite(inviteId, database);
  if (!found || found.invite.email !== clean(person.email) || found.team.id === person.id) return false;
  await database.batch([
    database.insert(teamMembers).values({ teamId: found.team.id, memberId: person.id, role: found.invite.role }).onConflictDoNothing(),
    database.update(accounts).set({ activeTeamId: found.team.id }).where(eq(accounts.id, person.id)),
    database.delete(teamInvites).where(eq(teamInvites.id, inviteId)),
    database.insert(auditEvents).values({ actor: person.email, entity: found.team.id, action: "team.joined", detail: found.invite.role }),
  ]);
  return true;
}

export async function cancelInvite(teamId: string, inviteId: string, actor: string, database: Database = defaultDb): Promise<void> {
  await database.batch([
    database.delete(teamInvites).where(and(eq(teamInvites.id, inviteId), eq(teamInvites.teamId, teamId))),
    database.insert(auditEvents).values({ actor, entity: teamId, action: "team.invite_cancelled", detail: inviteId }),
  ]);
}

export async function setMemberRole(teamId: string, memberId: string, role: TeamRole, actor: string, database: Database = defaultDb): Promise<void> {
  await database.batch([
    database.update(teamMembers).set({ role }).where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.memberId, memberId))),
    database.insert(auditEvents).values({ actor, entity: teamId, action: `team.role.${role}`, detail: memberId }),
  ]);
}

/** Takes someone out (or lets them leave). What they saved stays with the team. */
export async function removeMember(teamId: string, memberId: string, actor: string, database: Database = defaultDb): Promise<void> {
  await database.batch([
    database.delete(teamMembers).where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.memberId, memberId))),
    database.update(accounts).set({ activeTeamId: null }).where(and(eq(accounts.id, memberId), eq(accounts.activeTeamId, teamId))),
    database.insert(auditEvents).values({ actor, entity: teamId, action: "team.removed", detail: memberId }),
  ]);
}

/** Moves someone between their own account (null) and a team they belong to. */
export async function switchWorkspace(personId: string, teamId: string | null, database: Database = defaultDb): Promise<boolean> {
  if (teamId && !(await activeTeam(personId, teamId, database))) return false;
  await database.update(accounts).set({ activeTeamId: teamId }).where(eq(accounts.id, personId));
  return true;
}

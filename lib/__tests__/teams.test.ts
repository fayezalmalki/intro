import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import * as team from "../db/team";
import { accounts, authUsers, outbound, teamInvites } from "../db/schema";
import type { Database } from "../db";
import { accountForUser, canManageTeam, canReadRequest, personId } from "../session";

describe("teams", () => {
  let db: Database;
  let n = 0;
  const person = async (email: string, over: Partial<typeof accounts.$inferInsert> = {}) => {
    const [u] = await db.insert(authUsers).values({ email, name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: email.split("@")[0], initial: "N", email, locale: "en", ...over }).returning();
    return { id: a.id, email, me: () => accountForUser(u.id, email, db) };
  };
  const join = async (owner: { id: string }, p: { id: string; email: string }, role: team.TeamRole = "member") => {
    const r = await team.inviteToTeam({ teamId: owner.id, email: p.email, role, actor: "o" }, db);
    if (!r.ok) throw new Error(r.reason);
    expect(await team.acceptInvite(r.invite.id, p, db)).toBe(true);
  };
  let owner: Awaited<ReturnType<typeof person>>;
  let sara: Awaited<ReturnType<typeof person>>;

  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    n = 0;
    owner = await person("noura@lumen.sa", { role: "admin", company: "Lumen", state: "verified" });
    sara = await person("sara@lumen.sa", { company: "Own Co" });
  });

  it("gives a member the team's data and credits but keeps who they are", async () => {
    await repo.grantWelcomeCredits(owner.id, db);
    await join(owner, sara);
    const a = await sara.me();
    expect(a).toMatchObject({ id: owner.id, personId: sara.id, email: "sara@lumen.sa", displayName: "sara", company: "Lumen", state: "verified", team: { name: "Lumen", role: "member" } });
    expect(await repo.creditBalance(a.id, db)).toBe(20);
    expect(personId(a)).toBe(sara.id);
    expect(canManageTeam(a)).toBe(false);
    expect(canManageTeam(await owner.me())).toBe(true);
  });

  it("never lends a member the owner's platform role", async () => {
    await join(owner, sara, "manager");
    const a = await sara.me();
    expect(a.role).toBe("requester");
    expect(canReadRequest(a, "someone-else")).toBe(false);
  });

  it("lets only the invited email accept, once, and not after it expires", async () => {
    const eve = await person("eve@x.sa");
    const r = await team.inviteToTeam({ teamId: owner.id, email: " Sara@Lumen.sa ", role: "member", actor: "o" }, db);
    if (!r.ok) throw new Error(r.reason);
    expect(await team.acceptInvite(r.invite.id, eve, db)).toBe(false);
    await db.update(teamInvites).set({ expiresAt: "2020-01-01T00:00:00.000Z" });
    expect(await team.acceptInvite(r.invite.id, sara, db)).toBe(false);
    await join(owner, sara);
    expect(await team.acceptInvite(r.invite.id, sara, db)).toBe(false);
  });

  it("cuts access at once when removed, and returns them to their own account", async () => {
    await join(owner, sara);
    await team.removeMember(owner.id, sara.id, "o", db);
    expect(await sara.me()).toMatchObject({ id: sara.id, company: "Own Co" });
    expect((await sara.me()).team).toBeUndefined();
    expect(await team.switchWorkspace(sara.id, owner.id, db)).toBe(false);
    // Even a stale pointer gives nothing.
    await db.update(accounts).set({ activeTeamId: owner.id }).where(eq(accounts.id, sara.id));
    expect((await sara.me()).id).toBe(sara.id);
  });

  it("switches between the team and their own account", async () => {
    await join(owner, sara);
    await team.switchWorkspace(sara.id, null, db);
    expect((await sara.me()).id).toBe(sara.id);
    expect(await team.switchWorkspace(sara.id, owner.id, db)).toBe(true);
    expect((await sara.me()).id).toBe(owner.id);
  });

  it("holds the seat limit, counting open invites, and refuses repeats and bad addresses", async () => {
    const invite = (email: string) => team.inviteToTeam({ teamId: owner.id, email, role: "member", actor: "o" }, db);
    expect(await invite("nope")).toMatchObject({ reason: "bad_email" });
    expect(await invite("noura@lumen.sa")).toMatchObject({ reason: "already" });
    while (n < team.TEAM_SEATS - 1) expect((await invite(`p${n++}@x.sa`)).ok).toBe(true);
    expect(await invite("late@x.sa")).toMatchObject({ reason: "full" });
    expect((await invite("p0@x.sa")).ok).toBe(true); // sending one again still works
  });

  it("a deleted owner's team falls away; a member deleting themselves leaves the team alone", async () => {
    const omar = await person("omar@lumen.sa");
    await join(owner, sara);
    await join(owner, omar);
    await repo.deleteAccount(sara.id, db);
    expect((await team.getTeam(owner.id, db)).members.map((m) => m.person.id)).toEqual([omar.id]);
    await repo.deleteAccount(owner.id, db);
    expect((await omar.me()).id).toBe(omar.id);
  });

  it("counts each person's Gmail sends against their own mailbox", async () => {
    await join(owner, sara);
    await repo.createManualLeads(owner.id, [{ name: "Reem", company: "Qimma" }], "manual", db);
    const [lead] = await repo.listLeads(owner.id, db);
    const send = (senderId?: string) => repo.recordOutbound({ accountId: owner.id, senderId, leadId: lead.id, toHash: "h", step: 0, subject: "s", body: "b", status: "sent", via: "gmail" }, db);
    await send(sara.id); await send(sara.id); await send(owner.id); await send();
    expect(await db.select().from(outbound)).toHaveLength(4);
    const today = async (id: string) => (await repo.outboundContext(owner.id, lead.id, true, new Date(), db, "gmail", id))!.ctx.sentToday;
    expect(await today(sara.id)).toBe(2);
    expect(await today(owner.id)).toBe(2);
  });

  it("tells the people working in the account, not those who switched away", async () => {
    await join(owner, sara);
    expect((await team.workingIn(owner.id, db)).map((p) => p.id)).toEqual([owner.id, sara.id]);
    await team.switchWorkspace(sara.id, null, db);
    expect((await team.workingIn(owner.id, db)).map((p) => p.id)).toEqual([owner.id]);
  });
});

describe("settling payments", () => {
  let db: Database;
  let accountId: string;
  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "a@b.sa", name: "x" }).returning();
    accountId = (await db.insert(accounts).values({ userId: u.id, displayName: "A", initial: "A", email: "a@b.sa" }).returning())[0].id;
  });
  const order = async (invoice: string) => {
    const id = await repo.createOrder({ accountId, package: "starter", credits: 100, amountHalalas: 9900 }, db);
    await repo.attachInvoice(id, invoice, db);
    return (await repo.getOrder(id, db))!;
  };
  const invoice = (id: string, status: string, amount = 9900) => ({ id, status, amount, currency: "SAR" });

  it("grants and sends one receipt however many confirmations arrive", async () => {
    const o = await order("inv-1");
    let receipts = 0;
    const settle = () => repo.settleOrder(o, invoice("inv-1", "paid"), db, () => { receipts += 1; });
    expect(await Promise.all([settle(), settle()])).toEqual(["paid", "paid"]);
    expect(await settle()).toBe("paid");
    expect(receipts).toBe(1);
    expect(await repo.creditBalance(accountId, db)).toBe(100);
    expect(await repo.paidOrders(accountId, db)).toHaveLength(1);
  });

  it("keeps a declined order open so a retry that succeeds still counts", async () => {
    const o = await order("inv-2");
    const since = new Date(Date.now() - 60_000);
    expect(await repo.settleOrder(o, invoice("inv-2", "failed"), db)).toBe("failed");
    const [open] = await repo.openOrders({ accountId, since, limit: 5 }, db);
    expect(open.id).toBe(o.id);
    expect(await repo.settleOrder(open, invoice("inv-2", "paid"), db)).toBe("paid");
    expect(await repo.openOrders({ since, limit: 5 }, db)).toHaveLength(0);
    // A late "expired" can't undo a paid order.
    await repo.settleOrder(o, invoice("inv-2", "expired"), db);
    expect((await repo.getOrder(o.id, db))!.status).toBe("paid");
  });

  it("refuses an invoice for a different amount", async () => {
    const o = await order("inv-3");
    expect(await repo.settleOrder(o, invoice("inv-3", "paid", 100), db)).toBe("failed");
    expect(await repo.creditBalance(accountId, db)).toBe(0);
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers } from "../db/schema";
import type { Database } from "../db";

describe("admin alert: stuck sign-ups", () => {
  let db: Database;
  beforeEach(async () => { db = await testDb(); await reset(db); });

  it("counts only addresses that never became an account", async () => {
    const [u] = await db.insert(authUsers).values({ email: "owner@intro.sa", name: "x" }).returning();
    await db.insert(accounts).values({ userId: u.id, displayName: "Owner", initial: "O", email: "owner@intro.sa", locale: "ar" });
    await repo.recordSignup({ email: "Owner@intro.sa" }, db);
    await repo.recordSignup({ email: "visitor@company.sa" }, db);
    const s = await repo.alertSummary(new Date(Date.now() - 86_400_000), db);
    expect(s.stuckSignups).toBe(1);
  });
});

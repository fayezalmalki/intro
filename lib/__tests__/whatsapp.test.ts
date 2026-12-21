import { beforeEach, describe, expect, it } from "vitest";
import { isLikelyMobile, waLink, waNumber } from "../whatsapp";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers } from "../db/schema";
import type { Database } from "../db";

describe("whatsapp: numbers", () => {
  it("reads Saudi numbers however they're written", () => {
    for (const n of ["0501234567", "050 123 4567", "+966 50 123 4567", "00966501234567", "966501234567", "501234567", "+966 050 123 4567", "(050) 123-4567"]) {
      expect(waNumber(n)).toBe("966501234567");
    }
    expect(waNumber("011 234 5678")).toBe("966112345678");
  });

  it("keeps other countries' international numbers and refuses junk", () => {
    expect(waNumber("+971 50 123 4567")).toBe("971501234567");
    expect(waNumber("+44 20 7946 0958")).toBe("442079460958");
    expect(waNumber("1234")).toBeNull();
    expect(waNumber("")).toBeNull();
    expect(waNumber(null)).toBeNull();
    expect(waNumber("+1234567890123456")).toBeNull();
  });

  it("tells Saudi mobiles from landlines", () => {
    expect(isLikelyMobile("966501234567")).toBe(true);
    expect(isLikelyMobile("966112345678")).toBe(false);
  });

  it("builds a wa.me link with the message typed, Arabic intact", () => {
    const url = new URL(waLink("966501234567", "هلا ريم،\nسؤال سريع & قصير"));
    expect(url.origin + url.pathname).toBe("https://wa.me/966501234567");
    expect(url.searchParams.get("text")).toBe("هلا ريم،\nسؤال سريع & قصير");
  });
});

describe("whatsapp: logging a send", () => {
  let db: Database;
  let accountId: string;

  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "noura@lumen.sa", name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "Noura", initial: "N", email: "noura@lumen.sa", locale: "en" }).returning();
    accountId = a.id;
  });

  it("moves the lead to contacted, schedules the follow-up and logs it as a WhatsApp message", async () => {
    const [id] = await repo.createManualLeads(accountId, [{ name: "Brew Lab", company: "Brew Lab", phone: "0501234567" }], "import", db);
    const lead = await repo.updateLeadStage(accountId, id, "sent", db, "whatsapp");
    expect(lead?.stage).toBe("contacted");
    expect(lead?.followUpAt).toBeTruthy();
    const log = await repo.listActivity(accountId, id, db);
    expect(log.find((a) => a.kind === "message")?.body).toBe("WhatsApp · first message");
  });
});

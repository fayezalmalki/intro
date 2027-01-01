import { sql } from "drizzle-orm";
import {
  sqliteTable, text, integer, primaryKey, uniqueIndex, index,
} from "drizzle-orm/sqlite-core";
import type {
  AccountState, Channel, Evidence, Fit, GateFailure, GoalType, ItemStatus,
  LedgerReason, OutreachStatus, PipelineSource, PipelineStatus, RequestStatus,
  Role, SendPool,
} from "../types";

/**
 * D1 (SQLite). Conventions:
 * - ids are text, generated in JS with crypto.randomUUID().
 * - domain timestamps are ISO-8601 text (`2026-11-25T17:00:00.000Z`), so string
 *   comparison is chronological and a UTC date prefix is `slice(0, 10)`.
 * - Better Auth tables store dates as integer milliseconds, which its Drizzle
 *   adapter expects.
 * - JSON columns are text with mode "json".
 */

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const now = () => new Date().toISOString();
const isoNow = (name: string) => text(name).notNull().$defaultFn(now);
const ms = (name: string) => integer(name, { mode: "timestamp_ms" });
const bool = (name: string) => integer(name, { mode: "boolean" });

// ── Better Auth ───────────────────────────────────────────────

export const authUsers = sqliteTable("auth_users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: bool("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: ms("created_at").notNull().$defaultFn(() => new Date()),
  updatedAt: ms("updated_at").notNull().$defaultFn(() => new Date()),
});

export const authSessions = sqliteTable("auth_sessions", {
  id: id(),
  userId: text("user_id").notNull().references(() => authUsers.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: ms("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: ms("created_at").notNull().$defaultFn(() => new Date()),
  updatedAt: ms("updated_at").notNull().$defaultFn(() => new Date()),
}, (t) => [index("auth_sessions_user_idx").on(t.userId)]);

export const authAccounts = sqliteTable("auth_accounts", {
  id: id(),
  userId: text("user_id").notNull().references(() => authUsers.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: ms("access_token_expires_at"),
  refreshTokenExpiresAt: ms("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: ms("created_at").notNull().$defaultFn(() => new Date()),
  updatedAt: ms("updated_at").notNull().$defaultFn(() => new Date()),
}, (t) => [index("auth_accounts_user_idx").on(t.userId)]);

export const authVerifications = sqliteTable("auth_verifications", {
  id: id(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: ms("expires_at").notNull(),
  createdAt: ms("created_at").notNull().$defaultFn(() => new Date()),
  updatedAt: ms("updated_at").notNull().$defaultFn(() => new Date()),
}, (t) => [index("auth_verifications_identifier_idx").on(t.identifier)]);

/** Better Auth's database-backed rate limiter (Worker isolates share no memory). */
export const authRateLimits = sqliteTable("auth_rate_limits", {
  id: id(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: integer("last_request").notNull(),
});

// ── Accounts ──────────────────────────────────────────────────

export const accounts = sqliteTable("accounts", {
  id: id(),
  userId: text("user_id").notNull().references(() => authUsers.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  initial: text("initial").notNull(),
  email: text("email").notNull(),
  role: text("role").$type<Role>().notNull().default("requester"),
  state: text("state").$type<AccountState>().notNull().default("observer"),
  verifiedAt: text("verified_at"),
  dailyCap: integer("daily_cap").notNull().default(10),
  frozenAt: text("frozen_at"),
  frozenReason: text("frozen_reason"),
  assignedAm: text("assigned_am"),
  // Onboarding (/welcome): who they are and what they came for. Null
  // onboardedAt sends every app page to /welcome first.
  company: text("company"),
  companyWebsite: text("company_website"),
  jobTitle: text("job_title"),
  useCase: text("use_case"),
  linkedinUrl: text("linkedin_url"),
  locale: text("locale").$type<"ar" | "en">().notNull().default("ar"),
  onboardedAt: text("onboarded_at"),
  // Activation (/activate): an observer asking to send. An admin approves it
  // in /am/team (verifyAccount), which clears nothing here — verifiedAt wins.
  activationRequestedAt: text("activation_requested_at"),
  activationNote: text("activation_note"),
  // Email preferences (/settings): "your list is ready", and the daily
  // follow-up / next-step reminder.
  notifyResults: bool("notify_results").notNull().default(true),
  notifyReminders: bool("notify_reminders").notNull().default(true),
  // The team workspace this person is working in; null is their own. Only a
  // hint: lib/session.ts checks the membership on every request.
  activeTeamId: text("active_team_id"),
  createdAt: isoNow("created_at"),
}, (t) => [uniqueIndex("accounts_user_id_idx").on(t.userId)]);

// ── Teams ─────────────────────────────────────────────────────

/**
 * A team is one person's account opened to others: its leads, lists and
 * credits are the team's. Each member keeps their own account (sign-in,
 * profile, mailbox) and switches between the two (accounts.activeTeamId).
 * The account's own person is the owner and has no row here.
 */
export const teamMembers = sqliteTable("team_members", {
  teamId: text("team_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  memberId: text("member_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  role: text("role").$type<"manager" | "member">().notNull().default("member"),
  createdAt: isoNow("created_at"),
}, (t) => [
  primaryKey({ columns: [t.teamId, t.memberId] }),
  index("team_members_member_idx").on(t.memberId),
]);

/** Invites still waiting. Accepting or cancelling deletes the row; only the invited email can accept. */
export const teamInvites = sqliteTable("team_invites", {
  id: id(),
  teamId: text("team_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: text("role").$type<"manager" | "member">().notNull().default("member"),
  expiresAt: text("expires_at").notNull(),
  createdAt: isoNow("created_at"),
}, (t) => [uniqueIndex("team_invites_team_email_idx").on(t.teamId, t.email)]);

// ── People graph ──────────────────────────────────────────────

export const people = sqliteTable("people", {
  id: id(),
  latin: text("latin").notNull(),
  firstAr: text("first_ar").notNull(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  companyDomain: text("company_domain"),
  geo: text("geo").notNull(),
  industries: text("industries", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  seniority: text("seniority").notNull(),
  linkedinUrl: text("linkedin_url"),
  // Bought only once a requester approves the person (PDPL: minimum data).
  email: text("email"),
  emailVerified: bool("email_verified").notNull().default(false),
  openToIntros: bool("open_to_intros").notNull().default(false),
  source: text("source").$type<"seed" | "ai" | "am" | "import" | "provider">().notNull(),
  // Which data provider answered (treg `_treg.served_by`), for provenance.
  servedBy: text("served_by"),
  // The provider's own id (an Apollo person id), so a free preview can be unlocked later.
  externalId: text("external_id"),
  updatedAt: isoNow("updated_at"),
}, (t) => [
  uniqueIndex("people_linkedin_idx").on(t.linkedinUrl),
  uniqueIndex("people_external_idx").on(t.externalId),
  index("people_email_idx").on(t.email),
  index("people_company_domain_idx").on(t.companyDomain),
]);

export const peopleLists = sqliteTable("people_lists", {
  id: id(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
});

export const listMembers = sqliteTable("list_members", {
  listId: text("list_id").notNull().references(() => peopleLists.id, { onDelete: "cascade" }),
  personId: text("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.listId, t.personId] })]);

// ── Requests and pipelines ────────────────────────────────────

export const requests = sqliteTable("requests", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  requesterName: text("requester_name").notNull(),
  requesterInitial: text("requester_initial").notNull(),
  // The person who asked, when a team shares the account: the "list is ready" email goes to them.
  createdById: text("created_by_id"),
  rawText: text("raw_text").notNull(),
  status: text("status").$type<RequestStatus>().notNull(),
  goalType: text("goal_type").$type<GoalType>(),
  // The predefined use case the request started from, if any (src/content/use-cases.ts).
  useCase: text("use_case"),
  sectors: text("sectors", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  brief: text("brief", { mode: "json" }),
  confirmedAt: text("confirmed_at"),
  // Nullable: a request is unassigned until an account manager claims it.
  assignedAm: text("assigned_am"),
  // Running sourcing spend in micro-USD (sum of treg X-Treg-Cost-Micro).
  sourcingCostMicro: integer("sourcing_cost_micro").notNull().default(0),
  workflowId: text("workflow_id"),
  createdAt: isoNow("created_at"),
  dueAt: text("due_at").notNull(),
}, (t) => [index("requests_account_idx").on(t.accountId)]);

export const pipelines = sqliteTable("pipelines", {
  id: id(),
  requestId: text("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  source: text("source").$type<PipelineSource>().notNull(),
  status: text("status").$type<PipelineStatus>().notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: isoNow("created_at"),
  publishedAt: text("published_at"),
  note: text("note"),
}, (t) => [
  uniqueIndex("pipelines_request_version_idx").on(t.requestId, t.version),
  index("pipelines_request_status_idx").on(t.requestId, t.status),
  // At most one published pipeline per request (docs/02-data-model.md).
  uniqueIndex("pipelines_one_published_idx").on(t.requestId).where(sql`status = 'published'`),
]);

export const pipelineItems = sqliteTable("pipeline_items", {
  id: id(),
  pipelineId: text("pipeline_id").notNull().references(() => pipelines.id, { onDelete: "cascade" }),
  personId: text("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
  rank: integer("rank").notNull(),
  fit: text("fit").$type<Fit>().notNull(),
  thin: bool("thin").notNull().default(false),
  why: text("why").notNull(),
  whyNow: text("why_now").notNull(),
  roleRelevance: text("role_relevance").notNull(),
  companyRelevance: text("company_relevance").notNull(),
  timing: text("timing").notNull(),
  leadWith: text("lead_with").notNull(),
  avoid: text("avoid").notNull(),
  opener: text("opener").notNull(),
  channel: text("channel").$type<Channel>().notNull(),
  status: text("status").$type<ItemStatus>().notNull(),
  amNote: text("am_note"),
  evidence: text("evidence", { mode: "json" }).$type<Evidence[]>().notNull().default(sql`'[]'`),
  generatedBy: text("generated_by").$type<"ai" | "am">().notNull(),
}, (t) => [index("pipeline_items_pipeline_idx").on(t.pipelineId)]);

// ── Outreach ──────────────────────────────────────────────────

/**
 * Keyed by (request, person) rather than by pipeline item, so a sent message
 * or an open intro survives a pipeline being replaced.
 */
export const outreach = sqliteTable("outreach", {
  requestId: text("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
  personId: text("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
  channel: text("channel").$type<Channel>().notNull(),
  status: text("status").$type<OutreachStatus>().notNull(),
  updatedAt: isoNow("updated_at"),
}, (t) => [primaryKey({ columns: [t.requestId, t.personId] })]);

export const sendAttempts = sqliteTable("send_attempts", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  requestId: text("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
  personId: text("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
  pool: text("pool").$type<SendPool>().notNull(),
  channel: text("channel").$type<Channel>().notNull(),
  body: text("body").notNull(),
  variantHash: text("variant_hash").notNull(),
  result: text("result").$type<"allowed" | "refused">().notNull(),
  gateFailures: text("gate_failures", { mode: "json" }).$type<GateFailure[]>().notNull().default(sql`'[]'`),
  providerMessageId: text("provider_message_id"),
  at: isoNow("at"),
}, (t) => [
  index("send_attempts_account_at_idx").on(t.accountId, t.at),
  index("send_attempts_person_idx").on(t.personId),
]);

/**
 * A target who opts out is out everywhere. Hashed so the suppression list is
 * not itself a usable mailing list.
 */
export const suppressions = sqliteTable("suppressions", {
  emailHash: text("email_hash").primaryKey(),
  reason: text("reason").$type<"unsubscribed" | "complained" | "bounced" | "manual">().notNull(),
  source: text("source").notNull(),
  createdAt: isoNow("created_at"),
});

// ── Money ─────────────────────────────────────────────────────

/**
 * Append-only. Balance is a projection, never a column.
 *
 * The unique index on (account_id, reason, ref) is what makes credit grants
 * idempotent: a retried payment webhook carrying the same invoice id as `ref`
 * writes nothing the second time. SQLite, like Postgres, treats NULLs as
 * distinct, so entries without a ref never collide.
 */
export const ledger = sqliteTable("ledger", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  delta: integer("delta").notNull(),
  reason: text("reason").$type<LedgerReason>().notNull(),
  ref: text("ref"),
  at: isoNow("at"),
}, (t) => [
  uniqueIndex("ledger_idempotency_idx").on(t.accountId, t.reason, t.ref),
  index("ledger_account_idx").on(t.accountId),
]);

// ── Search and leads ──────────────────────────────────────────

/**
 * Every search an account runs (/search). The daily budget is enforced from
 * it, and cost_micro is what treg charged us, for the unit economics.
 */
export const searchLog = sqliteTable("search_log", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"companies" | "people" | "person" | "news" | "email" | "company">().notNull(),
  query: text("query", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
  results: integer("results").notNull().default(0),
  costMicro: integer("cost_micro").notNull().default(0),
  servedBy: text("served_by"),
  // What the same question is keyed on (see search_cache), and how the
  // account was billed for it: charged, refunded (nothing found), or free
  // (a repeat of its own recent search).
  cacheKey: text("cache_key"),
  billing: text("billing").$type<"charged" | "refunded" | "free" | "internal">(),
  cached: bool("cached").notNull().default(false),
  createdAt: isoNow("created_at"),
}, (t) => [
  index("search_log_account_day_idx").on(t.accountId, t.createdAt),
  index("search_log_account_key_idx").on(t.accountId, t.cacheKey),
]);

/**
 * Recent answers to the same question (kind + normalised query), shared
 * across accounts. A hit costs us nothing at treg; it expires so news and
 * job moves stay fresh.
 */
export const searchCache = sqliteTable("search_cache", {
  key: text("key").primaryKey(),
  kind: text("kind").notNull(),
  results: text("results", { mode: "json" }).$type<unknown[]>().notNull(),
  count: integer("count").notNull(),
  costMicro: integer("cost_micro").notNull().default(0),
  hits: integer("hits").notNull().default(0),
  createdAt: isoNow("created_at"),
  expiresAt: text("expires_at").notNull(),
});

/**
 * A person an account saved from search. The email is bought only when they
 * reveal it (one credit, refunded on a miss), and kept with its verdict.
 */
// ── Lead lists ────────────────────────────────────────────────

/**
 * A user's own lists, as many as they need, each for one targeting: which
 * companies (a ready-made goal and/or a city, sector, size and kind filter),
 * the companies they kept, and its own CRM board of leads (leads.list_id).
 */
export const leadLists = sqliteTable("lead_lists", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  market: text("market").notNull().default("SA"),
  /** The ready-made goal it started from (lib/campaigns/goals.ts), if any. */
  goal: text("goal"),
  targeting: text("targeting", { mode: "json" }).$type<import("../campaigns/targeting").Targeting>().notNull().default(sql`'{}'`),
  /** Company websites kept from the list. */
  companies: text("companies", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  /** How many companies fit when it was last opened: its expected size. */
  expected: integer("expected"),
  createdAt: isoNow("created_at"),
  updatedAt: isoNow("updated_at"),
}, (t) => [index("lead_lists_account_idx").on(t.accountId)]);

export const leads = sqliteTable("leads", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  personId: text("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
  source: text("source").$type<"search" | "request" | "manual" | "import">().notNull().default("search"),
  market: text("market"),
  email: text("email"),
  emailStatus: text("email_status").$type<"valid" | "risky" | "invalid" | "not_found">(),
  revealedAt: text("revealed_at"),
  signals: text("signals", { mode: "json" }).$type<{ url: string; title: string; source: string; date?: string; kind?: "news" | "hiring" }[]>(),
  // When signals were last refreshed (by hand on the lead, or the daily watch).
  signalsAt: text("signals_at"),
  note: text("note"),
  // The CRM: where this conversation stands, and when to follow up. Sending
  // happens from the person's own email app; they mark it sent here.
  stage: text("stage").$type<"saved" | "contacted" | "replied" | "meeting" | "closed">().notNull().default("saved"),
  contactedAt: text("contacted_at"),
  /** When the next follow-up is due; null when none is (replied, closed, or the sequence is done). */
  followUpAt: text("follow_up_at"),
  /** Follow-ups sent so far (0, 1, 2). */
  followUps: integer("follow_ups").notNull().default(0),
  lastTouchAt: text("last_touch_at"),
  /** The last time a reminder email covered this follow-up. */
  remindedAt: text("reminded_at"),
  // The CRM without sending: the person's own next step and its date (any
  // stage), labels, a phone, and what the deal is worth.
  nextStep: text("next_step"),
  nextStepAt: text("next_step_at"),
  nextStepRemindedAt: text("next_step_reminded_at"),
  tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  phone: text("phone"),
  /** Deal value in SAR, if they track one. */
  value: integer("value"),
  /** The list (and its board) this lead belongs to; null is "All leads" only. */
  listId: text("list_id").references(() => leadLists.id, { onDelete: "set null" }),
  createdAt: isoNow("created_at"),
}, (t) => [
  uniqueIndex("leads_account_person_idx").on(t.accountId, t.personId),
  index("leads_next_step_idx").on(t.nextStepAt),
  index("leads_follow_up_idx").on(t.followUpAt),
  index("leads_account_idx").on(t.accountId),
  index("leads_list_idx").on(t.listId),
]);

// ── Lead activity ─────────────────────────────────────────────

/**
 * What happened with a lead, logged by the person or by the app: a note, a
 * call, a meeting, an email sent outside intro, a stage change. The CRM is
 * useful without sending anything from here.
 */
export const leadActivity = sqliteTable("lead_activity", {
  id: id(),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"note" | "call" | "meeting" | "email" | "message" | "stage" | "created">().notNull(),
  body: text("body").notNull().default(""),
  at: isoNow("at"),
}, (t) => [index("lead_activity_lead_idx").on(t.leadId, t.at)]);

// ── Outreach sent through Intro ───────────────────────────────

/**
 * Every message a user asked intro to send for them (reach.intro.sa), and every
 * refusal — the record the send checks and the auto-pause read from.
 */
export const outbound = sqliteTable("outbound", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  toHash: text("to_hash").notNull(),
  /** 0 = first message, 1 = follow-up, 2 = last note. */
  step: integer("step").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  variantHash: text("variant_hash").notNull(),
  status: text("status").$type<"sent" | "failed" | "refused">().notNull(),
  failures: text("failures", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  error: text("error"),
  /** "intro" = reach.intro.sa; "gmail" = the user's own connected mailbox. */
  via: text("via").$type<"intro" | "gmail">().notNull().default("intro"),
  /** The person who sent it (their own account id); null means the account's owner. */
  senderId: text("sender_id"),
  createdAt: isoNow("created_at"),
}, (t) => [
  index("outbound_account_idx").on(t.accountId, t.createdAt),
  index("outbound_to_idx").on(t.toHash, t.createdAt),
]);

// ── Connected mailboxes ───────────────────────────────────────

/**
 * A person's own Gmail / Google Workspace mailbox, connected with the gmail.send
 * scope only (lib/gmail.ts). One per person, never shared with their team. The refresh token is encrypted;
 * nothing that can read mail is ever granted or stored.
 */
export const mailConnections = sqliteTable("mail_connections", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  provider: text("provider").$type<"google">().notNull().default("google"),
  email: text("email").notNull(),
  name: text("name"),
  refreshToken: text("refresh_token").notNull(),
  scope: text("scope").notNull(),
  /** "error" = Google refused the token (revoked or expired): reconnect. */
  status: text("status").$type<"active" | "error">().notNull().default("active"),
  lastError: text("last_error"),
  createdAt: isoNow("created_at"),
  updatedAt: isoNow("updated_at"),
}, (t) => [uniqueIndex("mail_connections_account_idx").on(t.accountId)]);

// ── Email log ─────────────────────────────────────────────────

/** Every email the app tried to send, and how it went (the monitoring page). */
export const emailLog = sqliteTable("email_log", {
  id: id(),
  kind: text("kind").$type<"otp" | "activation_requested" | "activated" | "credit_request" | "follow_up_digest" | "invite_back" | "outreach" | "admin_alert" | "list_ready" | "receipt" | "team_invite">().notNull(),
  to: text("to").notNull(),
  transport: text("transport").$type<"smtp" | "binding" | "log">().notNull(),
  status: text("status").$type<"sent" | "failed">().notNull(),
  error: text("error"),
  createdAt: isoNow("created_at"),
}, (t) => [index("email_log_created_idx").on(t.createdAt)]);

// ── Saved criteria ────────────────────────────────────────────

/**
 * A search someone shaped from a sector starter (lib/search/dictionary.ts)
 * and kept, to run again in one click. Company searches only for now.
 */
export const criteria = sqliteTable("criteria", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  market: text("market").notNull(),
  sector: text("sector"),
  keywords: text("keywords"),
  role: text("role"),
  signal: text("signal"),
  createdAt: isoNow("created_at"),
}, (t) => [index("criteria_account_idx").on(t.accountId)]);

// ── Sign-ups ──────────────────────────────────────────────────

/**
 * Everyone who asked for a sign-in code, with what they were about to do.
 * Written when the code is sent, so a visitor who never enters it is still a
 * lead the team can follow up; filled in as they verify and onboard.
 */
export const signups = sqliteTable("signups", {
  id: id(),
  email: text("email").notNull(),
  /** The app path they were headed to (a search or a request), if any. */
  pending: text("pending"),
  lang: text("lang"),
  referrer: text("referrer"),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  createdAt: isoNow("created_at"),
  verifiedAt: text("verified_at"),
  onboardedAt: text("onboarded_at"),
}, (t) => [
  index("signups_email_idx").on(t.email),
  index("signups_created_idx").on(t.createdAt),
]);

// ── Billing ───────────────────────────────────────────────────

/**
 * A credit purchase. Created before the Moyasar invoice, so the return URL can
 * name our order; credits are granted once, when Moyasar's own API says the
 * invoice is paid (never on the strength of a redirect or a callback body).
 */
export const creditOrders = sqliteTable("credit_orders", {
  id: id(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  package: text("package").notNull(),
  credits: integer("credits").notNull(),
  amountHalalas: integer("amount_halalas").notNull(),
  invoiceId: text("invoice_id"),
  status: text("status").$type<"created" | "initiated" | "paid" | "failed" | "expired" | "canceled">().notNull().default("created"),
  createdAt: isoNow("created_at"),
  paidAt: text("paid_at"),
  /** The person who paid (their own account id); null means the account's owner. */
  boughtById: text("bought_by_id"),
}, (t) => [
  index("credit_orders_account_idx").on(t.accountId),
  uniqueIndex("credit_orders_invoice_idx").on(t.invoiceId),
]);

/** What a customer wants printed on their tax invoices. The VAT number turns a simplified invoice into a full one. */
export const billingDetails = sqliteTable("billing_details", {
  accountId: text("account_id").primaryKey().references(() => accounts.id, { onDelete: "cascade" }),
  name: text("name"),
  vat: text("vat"),
  address: text("address"),
  updatedAt: isoNow("updated_at"),
});

/**
 * Issued tax invoices: insert only, never edited or deleted. Seller and buyer
 * are copied in, and there is no foreign key, because an invoice outlives the
 * account it was for. Each row carries the hash of the one before it.
 */
export const taxInvoices = sqliteTable("tax_invoices", {
  seq: integer("seq").primaryKey(),
  id: text("id").notNull().unique(),
  orderId: text("order_id").notNull().unique(),
  accountId: text("account_id").notNull(),
  issuedAt: text("issued_at").notNull(),
  body: text("body").notNull(),
  previousHash: text("previous_hash").notNull(),
  hash: text("hash").notNull(),
});

// ── Audit ─────────────────────────────────────────────────────

export const auditEvents = sqliteTable("audit_events", {
  id: id(),
  at: isoNow("at"),
  actor: text("actor").notNull(),
  entity: text("entity").notNull(),
  action: text("action").notNull(),
  detail: text("detail").notNull().default(""),
}, (t) => [index("audit_entity_idx").on(t.entity)]);

/**
 * Free previews, counted to cap them: `scope` is "acct:<id>", "ip:<hash>" or
 * "anon" (all logged-out visitors). No query text is kept.
 */
export const previewLog = sqliteTable("preview_log", {
  id: id(),
  scope: text("scope").notNull(),
  kind: text("kind").$type<"people" | "company" | "landing" | "gtm">().notNull(),
  at: isoNow("at"),
}, (t) => [index("preview_log_scope_idx").on(t.scope, t.at)]);

/**
 * A front-door tool's answer, kept so it can be shared: /r/<id>, with its own
 * social image. The id is derived from the tool, the normalised input and the
 * market, so the same question always has the same link and a newer run
 * replaces the older answer. Only what a signed-out visitor sees is stored:
 * surnames masked, at most a few rows, no contact data.
 */
export const sharedResults = sqliteTable("shared_results", {
  id: text("id").primaryKey(),
  tool: text("tool").$type<"people" | "company" | "similar">().notNull(),
  query: text("query").notNull(),
  market: text("market").notNull(),
  lang: text("lang").$type<"ar" | "en">().notNull(),
  data: text("data", { mode: "json" }).$type<unknown>().notNull(),
  views: integer("views").notNull().default(0),
  createdAt: isoNow("created_at"),
  updatedAt: isoNow("updated_at"),
});

// ── Campaign company directory ─────────────────────────────────

/**
 * Every company a search or Find places returned, kept so campaign lists
 * grow with use instead of paying for the same company twice. Shared across
 * accounts: company facts only (name, website, sector, size, place), never a
 * person, an email or who searched. One row per website and market; the
 * bundled careers.sa directory (data/companies-sa.json) sits on top of it.
 */
export const companyCache = sqliteTable("company_cache", {
  domain: text("domain").notNull(),
  market: text("market").notNull(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  sector: text("sector").notNull(),
  size: text("size").notNull().default("unknown"),
  category: text("category"),
  city: text("city"),
  source: text("source").$type<"search" | "places" | "import">().notNull(),
  // How many times a search or a place lookup returned it: a popularity signal.
  seen: integer("seen").notNull().default(1),
  firstSeen: isoNow("first_seen"),
  lastSeen: isoNow("last_seen"),
}, (t) => [
  primaryKey({ columns: [t.domain, t.market] }),
  index("company_cache_market_sector_idx").on(t.market, t.sector),
]);

// ── Directory pages ────────────────────────────────────────────

/**
 * The places behind a directory page ("Cafés in Riyadh", lib/site/place-pages.ts),
 * one row per city, category and language. Built overnight, read by the page.
 * Business facts only: name, area, rating, website, map link.
 */
export const placePages = sqliteTable("place_pages", {
  city: text("city").notNull(),
  category: text("category").notNull(),
  lang: text("lang").$type<"ar" | "en">().notNull(),
  places: text("places", { mode: "json" }).$type<unknown[]>().notNull(),
  count: integer("count").notNull().default(0),
  builtAt: isoNow("built_at"),
}, (t) => [primaryKey({ columns: [t.city, t.category, t.lang] })]);

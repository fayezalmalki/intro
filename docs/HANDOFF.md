# intro.sa — handoff (for any agent picking up the work)

Last updated 28 Nov 2026. Read this first; it is the state of the work, not a design doc.

## Stack and commands
- Next.js on Cloudflare Workers via vinext · D1 (drizzle) · a Durable Object · Workflows · Better Auth (email code + Google) · treg for all external data · Moyasar (live) · ImprovMX SMTP.
- Work on branches off `claude/request-intake-mvp-jqsa42`; open a PR into it with `gh pr create`, merge, then deploy.
- Checks: `npx tsc --noEmit` · `npx vitest run` (263 tests) · `node scripts/e2e.mjs` (38 steps; needs `npm run db:local -- --reset --seed` and the dev server on :3000; local sign-in codes are limited to 3/min, so wait 65 s between scripted sign-ins).
- Deploy: `npm run build && npx cf deploy --prebuilt`. Remote migrations: `D1_DATABASE_ID=c3bb8d7d-526f-419e-a3c2-7a000446ea0d npm run db:migrate:remote`.
- Logs: `npx cf o11y telemetry query --body '{"queryId":"q1","timeframe":{"from":<ms>,"to":<ms>},"view":"events","parameters":{"needle":{"value":"[company]"}}}'`.

## Rules that matter
- Never print or type secrets. Secrets are set by scripts that read them without echo (`scripts/setup-*.sh`).
- Arabic first, RTL. Avoid a trailing "." in Arabic headlines (it renders on the wrong side). Use `creditsAr(n)` from `lib/app-copy.ts` for credit counts.
- Dates shown to users: format in `Asia/Riyadh` (server and browser must agree — a UTC date once broke hydration on the lead page).
- treg: give every parallel call its **own** `idempotencyKey` (a shared key replays the first answer). Routed tools (`treg.*`) answer `{output, raw, _treg}`; direct catalog tools (e.g. `leadmagic.x.employee-finder`) answer with the provider's own body — read it via `call().body`.
- Don't rotate the Moyasar keys (shared with other MVP.sa uses). Moyasar is in live mode; an admin-only 1 SAR test pack exists on /billing.
- Screens are tracked on the pen.dev board `~/Documents/intro.sa.pen` (assets in `~/Documents/intro.sa-assets/captures`). After shipping UI, capture it from the running app and add it to "App screens · shipped" with the PR and date. The live app's design system is the source of truth.

## What exists (recent)
- Search (companies, people, a person, news) with "why now?" per person, save-all, CSV.
- Company page `/company/<domain>`: enrich + news/jobs (`findCompanySignals`) + who works there (`findEmployees`), filters, save/reveal. One credit, cached a day.
- Full lists (requests) with a structured intake form, background workflow, list-ready email.
- CRM (leads): board by stage, add by hand, CSV import/export, activity log, next steps with reminders.
- Settings with PDPL export/delete; privacy and terms pages; admin metrics and sign-ups.

## Next, in order
1. Full-flow walk-through in Arabic and English (sign-in → onboarding → search → company page → full list → leads → billing) and fix what reads wrong.
2. Copy: one name for "requests" vs "full list" (sidebar says الطلبات, search and /new say قائمة كاملة) — pick one and apply everywhere.
3. Icons and spot illustrations: review `components/site/ui.tsx` icons and `components/site/Spot.tsx`; design improvements on the pen.dev board, export SVG, apply without a redesign.
4. Onboarding "type your website" → suggest who buys from you (reuse the company profile).
5. Leads "Today" view: nudges from new signals on saved companies.

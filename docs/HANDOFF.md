# intro.sa — handoff (for any agent picking up the work)

Last updated 29 Nov 2026. Read this first; it is the state of the work, not a design doc.

## Stack and commands
- Next.js on Cloudflare Workers via vinext · D1 (drizzle) · a Durable Object · Workflows · Better Auth (email code + Google) · treg for all external data · Moyasar (live) · ImprovMX SMTP.
- Work on branches off `claude/request-intake-mvp-jqsa42`; open a PR into it with `gh pr create`, merge, then deploy.
- Checks: `npx tsc --noEmit` · `npx vitest run` (269 tests) · `node scripts/e2e.mjs` (38 steps; needs `npm run db:local -- --reset --seed` and the dev server on :3000; local sign-in codes are limited to 3/min, so wait 65 s between scripted sign-ins).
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
- Landing (`components/site/Pitch.tsx`, `lib/site/pitch.ts`): search box, sample result, "three ways in" (company from a website → `/start?to=company`, full list, leads), sending safeguards, pricing, FAQ. Every claim must be live.
- Search (companies, people, a person, news) with "why now?", save-all, CSV; illustrated waiting state.
- Company page `/company/<domain>`: identity row, signals strip, level/team filters, save/reveal. One credit, free repeat within 24 h.
- Onboarding: website first; `lib/buyers.ts` (Claude) suggests buyer sectors + deciding role; LinkedIn still works.
- Full lists (named "Lists / القوائم" in the UI; `requests` in code), structured intake, list-ready email.
- Leads: board, add/import, activity, next steps. Home "Today" = follow-ups + news/jobs at leads' companies (daily watch, `lib/watch.ts`, 40 companies/day, weekly per company) + next steps.
- Illustrations: `public/illustrations/*.svg` from the pen.dev board, `<Illustration kind>`.
- Settings with PDPL export/delete; privacy and terms; admin metrics and sign-ups.

## Next
1. Watch the first daily runs: `[watch]` and `[buyers]` lines in logs; tune `WATCH_DAILY` against treg spend.
2. Lead page: show the watched signals' freshness (`signals_at`).
3. English pass over the new screens (most checks so far were in Arabic).

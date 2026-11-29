# Intro — roadmap and feature maturity

Last reviewed 29 Nov 2026, after PR #62. Production has one account (the founder's) and no outside users yet, so "solid" below means built, covered by tests and checked on intro.sa — not proven by real usage.

Maturity levels:
- **Solid** — works end to end and was checked on production.
- **Working** — built and tested locally (unit + end-to-end), not yet exercised on production or by a real user.
- **Needs cooking** — works, with a known gap or a quality issue.
- **Not built.**

## A new user's path today

1. **Landing (intro.sa):** previews people by role, or a company from its website, without an account (3 a day per visitor).
2. **Sign up:** email code (ImprovMX, any address) or Google.
3. **Onboarding:** company website first; we read it free and suggest who buys from them (Claude). LinkedIn still works.
4. **20 free credits** on finishing onboarding.
5. **Use:** free previews (25 a day), Unlock a person (1 credit), company and news search (1), full list (5), leads and the daily "Today" list (free).
6. **Upgrade:** top up on /billing (Moyasar live: mada and cards). Prompts appear at the moment of a paid action, at 5 credits or fewer, and at zero ("Top up to unlock").
7. **Send through Intro:** the user asks on /activate; an admin approves on /am/team; their own email works from day one.

Admin area (/am): overview, sign-ups (with "invite back"), metrics (new accounts, email delivery), team (roles, activation), list workspace (pipeline, attach, publish).

## Feature maturity

| Area | Status | Notes |
|---|---|---|
| Landing | Solid | Every claim checked against the code; phone layout checked; free preview live |
| Sign-in (email code, Google) | Solid | Admin alert fires falsely after any sign-in (see Now) |
| Free previews (people, company) | Solid | Verified live at $0 (Apollo search, Crustdata identify) |
| Unlock a person | Working | Live Apollo call tested once by hand; not yet clicked on intro.sa |
| One search (smart box + 5 tabs) | Working | Website → company, goal → Full list, role → people; /new redirects |
| Company page | Working | Free identity + people; "why now" is 1 credit on demand |
| Company / person / news search | Solid | Paid search unchanged |
| Full lists (requests) | Needs cooking | Two lists delivered live; Claude brief extraction has failed before and falls back to rules — cause unknown |
| Onboarding "who buys from you" | Needs cooking | Depends on the same Claude key; unverified live |
| Leads (CRM without sending) | Working | Stages, notes, calls, next steps, import/export |
| Home "Today" | Needs cooking | Follow-ups and next steps work; news/jobs depend on the daily watch, first run 30 Nov |
| Daily watch (news + jobs for saved companies) | Working | Capped 40 companies/day, weekly per company (~$3/day max); cost unmeasured |
| Sending through Intro | Working | Guard rails in code; no real send yet; activation is manual |
| Billing (Moyasar live) | Solid | Real 1 SAR payment credited once; Apple Pay not confirmed on the account |
| Emails | Needs cooking | Sender name still "intro.sa"; Arabic outreach footer says «عبر intro.sa» |
| Admin (/am) | Working | No funnel metrics (preview → sign-up → unlock → top-up) |
| Privacy (PDPL export / delete) | Working | Unit-tested; privacy and terms pages live |
| Arabic / English | Needs cooking | English pass done; Arabic pass on the newest screens (search tabs, preview, landing preview) not done |
| Pen.dev board | Solid | Every shipped screen captured with PR and date |

## Now — before inviting users

1. Fix the false admin alert (an existing user's sign-in leaves an "unverified" sign-up row).
2. Emails: sender name "Intro"; Arabic outreach footer «عبر انترو».
3. Click Unlock once on intro.sa with a real account (founder).
4. Arabic pass on the newest screens.
5. Send "invite back" to the two visitors whose codes never arrived (listed on /am/signups).
6. Check the first daily watch run (30 Nov, 09:00 Riyadh): companies refreshed, treg cost.
7. Find why the Claude brief extraction failed (`[intent]` and `[buyers]` in logs) — it now also powers "who buys from you".
8. Cleanup: remove the unused paid company-page lookup; close stale PR #14; bring HANDOFF.md up to date.

## Next — first 50 users

1. Funnel metrics on /am/metrics: landing previews → sign-ups → onboarded → first unlock → first top-up, plus treg spend per user.
2. Tune free caps (25/account, 3/IP, 300/day anonymous) against real use; add Cloudflare Turnstile on the landing preview if bots appear.
3. Lead page: show when news and jobs were last refreshed.
4. Smarter "Today": new hires and leadership changes at saved companies, not only news and job posts.
5. Apple Pay (once confirmed on Moyasar); VAT / ZATCA invoicing before revenue grows.
6. Self-serve activation for sending (work-email check) so admins don't approve each account by hand.

## Later

- Team workspaces (several people on one company account, shared leads).
- Monthly plans alongside credit packs.
- Reply tracking for messages sent through Intro.
- Warm introductions with both sides' consent (removed from the landing until built).

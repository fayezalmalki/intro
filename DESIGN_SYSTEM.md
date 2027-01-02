# intro.sa design system

The public site (`/`, `/ar`, `/about`, `/gtm`, legal pages, `/v2`) and the
signed-in app share one brand: the intro wordmark in a forest badge with a red
dot. Use the tokens below (Tailwind classes from `app/site.css`, e.g.
`bg-brand`, `text-muted`, `border-line`), never new ad-hoc colours.

## Logo

- **One script per page.** Arabic pages show «انترو», English pages «Intro».
  The language decides, not the layout direction. Never set both side by side.
- **Source of truth:** `lib/brand-wordmarks.ts` (smooth paths, cropped to their
  bounds). `components/site/Logo.tsx` draws them inline in `currentColor`, so
  the mark needs no request and follows light and dark surfaces.
  `public/logo/intro-{ar,en}-{ink,paper}.svg` are the same paths as files, for
  emails, decks and places that need an `<img>`; `public/brand/badge-{ar,en}-{forest,paper}.svg`
  are the badge as files.
- **Badge (`<BrandBadge>`)** is the logo in headers and footers, like the
  careers.sa badge: the wordmark inside a solid rounded rectangle, so it reads
  as a mark at nav size.
  - `tone="light"` (default, on paper/white pages): forest `#1d3d33` badge,
    paper `#fafaf7` word.
  - `tone="dark"` (on forest/night surfaces: footer, v2 nav): paper badge,
    forest word.
  - Sizes: `sm` 32px tall (phones, v2 pill nav, app top bar), `md` 40px
    (site header, app sidebar, footer), `lg` 56px (brand sheets, OG art).
  - **The red dot** `#c8432b` is the favicon's dot (`app/icon.svg`). It sits
    after the word at the reading end: right of «Intro», left of «انترو».
    It is part of the badge only; the bare wordmark has no dot.
- **Bare wordmark (`<Wordmark>` in `components/site/ui.tsx`)** is for large,
  quiet places: sign-in panels, the status page. `tone="ink"` `#0c0c0b` or
  `tone="paper"` `#fafaf7`.
- **Don't:** stretch, outline, recolour outside the tokens, add a tagline inside
  the badge, or put the badge on a photo without a solid ground.
- **Favicon / app icon:** `app/icon.svg` (forest square, serif I, red dot).

## Colour

| Role | Token | Hex |
| --- | --- | --- |
| Brand (actions, badge) | `brand` / `brand-2` (hover) | `#1d3d33` / `#2a5446` |
| Mark & live state | `accent` | `#c8432b` |
| Footer band | gradient | `#0f2a20 → #16362b → #1d3d33` |
| Text | `ink` / `ink-2` / `muted` / `subtle` | `#141613` / `#383c36` / `#575b54` / `#696d66` |
| Lines | `line` / `line-2` (app), `rule` (public pages) | `#e5e6e0` / `#eeeeea`, `#e2dfd5` |
| Grounds | white, `paper` `#fafaf7` (public pages), `wash` `#e9f1ee` (alternate bands), `surface` `#f4f4f1` | |
| Panels | `mint` / `peach` / `sand` | `#e8f0ea` / `#f7ddd2` / `#f3ecdf` |
| Success | `success` | `#3e8e63` |

On dark surfaces use white at 75% for body text and 15% for rules; the check
colour is `#7fb8a8`.

## Type

- AzmX Variable first (Arabic + Latin in one file, wght 100–900), then Geist /
  Inter Tight, then system. The font file is licensed and **never committed**
  (see `public/fonts/README.md`).
- Headings weight 500–600, tight tracking in Latin (`tracking-[-1px]`), normal
  tracking in Arabic (`rtl:tracking-normal`), looser Arabic line-height.
- Body 15–17px; footer and menu hints 13–14px.

## Products

Five names say what Intro does, in the order the work happens: **Map** الخريطة,
**Decide** صاحب القرار, **Read** القراءة, **Write** الرسالة, **Follow** المتابعة.
Names, hints, icons and what is free or paid live in `lib/site/products.ts`.
`<ProductMark>` is the forest tile with the product's icon and the logo's red
dot; `<ProductName>` puts the name beside it and is the only label used above a
section heading.

Red (`accent`, `accent-soft`) is for the person who decides and the reason to
reach them. Do not use it for buttons or decoration.

Public Arabic copy is plain Modern Standard Arabic with Latin digits.

## Front page (`components/site/Landing.tsx`)

The page speaks to companies selling to companies: a solution for a large
company, a partnership, or supplies for retail chains and branches. Cafés and
single shops are not the lead example. Order: buy credits with the free search
under it, the three audiences (`Audiences.tsx`), packs, one example followed
through the products, use cases, ready lists, free tools and questions. Words:
`lib/site/landing.ts`; its `BUY_FIRST` switch decides whether buying credits or
the free search leads, in the hero, the header, the packs' place and the footer. What a visitor types is routed by `lib/site/ask.ts`, and
sign-in shows what was kept (`pendingLabel` in `lib/pending.ts`).

## Header (`<SiteHeader>`, `components/site/SiteChrome.tsx`)

Badge · **Products** menu · **Free tools** menu · Pricing · language · Sign in ·
**Buy credits** (**Start free** on the pricing page, **Open the app** when
signed in).

- Menus open on hover and keyboard focus with no script; each item has a label
  and a one-line hint. Phones get one menu button with the same groups.
- `surface="paper"` on the tools pages, `"white"` elsewhere. Sticky, blurred.
- Copy and links live in `lib/site/chrome.ts`; every link points at a live page.

## Footer (`<SiteFooter>`)

Forest gradient band: one call to action (Buy credits / Start free) → light badge
and what Intro is → four link columns (Free tools, Product, Your account,
Support) → three promises we keep → legal line, language switch, payment
methods (mada, VISA, Mastercard via Moyasar).

Only put a promise in the footer if the product enforces it today.

## Signed-in app

`components/app/AppShell.tsx`: `md` badge in the sidebar, `sm` badge in the
phone top bar; the sidebar is Home, the five products with their marks, then the
account, all from `lib/nav.ts`. On phones Home, Decide, Write and Follow are tabs
and the rest is under More. Brand buttons are `bg-brand` pills.

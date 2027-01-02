import { chrome, type ChromeLang, type ChromeLink } from "@/lib/site/chrome";
import { BrandBadge } from "./Logo";
import { ProductMark } from "./ProductMark";
import { Icon, cx } from "./ui";

const wrap = "mx-auto w-full max-w-[1152px] px-4 sm:px-6";

const isInternal = (href: string) => href.startsWith("/") || href.startsWith("#");

function A({ link, className, children }: { link: ChromeLink; className: string; children: React.ReactNode }) {
  const ext = !isInternal(link.href) && !link.href.startsWith("mailto:");
  return (
    <a href={link.href} className={className} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

/**
 * The public site's header: the brand badge, two grouped menus (free tools,
 * product), pricing, the language switch and sign-in. Menus open on hover and
 * on keyboard focus with no script; phones get one <details> menu.
 *
 * `surface` matches the page ground: "paper" for the warm tools pages,
 * "white" for the pitch and product pages.
 */
export function SiteHeader({ lang, signedIn, active, otherHref, surface = "white" }: {
  lang: ChromeLang;
  signedIn: boolean;
  /** Key of the current page or group, to light it up. */
  active?: string;
  /** The same page in the other language. */
  otherHref: string;
  surface?: "paper" | "white";
}) {
  const t = chrome(lang);
  const ar = lang === "ar";
  const cta = signedIn ? { href: `/home?lang=${lang}`, label: t.open } : active === "pricing" ? { href: `/login?lang=${lang}`, label: t.startFree } : t.lead;
  return (
    <header
      className={cx("sticky top-0 z-30 border-b backdrop-blur", surface === "paper" ? "border-rule bg-paper/90" : "border-line/70 bg-white/90")}
    >
      <div className={cx(wrap, "flex h-16 items-center gap-3 sm:h-[68px] lg:gap-6")}>
        <a href={t.home} aria-label={t.brand} className="shrink-0" data-testid="site-brand">
          <BrandBadge lang={lang} />
        </a>

        <nav aria-label={ar ? "الأقسام" : "Sections"} className="hidden lg:block">
          <ul className="flex items-center gap-1 text-[14.5px]">
            {t.groups.map((g) => {
              const current = g.key === active || g.items.some((i) => i.key === active);
              return (
                <li key={g.key} className="group relative">
                  <button
                    type="button"
                    aria-haspopup="true"
                    className={cx("flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-2 font-medium", current ? "text-ink" : "text-muted hover:text-ink")}
                  >
                    {g.label}
                    <Icon name="chevron-down" size={12} className="transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
                  </button>
                  <div className="invisible absolute start-0 top-full z-40 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="w-[320px] rounded-[16px] border border-line bg-white p-2 text-ink shadow-[0_24px_60px_-24px_rgb(12_12_11/0.25)]">
                      {g.items.map((item) => (
                        <li key={item.key}>
                          <A link={item} className={cx("flex items-start gap-3 rounded-[12px] px-3 py-2.5 hover:bg-surface", item.key === active && "bg-mint/60")}>
                            {item.product && <ProductMark id={item.product} size={34} />}
                            <span>
                              <span className="block text-[14.5px] font-medium">{item.label}</span>
                              {item.hint && <span className="mt-0.5 block text-[13px] text-muted">{item.hint}</span>}
                            </span>
                          </A>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
            <li>
              <a href={t.pricing.href} className={cx("block rounded-[10px] px-3 py-2 font-medium", active === "pricing" ? "text-ink" : "text-muted hover:text-ink")}>
                {t.pricing.label}
              </a>
            </li>
          </ul>
        </nav>

        <span className="flex-1" />

        <a
          href={otherHref}
          lang={ar ? "en" : "ar"}
          aria-label={t.other.label}
          className={cx("hidden text-[13.5px] font-medium text-muted hover:text-ink sm:block", ar ? "font-latin" : "font-ar")}
        >
          {t.other.label}
        </a>
        {!signedIn && (
          <a href={`/login?lang=${lang}`} data-testid="tools-signin" className="hidden rounded-full px-4 py-2 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line-2 hover:bg-white sm:block">
            {t.signIn}
          </a>
        )}
        <a
          href={cta.href}
          className="flex h-10 shrink-0 items-center rounded-full bg-brand px-4 text-[14px] font-medium text-white hover:bg-brand-2"
        >
          {cta.label}
        </a>

        <details className="relative lg:hidden">
          <summary aria-label={t.menu} className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-ink outline outline-1 -outline-offset-1 outline-line-2">
            <Icon name="menu" size={16} />
          </summary>
          <div className="absolute end-0 top-12 z-40 flex max-h-[75dvh] w-[300px] flex-col overflow-y-auto rounded-[16px] border border-line bg-white p-2 text-ink shadow-[0_24px_60px_-20px_rgb(12_12_11/0.35)]">
            {t.groups.map((g) => (
              <div key={g.key} className="flex flex-col py-1">
                <span className="px-3 pt-1 pb-1.5 text-[12px] font-semibold text-subtle">{g.label}</span>
                {g.items.map((item) => (
                  <A key={item.key} link={item} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{item.label}</A>
                ))}
              </div>
            ))}
            <div className="mt-1 flex flex-col border-t border-line pt-2">
              <a href={t.pricing.href} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{t.pricing.label}</a>
              {!signedIn && <a href={`/login?lang=${lang}`} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{t.signIn}</a>}
              <a href={otherHref} lang={ar ? "en" : "ar"} className={cx("rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface", ar ? "font-latin" : "font-ar")}>{t.other.label}</a>
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}

/**
 * The public site's footer: a forest band with one call to action, the brand
 * badge and what Intro is, four link columns, three promises we keep, and the
 * legal line with the payment methods.
 */
export function SiteFooter({ lang, otherHref, cta = true }: { lang: ChromeLang; otherHref: string; /** The call to action on top; off where the page already ends with its own. */ cta?: boolean }) {
  const t = chrome(lang);
  const f = t.foot;
  const ar = lang === "ar";
  return (
    <footer className="bg-[linear-gradient(180deg,#0f2a20_0%,#16362b_55%,#1d3d33_100%)] text-white" data-testid="site-footer">
      <div className={cx(wrap, "pt-16 pb-8")}>
        {cta && <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h2 className="display font-display text-[30px] leading-[1.15] font-medium tracking-[-1px] text-balance sm:text-[40px] rtl:leading-[1.35] rtl:tracking-normal">{f.heading}</h2>
          <p className="mt-4 max-w-xl text-[16px] leading-[26px] text-white/75 rtl:leading-[29px]">{f.body}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href={f.cta.href} className="flex h-11 items-center rounded-full bg-white px-5 text-[15px] font-semibold text-[#0f2a20] hover:bg-[#f4f3ee]">{f.cta.label}</a>
            <a href={f.secondary.href} className="flex h-11 items-center rounded-full px-5 text-[15px] font-medium text-white outline outline-1 -outline-offset-1 outline-white/30 hover:bg-white/10">{f.secondary.label}</a>
          </div>
        </div>}

        <div className={cx("grid gap-10 lg:grid-cols-[1.2fr_2fr]", cta && "mt-14 border-t border-white/15 pt-10")}>
          <div>
            <BrandBadge lang={lang} tone="dark" />
            <p className="mt-4 max-w-sm text-[14px] leading-7 text-white/75">{f.about}</p>
          </div>
          <nav aria-label={ar ? "روابط الموقع" : "Site links"} className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {f.columns.map((col) => (
              <div key={col.title}>
                <p className="text-[14px] font-semibold text-white">{col.title}</p>
                <ul className="mt-2 text-[14px]">
                  {col.links.map((l) => (
                    <li key={l.key + l.label}>
                      <A link={l} className={cx("inline-flex min-h-9 items-center text-white/75 hover:text-white", l.href.startsWith("mailto:") && "font-latin")}>{l.label}</A>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <ul className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-[13px] text-white/80 lg:flex-row lg:gap-8">
          {f.promises.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <Icon name="check" size={14} className="mt-[3px] text-[#7fb8a8]" />
              {p}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] leading-6 text-white/70">
            {f.rights}{" "}
            <a href={otherHref} lang={ar ? "en" : "ar"} className={cx("ms-2 font-medium text-white/90 hover:text-white", ar ? "font-latin" : "font-ar")}>{t.other.label}</a>
          </p>
          <ul className="flex flex-wrap gap-2" aria-label={f.pay} dir="ltr">
            {["mada", "VISA", "Mastercard"].map((p) => (
              <li key={p} className="rounded-md bg-white/15 px-3 py-1.5 font-latin text-[12px] font-semibold">{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

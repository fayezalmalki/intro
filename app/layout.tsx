import type { Metadata } from "next";
import { headers } from "next/headers";
import { IBM_Plex_Sans_Arabic, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { shareMeta } from "@/lib/seo";
import { LANDING } from "@/lib/site/landing";
import { LANG_HEADER } from "@/lib/routes";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
});

/**
 * Latin only, and deliberately not on `body`.
 *
 * Space Grotesk is the handoff's typeface and has no Arabic glyphs, so setting
 * it on the document would silently fall back for every Arabic string — the
 * whole app. It is applied through `.lat` to Latin runs: names, the wordmark,
 * the EN toggle. Arabic keeps IBM Plex Sans Arabic.
 *
 * Loaded through next/font rather than a stylesheet link, like the Arabic face
 * beside it, so it self-hosts instead of blocking render on a third party.
 */
const latin = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-latin",
  // Not preloaded: the marketing pages use Geist, so they shouldn't pay for
  // this file. App pages still load it the moment a Latin run needs it.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://intro.sa"),
  // The fallback for pages that set none (sign-in, the app, 404): the Arabic front page's words and image.
  title: { default: LANDING.ar.meta.title, template: "%s" },
  description: LANDING.ar.meta.description,
  applicationName: "Intro",
  ...shareMeta("ar", LANDING.ar.meta.title, LANDING.ar.meta.description, "/ar"),
};

export const viewport = { themeColor: "#1D3D33" };

const AZMX_FACE = `@font-face{font-family:"AzmX";src:url("/fonts/AzmXVariable.woff2") format("woff2-variations"),url("/fonts/AzmXVariable.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // English public pages say so (middleware.ts); the app and anything else stay Arabic, right to left.
  const lang = (await headers()).get(LANG_HEADER) === "en" ? "en" : "ar";
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${arabic.variable} ${latin.variable}`}>
      <head>
        {__HAS_AZMX__ && <style>{AZMX_FACE}</style>}
        {/* Fathom Analytics (site KWRTAILH). Cookie-free; follows client-side
            navigations on its own and ignores localhost. */}
        <script src="https://cdn.usefathom.com/script.js" data-site="KWRTAILH" defer />
      </head>
      <body style={{ fontFamily: "var(--font-arabic), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}

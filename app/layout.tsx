import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Space_Grotesk } from "next/font/google";
import "./globals.css";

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
  title: { default: "انترو | الشخص المناسب، وسبب للتواصل معه", template: "%s" },
  description: "اعرف صاحب القرار في أي شركة سعودية، ولماذا الآن هو الوقت المناسب للتواصل معه. معاينة مجانية بلا حساب.",
  applicationName: "Intro",
  openGraph: { type: "website", siteName: "Intro", locale: "ar_SA", images: [{ url: "/brand/og-ar.png", width: 1200, height: 630, alt: "Intro" }] },
  twitter: { card: "summary_large_image", images: ["/brand/og-ar.png"] },
};

export const viewport = { themeColor: "#1D3D33" };

const AZMX_FACE = `@font-face{font-family:"AzmX";src:url("/fonts/AzmXVariable.woff2") format("woff2-variations"),url("/fonts/AzmXVariable.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable}`}>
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

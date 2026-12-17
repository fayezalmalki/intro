import { WORDMARKS } from "@/lib/brand-wordmarks";

type Lang = "ar" | "en";

/**
 * The intro wordmark in one script: «انترو» on Arabic pages, «Intro» on English
 * ones. Inline SVG in the current text colour, so it needs no request and
 * follows light and dark surfaces.
 */
export function Logo({ lang = "en", className }: { lang?: Lang; className?: string }) {
  const mark = WORDMARKS[lang];
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" role="img" aria-label={lang === "ar" ? "انترو" : "Intro"} className={className ?? "block h-6 w-auto"}>
      {mark.paths.map((d, i) => <path key={i} d={d} fillRule="evenodd" />)}
    </svg>
  );
}

const SIZES = {
  sm: { box: "h-8 rounded-[8px] px-2.5", en: "h-[13px]", ar: "h-[18px]", dot: 4 },
  md: { box: "h-10 rounded-[10px] px-3.5", en: "h-[16px]", ar: "h-[22px]", dot: 5 },
  lg: { box: "h-14 rounded-[14px] px-5", en: "h-[23px]", ar: "h-[30px]", dot: 7 },
} as const;

/**
 * The wordmark inside a solid badge, so it reads as a mark at nav size. The red
 * dot is the favicon's dot: it sits after the word, at the reading end (right
 * of «Intro», left of «انترو»).
 *
 * `tone="light"` is the default badge for light pages (forest green, paper
 * word). `tone="dark"` inverts it for dark surfaces (paper, forest word).
 */
export function BrandBadge({ lang = "en", tone = "light", size = "md", className }: {
  lang?: Lang; tone?: "light" | "dark"; size?: keyof typeof SIZES; className?: string;
}) {
  const s = SIZES[size];
  const ar = lang === "ar";
  return (
    <span
      dir="ltr"
      className={`inline-flex shrink-0 items-center ${s.box} ${tone === "dark" ? "bg-[#fafaf7] text-[#1d3d33]" : "bg-[#1d3d33] text-[#fafaf7]"} ${className ?? ""}`}
    >
      <span className="relative inline-flex" style={ar ? { paddingInlineStart: s.dot * 2 } : { paddingInlineEnd: s.dot * 2 }}>
        <Logo lang={lang} className={`block w-auto ${ar ? s.ar : s.en}`} />
        <span
          aria-hidden
          className="absolute rounded-full bg-[#c8432b]"
          style={{ width: s.dot, height: s.dot, top: ar ? s.dot * 0.6 : 0, ...(ar ? { left: 0 } : { right: 0 }) }}
        />
      </span>
    </span>
  );
}

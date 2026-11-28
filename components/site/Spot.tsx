import { cx } from "./ui";

/**
 * Small spot illustrations for empty and waiting states — contour lines (the
 * intro motif), a card or pin, one accent dot. Drawn inline, in brand tokens,
 * so they follow the theme and ship no image files.
 */
export type SpotKind = "search" | "list" | "people" | "wait";

const Contours = () => (
  <g className="stroke-brand/15" fill="none" strokeWidth="1.2">
    <path d="M6 70c18-14 32-16 46-8s30 8 46-6 24-14 30-12" />
    <path d="M2 56c20-12 36-13 50-6s28 6 44-6 26-13 34-11" />
    <path d="M10 84c16-9 30-10 44-4s30 5 44-4 22-9 30-8" />
  </g>
);

export function Spot({ kind, className }: { kind: SpotKind; className?: string }) {
  return (
    <svg viewBox="0 0 132 96" width={132} height={96} className={cx("shrink-0", className)} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="132" height="96" rx="18" className="fill-mint" />
      <Contours />
      {kind === "search" && (
        <g>
          <circle cx="58" cy="44" r="20" className="fill-white stroke-brand" strokeWidth="2.4" />
          <path d="M72.5 58.5L86 72" className="stroke-brand" strokeWidth="4" strokeLinecap="round" />
          <path d="M49 42h18M49 49h11" className="stroke-brand/40" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="98" cy="28" r="5" className="fill-accent" />
          <path d="M98 33v6" className="stroke-accent" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {kind === "list" && (
        <g>
          <rect x="30" y="20" width="72" height="18" rx="6" className="fill-white" />
          <rect x="30" y="42" width="72" height="18" rx="6" className="fill-white" />
          <rect x="30" y="64" width="72" height="14" rx="6" className="fill-white/70" />
          <circle cx="92" cy="29" r="4" className="fill-accent" />
          <path d="M38 29h34M38 51h26" className="stroke-brand/45" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="92" cy="51" r="4" className="fill-brand/30" />
        </g>
      )}
      {kind === "people" && (
        <g>
          <path d="M44 50L66 34L88 50" className="stroke-brand/40" strokeWidth="2" strokeDasharray="3 4" fill="none" />
          {[[44, 52, false], [66, 34, true], [88, 52, false]].map(([x, y, hot]) => (
            <g key={`${x}`}>
              <circle cx={x as number} cy={y as number} r="11" className={hot ? "fill-brand" : "fill-white"} />
              <circle cx={x as number} cy={(y as number) - 3} r="3.6" className={hot ? "fill-mint" : "fill-brand/40"} />
              <path d={`M${(x as number) - 5.5} ${(y as number) + 6}a5.5 5 0 0 1 11 0`} className={hot ? "fill-mint" : "fill-brand/40"} />
            </g>
          ))}
          <circle cx="78" cy="26" r="4" className="fill-accent" />
        </g>
      )}
      {kind === "wait" && (
        <g>
          <circle cx="66" cy="48" r="22" className="fill-white" />
          <path d="M66 36v12l8 5" className="stroke-brand" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="66" cy="48" r="30" className="stroke-brand/20" strokeWidth="1.4" fill="none" strokeDasharray="2 5" />
          <circle cx="94" cy="40" r="4" className="fill-accent" />
        </g>
      )}
    </svg>
  );
}

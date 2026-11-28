import { cx } from "./ui";

/**
 * The intro illustration set (designed on the pen.dev board, exported as SVG to
 * public/illustrations): one family for first-run, empty and waiting states.
 * Decorative only. Smaller states keep using <Spot>.
 */
export type IllustrationKind = "market" | "signals" | "relationships" | "searching";

export function Illustration({ kind, width = 280, className }: { kind: IllustrationKind; width?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/illustrations/${kind}.svg`} alt="" aria-hidden="true" width={width} height={Math.round((width * 300) / 420)}
      decoding="async" draggable={false} className={cx("h-auto max-w-full shrink-0 select-none", className)} />
  );
}

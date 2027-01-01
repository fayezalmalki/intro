/**
 * The steps from visitor to first payment, counted in Fathom (site KWRTAILH in
 * app/layout.tsx). Names only: never what was typed, who was shown or who the
 * visitor is. A blocked or missing script does nothing.
 */
export type FunnelStep =
  | "Search run" | "Answer shown" | "Nothing found" | "Needs account" | "Free limit reached"
  | "Unlock clicked" | "Full results clicked" | "Ready list opened" | "Pack clicked";

export function track(step: FunnelStep) {
  (window as unknown as { fathom?: { trackEvent?: (name: string) => void } }).fathom?.trackEvent?.(step);
}

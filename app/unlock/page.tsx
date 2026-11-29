import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell, pickLang } from "@/components/site/AuthShell";
import { grantWelcomeCredits } from "@/lib/db/repo";
import { currentAccount } from "@/lib/session";
import { unpackRow } from "@/lib/unlock-row";
import { UnlockOnArrival } from "./UnlockOnArrival";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Unlocking | Intro", robots: { index: false } };

/** Lands here after sign-in when the visitor clicked Unlock while signed out; the unlock runs on arrival. */
export default async function UnlockPage({ searchParams }: { searchParams: Promise<{ row?: string; lang?: string }> }) {
  const sp = await searchParams;
  const lang = pickLang(sp.lang);
  // Signed-out visitors never reach here (middleware sends them to /login).
  // The welcome credits land now rather than after onboarding, so the unlock
  // they clicked pays off first; the grant is once per account either way.
  const account = await currentAccount();
  await grantWelcomeCredits(account.id);
  const row = sp.row ? unpackRow(sp.row) : null;
  if (!row) redirect(`/home?lang=${lang}`);
  return (
    <AuthShell lang={lang} switchHref={`/unlock?${new URLSearchParams({ row: sp.row ?? "", lang: lang === "ar" ? "en" : "ar" })}`}>
      <UnlockOnArrival lang={lang} row={row} />
    </AuthShell>
  );
}

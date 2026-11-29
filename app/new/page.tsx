import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/** The full-list form now lives in /search's "Full list" tab; old links keep working. */
export default async function NewRequestPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  const keep = Object.entries(p).filter(([k, v]) => v && ["q", "lang", "edit", "need", "company"].includes(k)) as [string, string][];
  redirect(`/search?${new URLSearchParams([["mode", "list"], ...keep])}`);
}

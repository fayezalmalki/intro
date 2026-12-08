/**
 * A page from a newer deploy than the scripts the browser can load: a
 * dynamic import or chunk that failed to fetch. One reload fixes it (the 404
 * is not cached, see worker/static-asset.ts), so the error pages reload once
 * on their own. A timestamp in sessionStorage stops a reload loop when the
 * file is really gone.
 */
const STALE = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed/i;
const KEY = "intro:stale-reload";
const WINDOW_MS = 30_000;

export function isStaleBuildError(error: unknown): boolean {
  const e = error as { name?: string; message?: string } | null;
  return Boolean(e && (e.name === "ChunkLoadError" || STALE.test(String(e.message ?? ""))));
}

/** Reloads once for a stale-build error; false when it did not (not stale, or already tried). */
export function reloadOnceForStaleBuild(error: unknown, storage: Pick<Storage, "getItem" | "setItem"> = sessionStorage, reload: () => void = () => location.reload(), now = Date.now()): boolean {
  if (!isStaleBuildError(error)) return false;
  const last = Number(storage.getItem(KEY) ?? 0);
  if (now - last < WINDOW_MS) return false;
  storage.setItem(KEY, String(now));
  reload();
  return true;
}

const IMMUTABLE = "public, max-age=31536000, immutable";

/**
 * A build file under /_next/static. The file names are content hashes, so a
 * hit is cached for a year. A miss is not: just after a deploy the new HTML can
 * reach a visitor before the new files have spread to every edge, and the
 * generated _headers would otherwise cache that 404 for a year too, leaving the
 * page broken on every reload. So a miss is tried once more after a moment,
 * then answered with a 404 the browser must not keep.
 */
export async function staticAsset(request: Request, assets: Fetcher, retryMs = 400): Promise<Response> {
  let res = await assets.fetch(request);
  if (res.status === 404 && retryMs > 0) {
    await new Promise((r) => setTimeout(r, retryMs));
    res = await assets.fetch(request);
  }
  if (res.status === 404) {
    return new Response("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  if (res.ok && res.headers.get("cache-control") !== IMMUTABLE) {
    const copy = new Response(res.body, res);
    copy.headers.set("cache-control", IMMUTABLE);
    return copy;
  }
  return res;
}

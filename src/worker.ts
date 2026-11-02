/**
 * Worker entry point.
 *
 * /api/lead is handled here. Each marketing route is also handled here so the
 * response is that route's prerendered HTML file, never the home page's
 * index.html. html_handling is "none" (see wrangler.jsonc): pretty URLs are
 * not rewritten by the asset layer, this map is the rewrite.
 *
 * Static files (JS, CSS, images) are not listed in run_worker_first, so the
 * asset layer serves them without invoking this script. An extensionless path
 * that is not in PAGE_HTML 404s. not_found_handling is "none", so a miss is
 * never filled with index.html.
 *
 * The lead-handling logic itself lives in server/lead.ts, written against
 * plain Request/Response so it does not care which runtime adapter calls it.
 */
import { handleLead, type LeadEnv } from "../server/lead"

interface Fetcher {
  fetch(request: Request): Promise<Response>
}

interface Env extends LeadEnv {
  ASSETS: Fetcher
}

interface ExecutionContext {
  waitUntil(p: Promise<unknown>): void
}

/** Pretty path → the prerendered file in dist/. Keep in step with scripts/prerender.mjs. */
const PAGE_HTML: Record<string, string> = {
  "/": "/index.html",
  "/how-it-works": "/how-it-works.html",
  "/audits": "/audits.html",
  "/privacy": "/privacy.html",
  "/terms": "/terms.html",
}

function pageFile(pathname: string): string | undefined {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname
  return PAGE_HTML[path]
}

/**
 * Per-isolate token bucket. This is a speed bump, not the control: isolates
 * are short-lived and per-colo, so a determined caller routed through
 * several colos gets a fresh bucket each time. The real limit belongs on a
 * Cloudflare WAF Rate Limiting Rule for /api/lead. This just blunts the
 * cheapest abuse before it reaches Airtable and burns quota.
 */
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 30
const hits = new Map<string, { count: number; resetAt: number }>()

function rateLimited(ip: string, now: number): boolean {
  const entry = hits.get(ip)
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    if (hits.size > 5000) {
      for (const [key, value] of hits) if (now > value.resetAt) hits.delete(key)
    }
    return false
  }
  entry.count += 1
  return entry.count > MAX_PER_WINDOW
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === "/api/lead") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "method not allowed" }), {
          status: 405,
          headers: { "content-type": "application/json", allow: "POST" },
        })
      }

      const ip = request.headers.get("cf-connecting-ip") ?? "unknown"
      if (rateLimited(ip, Date.now())) {
        return new Response(JSON.stringify({ error: "rate limited" }), {
          status: 429,
          headers: { "content-type": "application/json", "retry-after": "60" },
        })
      }

      return handleLead(request, env, ctx)
    }

    const file = pageFile(url.pathname)
    if (file) {
      const assetUrl = new URL(file, url.origin)
      return env.ASSETS.fetch(
        new Request(assetUrl, {
          method: request.method,
          headers: request.headers,
        })
      )
    }

    // Extensionless paths that are not pages (and any other miss that reached
    // the script) must not fall through to index.html.
    const last = url.pathname.split("/").pop() ?? ""
    if (!last.includes(".")) {
      return new Response("Not found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" },
      })
    }

    return env.ASSETS.fetch(request)
  },
}

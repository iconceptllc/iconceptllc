// POST /api/revalidate — called by WordPress when a post is published, updated, unpublished or deleted.
// Authenticated with an HMAC-SHA256 signature of the raw body (header X-iConcept-Signature: sha256=<hex>)
// using REVALIDATE_SECRET, plus a timestamp to refuse replays older than 5 minutes.
// Body: {"event":"publish"|"update"|"unpublish"|"delete","slug":"post-slug","timestamp":1700000000}
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { safeEqual, secret, sign } from "@/lib/cms/secret";
import { WP_TAG } from "@/lib/wordpress";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
const EVENTS = new Set(["publish", "update", "unpublish", "delete"]);

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`reval:${ip}`, 60, 60_000).ok) return NextResponse.json({ error: "rate limited" }, { status: 429 });
  const key = secret("REVALIDATE_SECRET");
  if (!key) return NextResponse.json({ error: "not configured" }, { status: 404 });
  const raw = await req.text();
  if (raw.length > 4096) return NextResponse.json({ error: "too large" }, { status: 413 });
  const sig = (req.headers.get("x-iconcept-signature") ?? "").replace(/^sha256=/, "");
  if (!safeEqual(sig, sign(raw, key))) return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  let body: { event?: unknown; slug?: unknown; timestamp?: unknown };
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "malformed JSON" }, { status: 400 }); }
  const ts = Number(body.timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return NextResponse.json({ error: "stale or missing timestamp" }, { status: 401 });
  if (typeof body.event !== "string" || !EVENTS.has(body.event)) return NextResponse.json({ error: "unknown event" }, { status: 400 });
  const slug = typeof body.slug === "string" && /^[a-z0-9-]{1,200}$/.test(body.slug) ? body.slug : null;

  // Every published-content fetch carries WP_TAG (lists, articles, search, sitemap). "max" marks it stale
  // (stale-while-revalidate): the next visitor still gets the current page while a fresh one is built, and if
  // WordPress fails during that rebuild the last good page stays. Expiring it outright would turn a brief
  // WordPress hiccup during publishing into an error page.
  revalidateTag(WP_TAG, "max");
  return NextResponse.json({ revalidated: true, event: body.event, slug }, { headers: { "Cache-Control": "no-store" } });
}

// The visitor's IP address for rate limiting. Never trust the first X-Forwarded-For value: a client can write
// anything there. Each host sets one header that the client cannot forge:
//   Vercel             → x-real-ip (Vercel overwrites it)
//   Cloudflare Workers → cf-connecting-ip (set by Cloudflare)
// IP_HEADER overrides the choice (e.g. "cf-connecting-ip" when another proxy sits in front). Elsewhere the
// right-most X-Forwarded-For entry is used: it is the one added by the nearest proxy, not by the client.
import type { NextRequest } from "next/server";

export function clientIp(req: NextRequest): string {
  const h = req.headers;
  const configured = process.env.IP_HEADER?.toLowerCase();
  if (configured && h.get(configured)) return h.get(configured)!.trim();
  if (process.env.VERCEL && h.get("x-real-ip")) return h.get("x-real-ip")!.trim();
  if (h.get("cf-connecting-ip") && !process.env.VERCEL) return h.get("cf-connecting-ip")!.trim();
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",").map((s) => s.trim()).filter(Boolean).pop() ?? "unknown";
  return "local";
}

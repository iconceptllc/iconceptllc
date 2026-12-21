// GET /api/preview?secret=…&slug=… — enables Next.js Draft Mode for one blog post, then redirects to it.
// Configure WordPress to open this URL for "Preview" (see docs/cms-and-enquiries.md). Draft Mode sets a
// signed, HttpOnly cookie; pages rendered with it are never cached and carry noindex.
import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { safeEqual, secret } from "@/lib/cms/secret";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`preview:${ip}`, 20, 60_000).ok) return new NextResponse("Too many requests", { status: 429 });
  const key = secret("PREVIEW_SECRET");
  if (!key) return new NextResponse("Preview is not configured", { status: 404 });
  const given = req.nextUrl.searchParams.get("secret") ?? "";
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  if (!safeEqual(given, key)) return new NextResponse("Invalid preview link", { status: 401 });
  if (!/^[a-z0-9-]{1,200}$/.test(slug)) return new NextResponse("Invalid slug", { status: 400 });
  (await draftMode()).enable();
  // Relative redirect to our own path only (never an open redirect).
  return new NextResponse(null, { status: 307, headers: { Location: `/blog/${slug}`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

// GET /api/preview/exit?slug=… — turns Draft Mode off and returns to the published page.
import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  (await draftMode()).disable();
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  const to = /^[a-z0-9-]{1,200}$/.test(slug) ? `/blog/${slug}` : "/blog";
  return new NextResponse(null, { status: 307, headers: { Location: to, "Cache-Control": "no-store" } });
}

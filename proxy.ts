// Runs only for /qa-test/* (see matcher): those deliberately failing routes answer a plain 404, for page and
// client-navigation requests alike, unless ENABLE_QA_ROUTES=1 locally. No other request passes through here.
import { NextResponse, type NextRequest } from "next/server";

export function proxy(_req: NextRequest) {
  void _req;
  if (process.env.ENABLE_QA_ROUTES === "1" && !process.env.VERCEL) return NextResponse.next();
  return new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex", "Content-Type": "text/plain" } });
}

export const config = { matcher: ["/qa-test/:path*"] };

// Test-only routes that fail on purpose (E4), to check the branded error pages and HTTP 500 locally.
// They exist only when ENABLE_QA_ROUTES=1 at runtime; everywhere else (including every Vercel deployment)
// they are a plain 404, carry noindex and are never linked or listed in the sitemap.
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function QaTest({ params }: { params: Promise<{ kind: string }> }) {
  if (process.env.ENABLE_QA_ROUTES !== "1" || process.env.VERCEL) notFound();
  const { kind } = await params;
  if (kind === "throw") throw new Error("Deliberate render error (qa-test)");
  if (kind === "loader") {
    // a data loader that fails the way a broken CMS response would
    await Promise.reject(new Error("Deliberate data-loader failure (qa-test)"));
  }
  notFound();
}

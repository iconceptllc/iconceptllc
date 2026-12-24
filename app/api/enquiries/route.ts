// POST /api/enquiries. Production (ENQUIRY_BACKEND=email): validated, bot-checked, emailed, never stored.
//   201 sent (or stored by the local mock)   200 duplicate of a stored mock submission
//   400/422 invalid    403 cross-origin or bot check failed    413 too large    415 not JSON
//   429 rate limited (Retry-After)    502 the email was not accepted (nothing delivered; safe to retry)
//   503 no backend configured, or the local mock store failed
import { NextResponse, type NextRequest } from "next/server";
import { parseEnquiry, type EnquiryResult } from "@/lib/enquiry/schema";
import { backend, referenceFor, type StoredEnquiry } from "@/lib/enquiry/store";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/security/client-ip";
import { verifyTurnstile } from "@/lib/enquiry/turnstile";

export const dynamic = "force-dynamic";

const json = (body: EnquiryResult, status: number, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Email mode: submissions sent or being sent by this server instance. Holds IDs only, no personal data. */
const delivered = new Map<string, Promise<void>>();

export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ status: "invalid", error: "Send JSON." }, 415);
  }
  // Same-origin only: browsers send Origin on POST; reject other sites' pages posting here.
  // Compared with the Host header (what the browser actually addressed), not nextUrl, which can differ behind proxies.
  const origin = req.headers.get("origin");
  let originHost: string | null = null;
  try { originHost = origin ? new URL(origin).host : null; } catch { originHost = "invalid"; }
  if (originHost && originHost !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return json({ status: "invalid", error: "Cross-origin request refused." }, 403);

  const ip = clientIp(req);
  const rl = rateLimit(`enq:${ip}`, Number(process.env.ENQUIRY_RATE_LIMIT ?? 5), 10 * 60_000);
  if (!rl.ok) return json({ status: "rate_limited", retryAfter: rl.retryAfter }, 429, { "Retry-After": String(rl.retryAfter) });

  const raw = await req.text();
  if (raw.length > 20_000) return json({ status: "invalid", error: "Enquiry is too long." }, 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json({ status: "invalid", error: "Malformed JSON." }, 400); }

  const parsed = parseEnquiry(body);
  if (!parsed.ok) return json({ status: "invalid", error: parsed.error, fields: parsed.fields }, parsed.status);
  const { website, turnstileToken, ...enquiry } = parsed.value;

  const be = backend();
  if (!be) return json({ status: "unavailable", error: "Online enquiries are not connected yet. Please email or call us." }, 503);

  const reference = referenceFor(enquiry.submissionId);
  // Honeypot filled: answer like a success so bots learn nothing, but store and notify nothing.
  if (website) return json({ status: "stored", submissionId: enquiry.submissionId, reference, notified: true, duplicate: false }, 201);

  const human = await verifyTurnstile(turnstileToken, ip, enquiry.submissionId);
  if (!human.ok) {
    console.warn("[enquiries] bot check", human.reason, reference);
    return json({ status: "verify_failed", error: "We couldn't confirm the enquiry came from a person. Please try again." }, human.reason === "unreachable" ? 503 : 403);
  }

  const record: StoredEnquiry = { ...enquiry, reference, receivedAt: new Date().toISOString(), notifiedAt: null };
  if (!be.store) {
    // Email only: success means the email service accepted the message. Repeats of the same submission are ignored
    // while this server instance is alive; across instances the shared reference in the subject shows a repeat.
    if (!delivered.has(enquiry.submissionId)) {
      const sending = be.notifier.notify(record);
      delivered.set(enquiry.submissionId, sending);
      if (delivered.size > 500) delivered.delete(delivered.keys().next().value!);
    }
    try {
      await delivered.get(enquiry.submissionId);
    } catch (e) {
      delivered.delete(enquiry.submissionId);
      console.error("[enquiries] email failed", reference, (e as Error).message);
      return json({ status: "failed", error: "Your enquiry wasn't sent. Please try again." }, 502);
    }
    return json({ status: "stored", submissionId: enquiry.submissionId, reference, notified: true, duplicate: false }, 201);
  }

  let result;
  try {
    result = await be.store.insert(record);
  } catch (e) {
    console.error("[enquiries] store failed", (e as Error).message);
    return json({ status: "unavailable", error: "We couldn't save your enquiry. Nothing was sent." }, 503);
  }
  if (!result.inserted) {
    return json({ status: "stored", submissionId: enquiry.submissionId, reference: result.record.reference, notified: !!result.record.notifiedAt, duplicate: true }, 200);
  }
  let notified = false;
  try {
    await be.notifier.notify(result.record);
    await be.store.markNotified(enquiry.submissionId, new Date().toISOString());
    notified = true;
  } catch (e) {
    // Saved; the notification is retried from the store by the production backend (see docs/cms-and-enquiries.md).
    console.error("[enquiries] notify failed", reference, (e as Error).message);
  }
  return json({ status: "stored", submissionId: enquiry.submissionId, reference, notified, duplicate: false }, 201);
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}

"use client";
// Browser side of the enquiry contract: one POST with a timeout, every outcome mapped to a UI state.
// The same submissionId is reused for every retry of one enquiry, so a retry after a timeout (when the
// first request may in fact have been stored) can never create a duplicate.
import type { EnquiryInput, EnquiryResult, FieldErrors } from "@/lib/enquiry/schema";

export type Outcome =
  | { kind: "stored"; reference: string; notified: boolean; duplicate: boolean }
  | { kind: "invalid"; fields?: FieldErrors; error: string }
  | { kind: "offline" }
  | { kind: "timeout" }
  | { kind: "rate_limited"; retryAfter: number }
  | { kind: "unavailable"; error: string }
  | { kind: "verify" }
  | { kind: "server" };

/** Review-only switch for the failure states (?simulate=fail|timeout|offline|unavailable|ratelimit). Local and preview builds only. */
function simulated(): Outcome | null {
  if (typeof window === "undefined" || process.env.NEXT_PUBLIC_ALLOW_SIMULATE !== "1") return null;
  const m = new URLSearchParams(window.location.search).get("simulate");
  return m === "fail" ? { kind: "server" } : m === "timeout" ? { kind: "timeout" } : m === "offline" ? { kind: "offline" }
    : m === "unavailable" ? { kind: "unavailable", error: "Simulated" } : m === "ratelimit" ? { kind: "rate_limited", retryAfter: 60 } : null;
}

export async function postEnquiry(payload: EnquiryInput, timeoutMs = 15_000): Promise<Outcome> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { kind: "offline" };
  const sim = simulated();
  if (sim) { await new Promise((r) => setTimeout(r, sim.kind === "timeout" ? 3000 : 700)); return sim; }
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal });
    let body: EnquiryResult | null = null;
    try { body = (await res.json()) as EnquiryResult; } catch { /* non-JSON error page */ }
    if (body?.status === "stored") return { kind: "stored", reference: body.reference, notified: body.notified, duplicate: body.duplicate };
    if (body?.status === "invalid") return { kind: "invalid", fields: body.fields, error: body.error };
    if (body?.status === "rate_limited") return { kind: "rate_limited", retryAfter: body.retryAfter };
    if (body?.status === "unavailable") return { kind: "unavailable", error: body.error };
    if (body?.status === "verify_failed") return { kind: "verify" };
    return { kind: "server" };
  } catch (e) {
    if ((e as Error).name === "AbortError") return { kind: "timeout" };
    return typeof navigator !== "undefined" && navigator.onLine === false ? { kind: "offline" } : { kind: "server" };
  } finally {
    window.clearTimeout(t);
  }
}

/** True when the forms hand the enquiry to the visitor's own email app instead of sending it (see next.config.ts). */
export const EMAIL_APP_MODE = process.env.NEXT_PUBLIC_ENQUIRY_MODE === "email-app";

/** Plain-text email body for an enquiry, one labelled line per field that has a value. */
export function enquiryBody(rows: [string, string | undefined][], text: string) {
  return [...rows.filter(([, x]) => x && x.trim()).map(([k, x]) => `${k}: ${x!.trim()}`), "", text.trim()].join("\n");
}

/** Hands a mailto: link to the browser, which opens the visitor's email app. */
export function openEmailApp(href: string) {
  window.location.assign(href);
}

/** "Email us instead" link that carries what the visitor already typed, so nothing has to be written twice. */
export function mailtoFallback(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.slice(0, 1800))}`;
}

/** sessionStorage draft with an expiry. Never contains consent; cleared on success or on request. */
export const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
export function readDraft<T>(key: string): { value: T; submissionId?: string } | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(key) || "null") as { value: T; savedAt: number; submissionId?: string } | null;
    if (!d) return null;
    if (Date.now() - d.savedAt > DRAFT_TTL_MS) { sessionStorage.removeItem(key); return null; }
    return { value: d.value, submissionId: d.submissionId };
  } catch { return null; }
}
export function writeDraft<T>(key: string, value: T, submissionId?: string) {
  try { sessionStorage.setItem(key, JSON.stringify({ value, savedAt: Date.now(), submissionId })); } catch {}
}
export function clearDraft(key: string) {
  try { sessionStorage.removeItem(key); } catch {}
}

export const FAIL_COPY: Record<"offline" | "timeout" | "server" | "unavailable" | "rate_limited" | "verify", string> = {
  offline: "You seem to be offline, so the enquiry wasn't sent. Your details are still here; send again when you're back online.",
  timeout: "This is taking longer than it should, so we stopped waiting. Your details are still here. Trying again is fine: both copies would carry the same reference.",
  server: "Something went wrong on our side and the enquiry wasn't sent. Your details are still here.",
  unavailable: "Online enquiries aren't available right now, so nothing was sent. Your details are still here; please email or call us instead.",
  verify: "We couldn't confirm the enquiry came from a person, so it wasn't sent. Your details are still here; please try again.",
  rate_limited: "We've received several enquiries from this connection in a short time. Please wait a few minutes and try again, or email us.",
};

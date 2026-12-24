// Enquiry contract shared by the browser (inline validation) and the server (authoritative validation).
// Minimal personal data: name, email and the project description are required; company and phone are optional.
// Consent is never preselected and is required.

export type EnquiryKind = "enquiry" | "brief";

export type EnquiryInput = {
  submissionId: string; // UUID generated in the browser once per enquiry; the idempotency key
  kind: EnquiryKind;
  name: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  message: string;
  consent: boolean;
  source: string; // page title or section the enquiry came from
  page: string; // path only, never a full URL with query string
  brief?: { goal: string; services: string[]; timeline: string; budget: string };
  /** Honeypot: real visitors never see or fill it. */
  website?: string;
  /** Cloudflare Turnstile token (checked on the server, never stored or emailed). */
  turnstileToken?: string;
};

export type FieldErrors = Partial<Record<"name" | "email" | "phone" | "message" | "consent" | "service", string>>;

export const LIMITS = { name: 120, email: 254, company: 160, phone: 30, service: 120, message: 5000, source: 160, page: 300 } as const;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
// WHATWG email syntax (what <input type=email> accepts): no spaces, quotes, commas or angle brackets, so the
// address can never carry extra recipients or headers into the notification email.
const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;

export function validateFields(v: Pick<EnquiryInput, "name" | "email" | "phone" | "message" | "consent">): FieldErrors {
  const e: FieldErrors = {};
  if (!v.name.trim()) e.name = "Enter your name.";
  else if (v.name.length > LIMITS.name) e.name = `Use ${LIMITS.name} characters or fewer.`;
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!EMAIL.test(v.email.trim()) || v.email.length > LIMITS.email) e.email = "Enter an email address like name@company.com.";
  if (v.phone.trim() && !PHONE.test(v.phone.trim())) e.phone = "Use digits only, with an optional + and country code.";
  if (v.message.trim().length < 10) e.message = "Describe the project in a sentence or two (10 characters or more).";
  else if (v.message.length > LIMITS.message) e.message = `Use ${LIMITS.message} characters or fewer.`;
  if (!v.consent) e.consent = "Confirm that we may use these details to reply.";
  return e;
}

// Control characters are removed (line breaks and tabs are kept only where multi-line text is expected).
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u2028\u2029]/g;
const str = (x: unknown, max: number) => (typeof x === "string" ? x.replace(CTRL, "").replace(/[\r\n\t]+/g, " ").slice(0, max) : "");
const text = (x: unknown, max: number) => (typeof x === "string" ? x.replace(CTRL, "").replace(/\r\n?/g, "\n").slice(0, max) : "");
const strList = (x: unknown, maxItems: number, max: number) => (Array.isArray(x) ? x.filter((i) => typeof i === "string").slice(0, maxItems).map((i) => (i as string).slice(0, max)) : []);

export type Parsed = { ok: true; value: EnquiryInput } | { ok: false; status: 400 | 422; error: string; fields?: FieldErrors };

/** Server-side parse: unknown JSON in, a typed enquiry or a precise error out. Unknown keys are dropped. */
export function parseEnquiry(body: unknown): Parsed {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, status: 400, error: "Expected a JSON object." };
  const b = body as Record<string, unknown>;
  const submissionId = str(b.submissionId, 64);
  if (!UUID.test(submissionId)) return { ok: false, status: 400, error: "Missing or invalid submissionId." };
  const kind: EnquiryKind = b.kind === "brief" ? "brief" : "enquiry";
  const page = str(b.page, LIMITS.page);
  const v: EnquiryInput = {
    submissionId, kind,
    name: str(b.name, LIMITS.name + 1).trim(),
    email: str(b.email, LIMITS.email + 1).trim(),
    company: str(b.company, LIMITS.company).trim(),
    phone: str(b.phone, LIMITS.phone + 1).trim(),
    service: str(b.service, LIMITS.service).trim(),
    message: text(b.message, LIMITS.message + 1).trim(),
    consent: b.consent === true,
    source: str(b.source, LIMITS.source).trim(),
    page: page.startsWith("/") ? page.split(/[?#]/)[0] : "",
    website: str(b.website, 200),
    turnstileToken: str(b.turnstileToken, 2048) || undefined,
  };
  if (kind === "brief" && b.brief && typeof b.brief === "object") {
    const r = b.brief as Record<string, unknown>;
    v.brief = { goal: str(r.goal, 120), services: strList(r.services, 40, 120), timeline: str(r.timeline, 60), budget: str(r.budget, 60) };
  }
  const fields = validateFields(v);
  if (Object.keys(fields).length) return { ok: false, status: 422, error: "Some fields need attention.", fields };
  return { ok: true, value: v };
}

/** Browser: a new idempotency key (crypto.randomUUID needs a secure context: https or localhost). */
export function newSubmissionId(): string {
  return globalThis.crypto.randomUUID();
}

/** Response contract of POST /api/enquiries. */
export type EnquiryResult =
  /** Accepted: emailed to the team (production) or written to the local mock store. */
  | { status: "stored"; submissionId: string; reference: string; notified: boolean; duplicate: boolean }
  | { status: "invalid"; error: string; fields?: FieldErrors }
  | { status: "rate_limited"; retryAfter: number }
  /** Bot check failed or was missing; the visitor can try again. */
  | { status: "verify_failed"; error: string }
  | { status: "unavailable"; error: string }
  /** The email was not accepted; nothing was delivered and trying again makes sense. */
  | { status: "failed"; error: string };

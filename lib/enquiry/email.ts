// Email-only delivery (owner decision 2026-12-21: enquiries arrive by email, nothing is stored on the website).
// Uses the EmailJS account and template the previous contact form used, but from the server, so the private key and
// template never reach the browser. Needs "Allow EmailJS API for non-browser applications" in the EmailJS account.
import "server-only";
import type { Notifier, StoredEnquiry } from "./store";

const ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
const clean = (s: string) => s.replace(/[\r\n]+/g, " ").trim(); // values used in the subject or address fields

export class EmailNotifier implements Notifier {
  constructor(private cfg: { service: string; template: string; publicKey: string; privateKey: string; endpoint: string }) {}

  async notify(e: StoredEnquiry) {
    const lines = [
      e.message, "", "---",
      `Reference: ${e.reference}`, `Name: ${e.name}`, `Email: ${e.email}`,
      ...(e.company ? [`Company: ${e.company}`] : []), ...(e.phone ? [`Phone / WhatsApp: ${e.phone}`] : []), ...(e.service ? [`Service: ${e.service}`] : []),
      ...(e.brief ? [`Goal: ${e.brief.goal}`, `Services: ${e.brief.services.join(", ")}`, `Timing: ${e.brief.timeline}`, ...(e.brief.budget ? [`Budget: ${e.brief.budget}`] : [])] : []),
      `Sent from: ${e.page}${e.source ? ` (${e.source})` : ""}`,
    ];
    const res = await fetch(this.cfg.endpoint, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10_000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: this.cfg.service, template_id: this.cfg.template, user_id: this.cfg.publicKey, accessToken: this.cfg.privateKey,
        // Same field names as the existing template.
        template_params: { from_name: clean(e.name), from_email: clean(e.email), subject: clean(`${e.kind === "brief" ? "Project brief" : "Website enquiry"} ${e.reference}${e.company ? ` - ${e.company}` : ""}`), message: lines.join("\n") },
      }),
    });
    if (!res.ok) throw new Error(`Email service answered ${res.status}`);
  }
}

/** Null until every setting is present: the form then offers email, phone and WhatsApp instead of failing silently. */
export function emailNotifier(): EmailNotifier | null {
  const { EMAILJS_SERVICE_ID: service, EMAILJS_TEMPLATE_ID: template, EMAILJS_PUBLIC_KEY: publicKey, EMAILJS_PRIVATE_KEY: privateKey } = process.env;
  if (!service || !template || !publicKey || !privateKey) return null;
  // Local tests point this at a fake server (only with ALLOW_TEST_ENDPOINTS=1, never set in production).
  const endpoint = (process.env.ALLOW_TEST_ENDPOINTS === "1" && process.env.EMAILJS_TEST_ENDPOINT) || ENDPOINT;
  return new EmailNotifier({ service, template, publicKey, privateKey, endpoint });
}

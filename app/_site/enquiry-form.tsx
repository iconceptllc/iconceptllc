"use client";
// Shared enquiry form (contact page + quick enquiry panel). Posts to /api/enquiries (store first, notify second;
// a mock backend locally). Validation runs on blur and on submit; an error summary lists problems and links to
// each field; every failure keeps the visitor's input; success moves focus to the confirmation.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { ServiceOption } from "./enquiry";
import { business } from "./business";
import { FormNotice } from "./form-notice";
import { validateFields, newSubmissionId } from "@/lib/enquiry/schema";
import { postEnquiry, readDraft, writeDraft, clearDraft, mailtoFallback, enquiryBody, openEmailApp, EMAIL_APP_MODE, FAIL_COPY, type Outcome } from "./submit";
import { EmailAppHandoff } from "./email-app-handoff";
import { useTurnstile } from "./turnstile";

// The draft survives closing the panel, moving between pages and a failed send. sessionStorage only: it
// never leaves this browser tab, expires after 24 hours, and is cleared once the enquiry is stored.
const DRAFT = "iconcept:enquiry-draft";
type Failure = keyof typeof FAIL_COPY;

type Values = { name: string; company: string; email: string; phone: string; service: string; message: string; consent: boolean };
const LABEL: Record<keyof Values, string> = { name: "Name", company: "Company", email: "Email", phone: "Phone or WhatsApp", service: "Service of interest", message: "Project description", consent: "Privacy acknowledgement" };

export const validate = (v: Values) => validateFields(v) as Partial<Record<keyof Values, string>>;

export function EnquiryForm({ idPrefix, options, defaultService = "", context, source, compact, onDone }: {
  idPrefix: string; options: ServiceOption[]; defaultService?: string; context?: string; source?: string; compact?: boolean; onDone?: () => void;
}) {
  const [v, setV] = useState<Values>({ name: "", company: "", email: "", phone: "", service: defaultService, message: "", consent: false });
  const [failure, setFailure] = useState<Failure | null>(null);
  const [slow, setSlow] = useState(false);
  const [receipt, setReceipt] = useState<Extract<Outcome, { kind: "stored" }> | null>(null);
  const failRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const sid = useRef<string | null>(null); // one idempotency key per enquiry, reused for every retry
  const path = usePathname();
  const bot = useTurnstile();
  // restore a draft once, after hydration (keeps the server HTML identical)
  useEffect(() => {
    const d = readDraft<Partial<Values>>(DRAFT);
    if (d) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off restore from sessionStorage after hydration
      setV((o) => ({ ...o, ...d.value, service: defaultService || d.value.service || "", consent: false }));
      sid.current = d.submissionId ?? null;
    }
    restored.current = true;
  }, [defaultService]);
  useEffect(() => {
    if (!restored.current) return;
    const { consent: _c, ...draft } = v; void _c;
    if (Object.values(draft).some((x) => x && x !== defaultService)) writeDraft(DRAFT, draft, sid.current ?? undefined);
  }, [v, defaultService]);
  useEffect(() => { if (failure) failRef.current?.focus(); }, [failure]);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "handed-off">("idle");
  const [showSummary, setShowSummary] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const errors = validate(v);
  const errorKeys = Object.keys(errors) as (keyof Values)[];
  const id = (f: string) => `${idPrefix}-${f}`;
  const show = (f: keyof Values) => (touched[f] ? errors[f] : undefined);
  const bind = (f: Exclude<keyof Values, "consent">) => ({
    id: id(f), name: f, value: v[f],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV((o) => ({ ...o, [f]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
    "aria-invalid": show(f) ? true : undefined,
    "aria-describedby": show(f) ? id(`${f}-err`) : undefined,
  });
  useEffect(() => { if (showSummary) summaryRef.current?.focus(); }, [showSummary]);
  useEffect(() => { if (state === "sent") { doneRef.current?.focus(); clearDraft(DRAFT); sid.current = null; } }, [state]);
  const clearForm = () => { clearDraft(DRAFT); sid.current = null; setV({ name: "", company: "", email: "", phone: "", service: defaultService, message: "", consent: false }); setTouched({}); setFailure(null); setShowSummary(false); };
  const selected = options.flatMap((g) => g.items).find((x) => x.value === v.service)?.label;
  const emailHref = () => mailtoFallback(business.email, `Project enquiry${v.company.trim() ? ` from ${v.company.trim()}` : ""}`,
    enquiryBody([["Name", v.name], ["Company", v.company], ["Email", v.email], ["Phone/WhatsApp", v.phone], ["Service", selected], ["Page", path]], v.message));

  if (state === "handed-off") return <EmailAppHandoff href={emailHref()} onBack={() => setState("idle")} />;

  if (state === "sent") return (
    <div className="ui-success" role="status">
      <h3 ref={doneRef} tabIndex={-1} className="ui-success-title">Thank you, {v.name.trim().split(" ")[0]}. We&rsquo;ve received your enquiry.</h3>
      <dl className="ui-summary">
        <div><dt>Service</dt><dd>{selected ?? "Not sure yet"}</dd></div>
        <div><dt>Reply to</dt><dd>{v.email}{v.phone ? ` · ${v.phone}` : ""}</dd></div>
        {receipt && <div><dt>Reference</dt><dd>{receipt.reference}</dd></div>}
      </dl>
      <p>{process.env.NEXT_PUBLIC_ENQUIRY_DEMO === "1" ? "This was a demo: nothing was sent to the team." : receipt?.notified === false ? "It's saved safely; the team notification is delayed, so a reply may take a little longer than usual." : "The right team will reply by email, usually within one working day."}</p>
      <div className="ui-form-foot">
        {onDone && <button type="button" className="ui-btn ui-btn-primary" onClick={onDone}>Close</button>}
        <button type="button" className="ui-btn" onClick={() => { setState("idle"); setShowSummary(false); setReceipt(null); clearForm(); }}>Send another enquiry</button>
      </div>
    </div>
  );

  return (
    <form className="ui-form" data-compact={compact ? "true" : undefined} noValidate aria-busy={state === "sending"} onFocus={bot.start}
      onSubmit={(e) => {
        e.preventDefault();
        setTouched({ name: true, email: true, phone: true, message: true, consent: true });
        if (errorKeys.length) { setShowSummary(false); requestAnimationFrame(() => setShowSummary(true)); return; }
        setShowSummary(false); setFailure(null); setSlow(false);
        if (EMAIL_APP_MODE) { writeDraft(DRAFT, { ...v, consent: undefined }); openEmailApp(emailHref()); setState("handed-off"); return; }
        if (typeof navigator !== "undefined" && navigator.onLine === false) { setFailure("offline"); return; }
        sid.current ??= newSubmissionId();
        writeDraft(DRAFT, { ...v, consent: undefined }, sid.current);
        setState("sending");
        const slowT = window.setTimeout(() => setSlow(true), 2500);
        const id0 = sid.current;
        void bot.getToken().then((turnstileToken) => postEnquiry({ turnstileToken, submissionId: id0, kind: "enquiry", name: v.name, email: v.email, company: v.company, phone: v.phone, service: v.service, message: v.message, consent: v.consent, source: [source, context].filter(Boolean).join(" · "), page: path })).then((r) => {
          window.clearTimeout(slowT); setSlow(false); bot.reset();
          if (r.kind === "stored") { setReceipt(r); setState("sent"); return; }
          setState("idle");
          if (r.kind === "invalid" && r.fields && Object.keys(r.fields).length) { setTouched({ name: true, email: true, phone: true, message: true, consent: true }); setShowSummary(false); requestAnimationFrame(() => setShowSummary(true)); return; }
          setFailure(r.kind === "invalid" ? "server" : r.kind);
        });
      }}>
      <FormNotice />
      {failure && (
        <div ref={failRef} tabIndex={-1} className="ui-error-summary ui-send-failed ui-field-wide" role="alert" aria-labelledby={id("fail-h")}>
          <p id={id("fail-h")}><b>Your enquiry wasn&rsquo;t sent</b></p>
          <p>{FAIL_COPY[failure]}</p>
          <div className="ui-form-foot">
            {failure !== "unavailable" && failure !== "rate_limited" && <button type="submit" className="ui-btn ui-btn-primary">Try again</button>}
            <a className="ui-btn" href={emailHref()}>Email us instead</a>
          </div>
        </div>
      )}
      {showSummary && errorKeys.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} className="ui-error-summary ui-field-wide" role="alert" aria-labelledby={id("sum-h")}>
          <p id={id("sum-h")}><b>{errorKeys.length === 1 ? "One thing needs fixing" : `${errorKeys.length} things need fixing`}</b></p>
          <ul>{errorKeys.map((k) => <li key={k}><a href={`#${id(k)}`} onClick={(e) => { e.preventDefault(); document.getElementById(id(k))?.focus(); }}>{LABEL[k]}: {errors[k]}</a></li>)}</ul>
        </div>
      )}
      <p className="ui-field-wide ui-hint">Fields marked <span aria-hidden="true">*</span><span className="visually-hidden">with an asterisk</span> are required.</p>
      <div className="ui-field"><label htmlFor={id("name")} className="ui-label">Name <span aria-hidden="true">*</span></label><input className="ui-input" autoComplete="name" required {...bind("name")} />{show("name") && <p id={id("name-err")} className="ui-error">{errors.name}</p>}</div>
      <div className="ui-field"><label htmlFor={id("company")} className="ui-label">Company <span className="ui-optional">(optional)</span></label><input className="ui-input" autoComplete="organization" {...bind("company")} /></div>
      <div className="ui-field"><label htmlFor={id("email")} className="ui-label">Email <span aria-hidden="true">*</span></label><input className="ui-input" type="email" inputMode="email" autoComplete="email" required {...bind("email")} />{show("email") && <p id={id("email-err")} className="ui-error">{errors.email}</p>}</div>
      <div className="ui-field"><label htmlFor={id("phone")} className="ui-label">Phone or WhatsApp <span className="ui-optional">(optional)</span></label><input className="ui-input" type="tel" inputMode="tel" autoComplete="tel" placeholder="+971 …" {...bind("phone")} />{show("phone") && <p id={id("phone-err")} className="ui-error">{errors.phone}</p>}</div>
      <div className="ui-field ui-field-wide"><label htmlFor={id("service")} className="ui-label">Service of interest <span className="ui-optional">(optional)</span></label>
        <select className="ui-input" {...bind("service")}>
          <option value="">Not sure yet</option>
          {options.map((g) => <optgroup key={g.group} label={g.group}>{g.items.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</optgroup>)}
        </select>
      </div>
      <div className="ui-field ui-field-wide"><label htmlFor={id("message")} className="ui-label">What would you like to achieve? <span aria-hidden="true">*</span></label><textarea className="ui-input" rows={compact ? 4 : 5} required placeholder="Goals, timing, markets, links…" {...bind("message")} />{show("message") && <p id={id("message-err")} className="ui-error">{errors.message}</p>}</div>
      <div className="ui-field ui-field-wide">
        <label className="ui-check"><input id={id("consent")} type="checkbox" checked={v.consent} onChange={(e) => setV((o) => ({ ...o, consent: e.target.checked }))} onBlur={() => setTouched((t) => ({ ...t, consent: true }))} aria-invalid={show("consent") ? true : undefined} aria-describedby={show("consent") ? id("consent-err") : undefined} /> <span>I agree that iConcept may use these details to reply to my enquiry. <span aria-hidden="true">*</span></span></label>
        {show("consent") && <p id={id("consent-err")} className="ui-error">{errors.consent}</p>}
      </div>
      {bot.el}
      <div className="ui-field-wide ui-form-foot">
        <button type="submit" className="ui-btn ui-btn-primary" disabled={state === "sending"} aria-describedby={slow ? id("slow") : undefined}>{state === "sending" ? "Sending…" : EMAIL_APP_MODE ? "Continue in my email app" : "Send enquiry"}</button>
        <button type="button" className="ui-btn ui-btn-quiet" onClick={clearForm}>Clear form</button>
        <span id={id("slow")} className="ui-hint" role="status">{slow ? "Still sending. Please keep this page open." : ""}</span>
      </div>
    </form>
  );
}

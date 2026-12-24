"use client";
// Shared client pieces. They emit neutral `ui-*` class names; every concept styles them
// in its own CSS module (:global under its root), so behaviour is shared and presentation is not.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { validateFields, newSubmissionId } from "@/lib/enquiry/schema";
import { FormNotice } from "./form-notice";
import { postEnquiry, readDraft, writeDraft, clearDraft, mailtoFallback, enquiryBody, openEmailApp, EMAIL_APP_MODE, FAIL_COPY, type Outcome } from "./submit";
import { EmailAppHandoff } from "./email-app-handoff";
import { useTurnstile } from "./turnstile";
import { business } from "./business";

/* ---------- Search */
export type SearchItem = { title: string; kind: string; href: string; text?: string };
export function SearchClient({ items }: { items: SearchItem[] }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const words = t.split(/\s+/);
    return items
      .map((i) => { const hay = `${i.title} ${i.kind} ${i.text ?? ""}`.toLowerCase(); const score = words.reduce((n, w) => n + (hay.includes(w) ? (i.title.toLowerCase().includes(w) ? 3 : 1) : -99), 0); return { i, score }; })
      .filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 40).map((r) => r.i);
  }, [q, items]);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }, [q]);
  const groups = Array.from(new Set(results.map((r) => r.kind)));
  return (
    <div className="ui-search">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="ui-search-form">
        <label htmlFor="site-q" className="ui-label">Search services, projects, articles and pages</label>
        <input id="site-q" className="ui-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “scan and win”, “CGI” or “AI agent”" autoComplete="off" />
      </form>
      <p className="ui-search-count" aria-live="polite">{q ? `${results.length} result${results.length === 1 ? "" : "s"} for “${q}”` : `Search across ${items.length} pages.`}</p>
      {q && !results.length && (
        <div className="ui-empty"><p><b>No results.</b> Try a shorter word, or browse <Link href="/services">services</Link> and <Link href="/portfolio">work</Link>.</p></div>
      )}
      {groups.map((g) => (
        <section key={g} className="ui-search-group" aria-label={g}>
          <h2 className="ui-search-kind">{g}</h2>
          <ul>{results.filter((r) => r.kind === g).map((r) => <li key={r.href}><Link href={r.href}><b>{r.title}</b>{r.text && <span>{r.text}</span>}</Link></li>)}</ul>
        </section>
      ))}
    </div>
  );
}

/* ---------- Project brief builder: five short steps, then the same /api/enquiries contract as the forms */
const BRIEF_DRAFT = "iconcept:brief-draft";
type Brief = { goal: string; picked: string[]; timeline: string; budget: string; details: string; name: string; email: string; company: string; phone: string };

export function BriefBuilder({ goals, groups }: { goals: { slug: string; name: string }[]; groups: { name: string; services: { name: string }[] }[] }) {
  const blank: Brief = { goal: goals[0].slug, picked: [], timeline: "Not sure yet", budget: "Prefer not to say", details: "", name: "", email: "", company: "", phone: "" };
  const [step, setStep] = useState(0);
  const [b, setB] = useState<Brief>(blank);
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "handed-off">("idle");
  const [failure, setFailure] = useState<keyof typeof FAIL_COPY | null>(null);
  const [receipt, setReceipt] = useState<Extract<Outcome, { kind: "stored" }> | null>(null);
  const sid = useRef<string | null>(null);
  const restored = useRef(false);
  const first = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const failRef = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const bot = useTurnstile();
  const steps = ["Goal", "Services", "Timing", "Details", "Your details", "Review"];
  const set = <K extends keyof Brief>(k: K, val: Brief[K]) => setB((o) => ({ ...o, [k]: val }));
  useEffect(() => {
    const d = readDraft<Brief>(BRIEF_DRAFT);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off restore from sessionStorage after hydration
    if (d) { setB((o) => ({ ...o, ...d.value })); sid.current = d.submissionId ?? null; }
    restored.current = true;
  }, []);
  useEffect(() => { if (restored.current && state !== "sent") writeDraft(BRIEF_DRAFT, b, sid.current ?? undefined); }, [b, state]);
  // Move focus to the question when the step changes (not on first load, which would scroll the page).
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus({ preventScroll: false }); }, [step]);
  useEffect(() => { if (failure) failRef.current?.focus(); }, [failure]);
  useEffect(() => { if (step >= 4) bot.start(); }, [step, bot]);
  const toggle = (x: string) => set("picked", b.picked.includes(x) ? b.picked.filter((y) => y !== x) : [...b.picked, x]);
  const goalName = goals.find((g) => g.slug === b.goal)?.name ?? "";
  const message = [`Goal: ${goalName}`, `Services: ${b.picked.length ? b.picked.join(", ") : "not sure yet"}`, `Timeline: ${b.timeline}`, `Budget: ${b.budget}`, b.details ? `Details: ${b.details}` : ""].filter(Boolean).join("\n");
  const errors = validateFields({ name: b.name, email: b.email, phone: b.phone, message, consent });
  const contactOk = !errors.name && !errors.email && !errors.phone;
  const reset = () => { clearDraft(BRIEF_DRAFT); sid.current = null; setB(blank); setConsent(false); setTouched(false); setFailure(null); setStep(0); };

  const briefHref = () => mailtoFallback(business.email, `Project brief${b.company.trim() ? ` from ${b.company.trim()}` : ""}`,
    enquiryBody([["Name", b.name], ["Company", b.company], ["Email", b.email], ["Phone/WhatsApp", b.phone]], message));

  const submit = async () => {
    setTouched(true);
    if (Object.keys(errors).length) return;
    setFailure(null);
    if (EMAIL_APP_MODE) { writeDraft(BRIEF_DRAFT, b); openEmailApp(briefHref()); setState("handed-off"); return; }
    sid.current ??= newSubmissionId();
    writeDraft(BRIEF_DRAFT, b, sid.current);
    setState("sending");
    const turnstileToken = await bot.getToken();
    const r = await postEnquiry({ turnstileToken, submissionId: sid.current, kind: "brief", name: b.name, email: b.email, company: b.company, phone: b.phone, service: b.picked.join(", ").slice(0, 120), message, consent, source: "Project brief builder", page: path, brief: { goal: goalName, services: b.picked, timeline: b.timeline, budget: b.budget } });
    bot.reset();
    if (r.kind === "stored") { setReceipt(r); setState("sent"); clearDraft(BRIEF_DRAFT); sid.current = null; return; }
    setState("idle");
    setFailure(r.kind === "invalid" ? "server" : r.kind);
  };

  if (state === "handed-off") return <EmailAppHandoff what="brief" href={briefHref()} onBack={() => setState("idle")} />;
  if (state === "sent") return (
    <div className="ui-success" role="status">
      <p className="ui-success-title">Thank you, {b.name.trim().split(" ")[0]}. Your brief is with the team.</p>
      <pre className="ui-pre">{message}</pre>
      {receipt && <p>Reference <b>{receipt.reference}</b>. {process.env.NEXT_PUBLIC_ENQUIRY_DEMO === "1" ? "This was a demo: nothing was sent to the team." : receipt.notified ? "The right team will reply by email, usually within one working day." : "It's saved safely; the team notification is delayed, so a reply may take a little longer."}</p>}
      <button type="button" className="ui-btn" onClick={() => { setState("idle"); reset(); }}>Start a new brief</button>
    </div>
  );
  const err = (f: "name" | "email" | "phone") => (touched && errors[f] ? <p id={`bb-${f}-err`} className="ui-error">{errors[f]}</p> : null);
  return (
    <div className="ui-brief" aria-busy={state === "sending"}>
      <FormNotice />
      <ol className="ui-stepper" aria-label="Progress">
        {steps.map((t, i) => <li key={t} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>{t}</li>)}
      </ol>
      <h2 ref={heading} tabIndex={-1} className="ui-brief-q">
        {["What do you need to achieve?", "Which services might help?", "When would you like to start?", "Anything else we should know?", "Where should we reply?", "Review and send your brief"][step]}
      </h2>
      {step === 0 && <fieldset className="ui-options"><legend className="visually-hidden">Goal</legend>{goals.map((g) => <label key={g.slug} className="ui-option"><input type="radio" name="bb-goal" checked={b.goal === g.slug} onChange={() => set("goal", g.slug)} /><span>{g.name}</span></label>)}</fieldset>}
      {step === 1 && <div className="ui-chipsets">{groups.map((g) => <fieldset key={g.name} className="ui-chips"><legend>{g.name}</legend>{g.services.map((sv) => <label key={sv.name} className="ui-chip"><input type="checkbox" checked={b.picked.includes(sv.name)} onChange={() => toggle(sv.name)} /><span>{sv.name}</span></label>)}</fieldset>)}</div>}
      {step === 2 && <>
        <fieldset className="ui-options"><legend className="ui-label">Timeline</legend>{["Within a month", "1–3 months", "3–6 months", "Not sure yet"].map((t) => <label key={t} className="ui-option"><input type="radio" name="bb-time" checked={b.timeline === t} onChange={() => set("timeline", t)} /><span>{t}</span></label>)}</fieldset>
        <fieldset className="ui-options"><legend className="ui-label">Budget <span className="ui-optional">(optional)</span></legend>{["Prefer not to say", "Under AED 25k", "AED 25k–100k", "Over AED 100k"].map((t) => <label key={t} className="ui-option"><input type="radio" name="bb-budget" checked={b.budget === t} onChange={() => set("budget", t)} /><span>{t}</span></label>)}</fieldset>
      </>}
      {step === 3 && <div className="ui-field ui-field-wide"><label htmlFor="bb-d" className="ui-label">Details <span className="ui-optional">(optional)</span></label><textarea id="bb-d" className="ui-input" rows={5} value={b.details} onChange={(e) => set("details", e.target.value)} placeholder="Markets, languages, deadlines, links…" /></div>}
      {step === 4 && <div className="ui-form">
        <div className="ui-field"><label htmlFor="bb-name" className="ui-label">Name <span aria-hidden="true">*</span></label><input id="bb-name" className="ui-input" autoComplete="name" value={b.name} onChange={(e) => set("name", e.target.value)} aria-invalid={touched && errors.name ? true : undefined} aria-describedby={touched && errors.name ? "bb-name-err" : undefined} />{err("name")}</div>
        <div className="ui-field"><label htmlFor="bb-email" className="ui-label">Email <span aria-hidden="true">*</span></label><input id="bb-email" className="ui-input" type="email" inputMode="email" autoComplete="email" value={b.email} onChange={(e) => set("email", e.target.value)} aria-invalid={touched && errors.email ? true : undefined} aria-describedby={touched && errors.email ? "bb-email-err" : undefined} />{err("email")}</div>
        <div className="ui-field"><label htmlFor="bb-company" className="ui-label">Company <span className="ui-optional">(optional)</span></label><input id="bb-company" className="ui-input" autoComplete="organization" value={b.company} onChange={(e) => set("company", e.target.value)} /></div>
        <div className="ui-field"><label htmlFor="bb-phone" className="ui-label">Phone or WhatsApp <span className="ui-optional">(optional)</span></label><input id="bb-phone" className="ui-input" type="tel" inputMode="tel" autoComplete="tel" value={b.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={touched && errors.phone ? true : undefined} aria-describedby={touched && errors.phone ? "bb-phone-err" : undefined} />{err("phone")}</div>
      </div>}
      {step === 5 && <>
        <pre className="ui-pre">{message}{"\n"}Reply to: {b.name} · {b.email}{b.phone ? ` · ${b.phone}` : ""}</pre>
        <label className="ui-check"><input id="bb-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={touched && errors.consent ? true : undefined} aria-describedby={touched && errors.consent ? "bb-consent-err" : undefined} /> <span>I agree that iConcept may use these details to reply to my brief. <span aria-hidden="true">*</span></span></label>
        {touched && errors.consent && <p id="bb-consent-err" className="ui-error">{errors.consent}</p>}
      </>}
      {failure && (
        <div ref={failRef} tabIndex={-1} className="ui-error-summary ui-send-failed" role="alert">
          <p><b>Your brief wasn&rsquo;t sent</b></p><p>{FAIL_COPY[failure]}</p>
          <p><a className="ui-btn" href={briefHref()}>Email the brief instead</a></p>
        </div>
      )}
      {bot.el}
      <div className="ui-brief-nav">
        {step > 0 && <button type="button" className="ui-btn" onClick={() => setStep(step - 1)} disabled={state === "sending"}>Back</button>}
        {step < 5 ? <button type="button" className="ui-btn ui-btn-primary" onClick={() => { if (step === 4 && !contactOk) { setTouched(true); return; } setTouched(false); setStep(step + 1); }}>Continue</button>
          : <button type="button" className="ui-btn ui-btn-primary" onClick={submit} disabled={state === "sending"}>{state === "sending" ? "Sending…" : EMAIL_APP_MODE ? "Continue in my email app" : failure && failure !== "unavailable" ? "Try again" : "Send brief"}</button>}
        <button type="button" className="ui-btn ui-btn-quiet" onClick={reset}>Clear brief</button>
      </div>
    </div>
  );
}

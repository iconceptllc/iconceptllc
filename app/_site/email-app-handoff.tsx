"use client";
// Shown after a form has handed the enquiry to the visitor's email app (EMAIL_APP_MODE). Deliberately not a
// "received" message: the website cannot know whether the visitor pressed Send.
import { useEffect, useRef } from "react";
import { business, waHref, telHref, display } from "./business";

export function EmailAppHandoff({ href, onBack, what = "enquiry" }: { href: string; onBack: () => void; what?: "enquiry" | "brief" }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h.current?.focus(); }, []);
  const wa = waHref(business.whatsapp);
  const tel = telHref(business.phone);
  return (
    <div className="ui-success" role="status">
      <h3 ref={h} tabIndex={-1} className="ui-success-title">Your email app should now be open with your {what}</h3>
      <p>It reaches us only when you press <b>Send</b> in your email app. We usually reply within one working day
        (Monday to Saturday, 10:00–20:00 UAE time).</p>
      <p>Nothing opened? Email <a href={`mailto:${business.email}`}>{business.email}</a> directly
        {wa && <>, <a href={wa} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a></>}
        {tel && <> or call <a href={tel}>{display(business.phone)}</a></>}.</p>
      <div className="ui-form-foot">
        <a className="ui-btn ui-btn-primary" href={href}>Open my email app again</a>
        <button type="button" className="ui-btn" onClick={onBack}>Back to the form</button>
      </div>
    </div>
  );
}

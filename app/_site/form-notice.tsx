"use client";
import { business, waHref, telHref, display } from "./business";

/** Shown on every enquiry form when it does not send by itself: local demo builds, and the email-app mode. */
export function FormNotice() {
  const wa = waHref(business.whatsapp);
  const tel = telHref(business.phone);
  if (process.env.NEXT_PUBLIC_ENQUIRY_MODE === "email-app") return (
    <p className="ui-form-notice" role="note">
      <b>How this form works:</b> it opens your email app with your enquiry filled in, addressed to{" "}
      <a href={`mailto:${business.email}`}>{business.email}</a>. It reaches us when you press Send there.
      {wa && <> Prefer chat? <a href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>{tel && <> or <a href={tel}>call {display(business.phone)}</a></>}.</>}
    </p>
  );
  if (process.env.NEXT_PUBLIC_ENQUIRY_DEMO !== "1") return null;
  return (
    <p className="ui-form-notice" role="note">
      <b>Demo form: nothing is sent.</b> To reach us now, {wa && <><a href={wa} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a> or </>}email <a href={`mailto:${business.email}`}>{business.email}</a>.
    </p>
  );
}

"use client";
import { business, waHref } from "./business";

/** Shown on every enquiry form until enquiry emails are connected (ENQUIRY_BACKEND=email at build time). */
export function FormNotice() {
  if (process.env.NEXT_PUBLIC_ENQUIRY_DEMO !== "1") return null;
  const wa = waHref(business.whatsapp);
  return (
    <p className="ui-form-notice" role="note">
      <b>Demo form: nothing is sent.</b> To reach us now, {wa && <><a href={wa} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a> or </>}email <a href={`mailto:${business.email}`}>{business.email}</a>.
    </p>
  );
}

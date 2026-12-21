"use client";
// Enquiry trigger used by page CTAs (tiny, loaded everywhere). The form itself lives in enquiry-form.tsx and is
// loaded on demand by the quick panel, and directly by the contact page.

export type ServiceOption = { group: string; items: { value: string; label: string }[] };
export type EnquiryDetail = { service?: string; context?: string; source?: string };

/** Ask the page's quick-enquiry panel to open (no-op if the concept has none). */
export function openEnquiry(detail: EnquiryDetail = {}) {
  window.dispatchEvent(new CustomEvent<EnquiryDetail>("iconcept:enquire", { detail }));
}

export function EnquireButton({ className, children, service, context, source }: { className?: string; children: React.ReactNode } & EnquiryDetail) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" data-enquire={service ?? ""} onClick={() => openEnquiry({ service, context, source })}>
      {children}
    </button>
  );
}


// Central business configuration: the ONLY place company facts, contact details, office addresses, stats
// and outstanding placeholders are defined. Pages, metadata, JSON-LD and the footer all read from here.
//
// Status values:
//   "confirmed"  – confirmed by the owner (CLAUDE.md, 2026-12-14) and safe to publish.
//   "published"  – already published on the current live site; kept as-is until the owner instructs otherwise.
//   "pending"    – not supplied yet. Renders as a clearly labelled placeholder (or is hidden) and is listed by
//                  `npm run check:placeholders`, which must report zero blocking items before a production deploy.
//
// To change a fact: edit it here once. Nothing else in the codebase hard-codes these values.

export type FactStatus = "confirmed" | "published" | "pending";

export type Stat = {
  key: string;
  value: number;
  suffix: string;
  label: string;
  status: FactStatus;
  /** Show on the site. Each stat can be switched off without breaking the layout (the row reflows). */
  show: boolean;
  /** What would support the claim publicly; empty when the claim needs no further evidence. */
  evidence: string;
};

export type Office = {
  city: string;
  country: string;
  countryCode: string;
  role: string;
  address: string | null;
  addressStatus: FactStatus;
};

export type Phone = { number: string | null; status: FactStatus; note: string };

export const business = {
  name: "iConcept",
  legalName: "iConcept LLC",
  philosophy: ["Inspire.", "Innovate.", "Impact."] as const,
  positioning: "An established, award-winning creative digital agency in the UAE.",
  email: "contact@iconceptme.com",

  // Owner-confirmed contact details (2026-12-23): one number for calls and WhatsApp Business, used everywhere.
  // Enquiries are emailed to `email` (Zoho mailbox on iconceptme.com).
  phone: { number: "+971 58 958 8080", status: "confirmed", note: "Main number (calls)" } as Phone,
  whatsapp: { number: "+971 58 958 8080", status: "confirmed", note: "WhatsApp Business" } as Phone,
  /** Opening hours in UAE time (Asia/Dubai, UTC+4). Drives the contact page, footer and structured data. */
  hours: {
    text: "Monday to Saturday, 10:00–20:00 (UAE time). Closed on Sunday.",
    short: "Mon–Sat 10:00–20:00 (UAE)",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const,
    opens: "10:00",
    closes: "20:00",
    status: "confirmed" as FactStatus,
  },

  offices: [
    { city: "Dubai", country: "UAE", countryCode: "AE", role: "Operational office", address: "Office 906, Capital Golden Tower, Business Bay, Dubai", addressStatus: "published" },
    { city: "Sharjah", country: "UAE", countryCode: "AE", role: "Operational office", address: null, addressStatus: "pending" },
    { city: "Kochi", country: "India", countryCode: "IN", role: "Production hub", address: null, addressStatus: "pending" },
  ] as Office[],

  stats: [
    { key: "years", value: 20, suffix: "+", label: "years of experience", status: "confirmed", show: true, evidence: "" },
    { key: "projects", value: 125, suffix: "+", label: "projects delivered", status: "confirmed", show: true, evidence: "" },
    { key: "countries", value: 20, suffix: "", label: "countries", status: "confirmed", show: true, evidence: "" },
    // Owner confirmed both and decided to keep them on the site (2026-12-21). show:false hides either one.
    { key: "awards", value: 24, suffix: "", label: "awards", status: "confirmed", show: true, evidence: "Award names, years and awarding bodies for an awards page" },
    { key: "satisfaction", value: 95, suffix: "%", label: "client satisfaction", status: "confirmed", show: true, evidence: "How satisfaction was measured (survey, period, sample)" },
  ] as Stat[],

  social: [
    "https://www.instagram.com/iconceptllc/",
    "https://www.facebook.com/iconceptllc",
    "https://www.youtube.com/@iconceptllc",
    "https://www.linkedin.com/company/iconcept-llc/",
  ],
  areaServed: ["AE", "SA", "QA", "KW", "BH", "OM"],
  foundingYear: null as number | null,
} as const;

/** Stats that are switched on. Use this everywhere stats are rendered. */
export const visibleStats = () => business.stats.filter((s) => s.show);

/**
 * Outstanding information. `blocks` says what each item holds up:
 *   "launch" – must be resolved (or the feature hidden) before a production deploy.
 *   "polish" – the site works without it; a placeholder or a reworded line is shown.
 * Reported by `npm run check:placeholders` (scripts/check-placeholders.mjs).
 */
export const outstanding: { id: string; item: string; blocks: "launch" | "polish"; where: string }[] = [
  { id: "addr-sharjah", item: "Sharjah office address (or decide to show the city only)", blocks: "polish", where: "config/business.ts offices" },
  { id: "addr-kochi", item: "Kochi production hub address (or city only)", blocks: "polish", where: "config/business.ts offices" },
  { id: "legal", item: "Approved privacy policy, terms and accessibility statement text", blocks: "launch", where: "privacy, terms, accessibility pages" },
  { id: "service-copy", item: "Owner review of draft service, solution and guide copy", blocks: "launch", where: "app/_site/model.ts (marked Draft)" },
  { id: "results", item: "Client-approved results for case studies (shown as 'not supplied' today)", blocks: "polish", where: "portfolio case studies" },
  { id: "share-image", item: "Purpose-made 1200×630 share image", blocks: "polish", where: "lib/site.ts DEFAULT_SHARE_IMAGE" },
  { id: "enquiry-email", item: "Connect enquiry emails and the Turnstile bot check on the host, then one approved real test enquiry", blocks: "launch", where: "lib/enquiry/email.ts, lib/enquiry/turnstile.ts; docs/cms-and-enquiries.md sections 9-10" },
];

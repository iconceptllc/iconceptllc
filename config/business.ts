// Central business configuration: company facts, contact details, offices and stats. Pages, metadata,
// structured data and the footer all read from here, so a change is made once.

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
  /** Secondary address shown on the current contact page; kept, not promoted. */
  emailAlt: "info@iconceptme.com",

  phone: { number: "+971 58 958 8080", status: "published", note: "" } as Phone,
  phoneAlt: { number: "+971 50 369 0637", status: "published", note: "" } as Phone,
  whatsapp: { number: "+971 58 958 8080", status: "published", note: "" } as Phone,
  hours: { text: null as string | null, status: "pending" as FactStatus },

  offices: [
    { city: "Dubai", country: "UAE", countryCode: "AE", role: "Operational office", address: "Office 906, Capital Golden Tower, Business Bay, Dubai", addressStatus: "published" },
    { city: "Sharjah", country: "UAE", countryCode: "AE", role: "Operational office", address: null, addressStatus: "pending" },
    { city: "Kochi", country: "India", countryCode: "IN", role: "Production hub", address: null, addressStatus: "pending" },
  ] as Office[],

  stats: [
    { key: "years", value: 20, suffix: "+", label: "years of experience", status: "confirmed", show: true, evidence: "" },
    { key: "projects", value: 125, suffix: "+", label: "projects delivered", status: "confirmed", show: true, evidence: "" },
    { key: "countries", value: 20, suffix: "", label: "countries", status: "confirmed", show: true, evidence: "" },
    { key: "awards", value: 24, suffix: "", label: "awards", status: "confirmed", show: true, evidence: "" },
    { key: "satisfaction", value: 95, suffix: "%", label: "client satisfaction", status: "confirmed", show: true, evidence: "" },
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

// Contact helpers (tel:, wa.me, display). The values themselves live in config/business.ts.
import { company, groups } from "./model";
import { business as cfg, type Phone } from "@/config/business";

export type ContactChannel = Phone;

// Contact details come from config/business.ts. "published" numbers (already on the live site) are usable.
export const business = {
  email: cfg.email,
  phone: cfg.phone,
  phoneAlt: cfg.phoneAlt,
  whatsapp: cfg.whatsapp,
  hours: cfg.hours,
  offices: company.offices,
};

const usable = (ch: ContactChannel) => ch.status === "confirmed" || ch.status === "published";

/** Normalise any readable number to E.164 ("+971 (0)4 123-4567" -> "+97141234567"). Returns null if it cannot be E.164. */
export function toE164(input: string | null | undefined): string | null {
  if (!input) return null;
  let s = input.trim().replace(/\(0\)/g, "").replace(/[\s().-]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (!/^\+[1-9]\d{6,14}$/.test(s)) return null;
  return s;
}

/** tel: link in E.164, or null when the number is pending or invalid. */
export function telHref(ch: ContactChannel): string | null {
  const n = usable(ch) ? toE164(ch.number) : null;
  return n ? `tel:${n}` : null;
}

/** wa.me link (digits only, no "+"), with an optional prefilled message; null when pending or invalid. */
export function waHref(ch: ContactChannel, text?: string): string | null {
  const n = usable(ch) ? toE164(ch.number) : null;
  if (!n) return null;
  return `https://wa.me/${n.slice(1)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Display version: the number as supplied, or null while pending. */
export const display = (ch: ContactChannel) => (usable(ch) && toE164(ch.number) ? ch.number : null);

/** Service choices for enquiry forms: per group, a general option plus each service ("group" or "group/service"). */
export const serviceOptions = () =>
  groups.map((g) => ({ group: g.name, items: [{ value: g.slug, label: `${g.name} (general)` }, ...g.services.map((sv) => ({ value: `${g.slug}/${sv.slug}`, label: sv.name }))] }));

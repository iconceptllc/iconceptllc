// Call / WhatsApp / email links driven by business.ts. Pending numbers render as a visible, non-dialling
// "pending" item (never a guessed number). Works in server and client components.
import { business, display, telHref, waHref } from "./business";

type Props = { className?: string; itemClass?: string; context?: string; include?: ("call" | "whatsapp" | "email")[]; compact?: boolean };

const Icon = ({ k }: { k: "call" | "whatsapp" | "email" }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {k === "call" && <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />}
    {k === "whatsapp" && <><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.7Z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2Z" /></>}
    {k === "email" && <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>}
  </svg>
);

export function ContactChannels({ className, itemClass, context, include = ["call", "whatsapp", "email"], compact }: Props) {
  const msg = `Hello iConcept, I'd like to discuss ${context ?? "a project"}.`;
  const items = include.map((k) => {
    if (k === "email") return { k, label: compact ? "Email" : business.email, href: `mailto:${business.email}`, pending: false, sub: compact ? undefined : "Email" };
    const ch = k === "call" ? business.phone : business.whatsapp;
    const href = k === "call" ? telHref(ch) : waHref(ch, msg);
    const name = k === "call" ? "Call" : "WhatsApp";
    return { k, label: href ? (compact ? name : display(ch)!) : name, href, pending: !href, sub: compact ? undefined : href ? name : "Number pending" };
  });
  return (
    <ul className={className} data-channels="">
      {items.map((it) => (
        <li key={it.k}>
          {it.href ? (
            <a className={itemClass} href={it.href} data-channel={it.k} {...(it.k === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <Icon k={it.k} /><span>{it.label}{it.sub && <small>{it.sub}</small>}</span>
            </a>
          ) : (
            <span className={itemClass} data-channel={it.k} data-pending="true" aria-disabled="true" title={`${it.k === "call" ? business.phone.note : business.whatsapp.note}`}>
              <Icon k={it.k} /><span>{it.label}<small>{compact ? "pending" : "Number to be confirmed"}</small></span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

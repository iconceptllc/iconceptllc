// Feature flags. Defaults are the approved Phase 5 behaviour; each can be switched on for review with an
// environment variable at build time (NEXT_PUBLIC_ so the value is identical on server and client).
const on = (v: string | undefined, dflt: boolean) => (v === undefined ? dflt : v === "1" || v === "true");

export const flags = {
  /** Card → case-study shared-element view transition (Phase 4B prototype). Off by default: it adds 35–55 ms
   *  to the navigation frame at 4× CPU throttle. Enable with NEXT_PUBLIC_FLAG_CASE_TRANSITION=1. */
  caseTransition: on(process.env.NEXT_PUBLIC_FLAG_CASE_TRANSITION, false),
  /** Internal review labels ("Draft copy", "Provisional", "Address to be confirmed"). Off for visitors;
   *  NEXT_PUBLIC_REVIEW_LABELS=1 shows them. The open items stay listed in config/business.ts either way. */
  reviewLabels: on(process.env.NEXT_PUBLIC_REVIEW_LABELS, false),
} as const;

/** Lab demos shown on the site. The others stay in the code but have no page, link or sitemap entry; add a slug to
 *  bring one back: "readiness", "pick-a-box", "compare", "responsive". */
export const visibleLabDemos: readonly string[] = ["scratch-card", "prize-dial", "enquiry-agent", "workflow"];

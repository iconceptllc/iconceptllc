"use client";
// Phase 4B prototype: branded error boundary for Spectrum. Shown when a page fails to render
// (for example a CMS outage with no cached copy). The header and footer stay usable; "Try again"
// re-renders the segment without a full reload, and the visitor always has a way to reach the team.
import Link from "next/link";
import { useEffect, useRef } from "react";
import { L } from "./_spectrum/base";
import { business } from "./_site/business";

export default function SpectrumError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h.current?.focus(); }, []);
  useEffect(() => { console.error(error); }, [error]); // production: report the digest to monitoring, never the details to the visitor
  return (
    <section role="alert" aria-labelledby="err-h" style={{ padding: "clamp(48px, 8vw, 120px) clamp(20px, 5vw, 80px)", maxWidth: 860 }}>
      <p style={{ font: "500 12px var(--font-mono), monospace", textTransform: "uppercase", letterSpacing: "0.05em", opacity: 0.7 }}>Something went wrong</p>
      <h1 id="err-h" ref={h} tabIndex={-1} style={{ fontSize: "clamp(34px, 5vw, 64px)", fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.02, marginTop: 14 }}>This page didn&rsquo;t load properly</h1>
      <p style={{ marginTop: 16, maxWidth: "56ch", fontSize: 18 }}>It&rsquo;s a problem on our side, not something you did. Try again, or carry on from one of the pages below.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
        <button type="button" className="ui-btn ui-btn-primary" onClick={() => reset()}>Try again</button>
        <Link className="ui-btn" href={L()}>Go to the homepage</Link>
        <a className="ui-btn" href={`mailto:${business.email}`}>Email the team</a>
      </div>
      {error.digest && <p style={{ marginTop: 24, opacity: 0.6, fontSize: 13 }}>Reference: {error.digest}</p>}
    </section>
  );
}

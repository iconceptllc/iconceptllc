"use client";
import Link from "next/link";
// E4: last-resort boundary when the root layout itself fails. It replaces the whole document, so it carries
// its own <html>/<body> and inline styles (no app CSS can be assumed). No stack trace is shown.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0b0b0f", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 640, padding: 32 }}>
          <p style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.7 }}>iConcept</p>
          <h1 style={{ fontSize: 40, lineHeight: 1.05, margin: "12px 0" }}>The site didn&rsquo;t load properly</h1>
          <p style={{ fontSize: 18, lineHeight: 1.5, opacity: 0.85 }}>It&rsquo;s a problem on our side. Try again, or email the team.</p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <button type="button" onClick={() => reset()} style={{ minHeight: 44, padding: "0 18px", borderRadius: 999, border: 0, fontWeight: 600, cursor: "pointer" }}>Try again</button>
            <Link href="/" style={{ color: "#fff", alignSelf: "center" }}>Homepage</Link>
            <a href="mailto:contact@iconceptme.com" style={{ color: "#fff", alignSelf: "center" }}>contact@iconceptme.com</a>
          </p>
          {error.digest && <p style={{ marginTop: 24, opacity: 0.6, fontSize: 13 }}>Reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}

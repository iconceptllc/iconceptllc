"use client";
// The signature interaction: a spectrum of six capability bands. Choosing a band (click, or arrow keys:
// WAI-ARIA tabs) widens it and shows its services and closest project. All panels are in the server HTML.
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { warmImage } from "./EMotion";
import s from "./e.module.css";

type Band = { slug: string; name: string; short: string; summary: string; hue: number; href: string; services: { name: string; href: string }[]; project?: { title: string; client: string; image: string; href: string } };

export default function ESpectrum({ bands }: { bands: Band[] }) {
  const [a, setA] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  // The band widening stays the approved flex-grow animation (a view-transition version measured slower, 4B).
  // Fetch a band's project image on intent (hover/focus), so it is decoded before the panel appears.
  const warm = (i: number) => warmImage(`#e-pan-${bands[i].slug} img`);
  const key = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % bands.length : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + bands.length) % bands.length : e.key === "Home" ? 0 : e.key === "End" ? bands.length - 1 : -1;
    if (n < 0) return; e.preventDefault(); setA(n); tabs.current[n]?.focus();
  };
  return (
    <div className={s.spectrum}>
      <div role="tablist" aria-label="Capabilities" className={s.bands}>
        {bands.map((b, i) => (
          <button key={b.slug} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`e-tab-${b.slug}`} aria-selected={a === i} aria-controls={`e-pan-${b.slug}`} tabIndex={a === i ? 0 : -1}
            className={s.band} style={{ "--hue": b.hue } as React.CSSProperties} onClick={() => setA(i)} onKeyDown={(e) => key(e, i)} onPointerEnter={() => warm(i)} onFocus={() => warm(i)}>
            <span className={s.bandNum}>{String(i + 1).padStart(2, "0")}</span>
            <span className={s.bandName}>{b.name}</span>
          </button>
        ))}
      </div>
      {bands.map((b, i) => (
        <div key={b.slug} role="tabpanel" id={`e-pan-${b.slug}`} aria-labelledby={`e-tab-${b.slug}`} hidden={a !== i} className={s.panel} style={{ "--hue": b.hue } as React.CSSProperties}>
          <div className={s.panelText}>
            <h3>{b.name}</h3>
            <p>{b.summary}</p>
            <ul>{b.services.map((sv) => <li key={sv.href}><Link href={sv.href}>{sv.name}</Link></li>)}</ul>
            <Link href={b.href} className={s.panelLink}>Explore {b.name} →</Link>
          </div>
          {b.project ? (
            <Link href={b.project.href} className={s.panelMedia}>
              <Image src={b.project.image} alt="" fill sizes="(max-width: 900px) 100vw, 45vw" />
              <span><small>{b.project.client}</small>{b.project.title}</span>
            </Link>
          ) : (
            <div className={s.panelMedia} data-empty="true"><span><small>Demo</small>See the AI demos in the Lab</span></div>
          )}
        </div>
      ))}
    </div>
  );
}

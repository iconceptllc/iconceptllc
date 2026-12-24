"use client";
// Concept E header: dark bar; "Services" opens a six-hue spectrum mega menu (disclosure, Escape/outside close);
// phones get a full-height sheet (dialog) with each capability as a hue-coded accordion.
// The sheet is rendered OUTSIDE <header>: the header's backdrop-filter makes it the containing block for
// position:fixed descendants, which previously collapsed the sheet to the header's 66px height.
import { Logo } from "../_shared/Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { captureScroll, useDialog } from "../_shared/ui";
import { ContactChannels } from "../_site/channels";
import s from "./e.module.css";
import { L } from "./base";

type G = { slug: string; name: string; short: string; hue: number; services: { slug: string; name: string }[] };

export default function EHeader({ groups }: { groups: G[] }) {
  const [mega, setMega] = useState(false);
  const [sheet, setSheet] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const closeSheet = useCallback(() => setSheet(false), []);
  useDialog(sheet, closeSheet, sheetRef);
  const closeOnLink = (close: () => void) => (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest("a")) close(); };
  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMega(false); btn.current?.focus(); } };
    const down = (e: PointerEvent) => { if (!megaRef.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setMega(false); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", down);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); };
  }, [mega]);
  const active = (p: string) => (path.startsWith(L(p)) ? "page" : undefined);

  return (
    <>
    <header className={s.header}>
      <div className={s.bar}>
        <Link href={L()} className={s.logo} aria-label="iConcept home"><Logo width={128} height={28} priority /></Link>
        <nav aria-label="Primary" className={s.nav}>
          <button ref={btn} type="button" className={s.navBtn} aria-expanded={mega} aria-controls="e-mega" onClick={() => setMega((v) => !v)}>
            Services <span className={s.chev} aria-hidden="true" />
          </button>
          <Link href={L("portfolio")} aria-current={active("portfolio")}>Work</Link>
          <Link href={L("solutions")} aria-current={active("solutions")}>Solutions</Link>
          <Link href={L("lab")} aria-current={active("lab")}>Lab</Link>
          <Link href={L("about")} aria-current={active("about")}>About</Link>
          <Link href={L("blog")} aria-current={active("blog")}>Journal</Link>
          <Link href={L("contact")} aria-current={active("contact")}>Contact</Link>
        </nav>
        <div className={s.barEnd}>
          <Link href={L("search")} className={s.iconBtn} aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </Link>
          <Link href={L("start")} className={s.cta}>Start a project</Link>
          <button type="button" className={s.menuBtn} aria-expanded={sheet} aria-controls="e-sheet" aria-haspopup="dialog" onClick={() => { captureScroll(); setSheet(true); }}>
            <span className={s.burger} aria-hidden="true" />Menu
          </button>
        </div>
      </div>
      <div className={s.spectrumLine} aria-hidden="true" />

      <div id="e-mega" ref={megaRef} className={s.mega} hidden={!mega} onClick={closeOnLink(() => setMega(false))}>
        <div className={s.megaGrid}>
          {groups.map((g, i) => (
            <div key={g.slug} className={s.megaCol} style={{ "--hue": g.hue, "--i": i } as React.CSSProperties}>
              <Link href={L(`services/${g.slug}`)} className={s.megaTitle}>{g.name}</Link>
              <p>{g.short}</p>
              <ul>{g.services.map((sv) => <li key={sv.slug}><Link href={L(`services/${g.slug}/${sv.slug}`)}>{sv.name}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <div className={s.megaFoot}>
          <Link href={L("services")}>All services</Link>
          <Link href={L("ai")}>AI & Automation overview</Link>
          <Link href={L("film")}>Film & showreel</Link>
          <Link href={L("start")}>Not sure? Build a brief →</Link>
        </div>
      </div>

    </header>

    <div id="e-sheet" ref={sheetRef} className={s.sheet} hidden={!sheet} role="dialog" aria-modal="true" aria-labelledby="e-sheet-title" onClick={closeOnLink(closeSheet)}>
      <div className={s.sheetTop}>
        <h2 id="e-sheet-title" className={s.sheetTitle}>Menu</h2>
        <button type="button" onClick={closeSheet} className={s.sheetClose}>Close <span aria-hidden="true">✕</span></button>
      </div>
      <div className={s.sheetBody}>
        <p className={s.sheetLabel}>Services</p>
        {groups.map((g) => (
          <details key={g.slug} className={s.sheetGroup} style={{ "--hue": g.hue } as React.CSSProperties}>
            <summary>{g.name}<span className={s.sheetCount}>{g.services.length}</span></summary>
            <ul><li><Link href={L(`services/${g.slug}`)}>{g.name} overview</Link></li>{g.services.map((sv) => <li key={sv.slug}><Link href={L(`services/${g.slug}/${sv.slug}`)}>{sv.name}</Link></li>)}</ul>
          </details>
        ))}
        <Link href={L("services")} className={s.sheetAll}>All services →</Link>
        <p className={s.sheetLabel}>Explore</p>
        <nav aria-label="Mobile" className={s.sheetLinks}>
          {[["Work", "portfolio"], ["Solutions", "solutions"], ["Film", "film"], ["AI", "ai"], ["Lab", "lab"], ["About", "about"], ["Journal", "blog"], ["Search", "search"]].map(([t, p]) => <Link key={p} href={L(p)} aria-current={active(p)}>{t}</Link>)}
        </nav>
      </div>
      <div className={s.sheetFoot}>
        <div className={s.sheetActions}>
          <Link href={L("start")} className={s.cta}>Start a project</Link>
          <Link href={L("contact")} className={s.ghost}>Contact us</Link>
        </div>
        <ContactChannels className={s.channels} itemClass={s.channel} compact />
      </div>
    </div>
    </>
  );
}

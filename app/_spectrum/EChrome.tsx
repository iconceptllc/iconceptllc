// Concept E chrome: header (spectrum mega menu) and a mega footer whose six columns carry the six hues.
import { Logo } from "../_shared/Logo";
import Link from "next/link";
import s from "./e.module.css";
import { company, groups } from "../_site/model";
import { business } from "../_site/business";
import { ContactChannels } from "../_site/channels";
import { EnquireButton } from "../_site/enquiry";
import EHeader from "./EHeader";
import { L } from "./base";

export function ETop() {
  return <EHeader groups={groups.map((g) => ({ slug: g.slug, name: g.name, short: g.short, hue: g.hue, services: g.services.map((x) => ({ slug: x.slug, name: x.name })) }))} />;
}

export function EFooter() {
  return (
    <footer className={s.footer}>
      {/* Statement typography follows Concept A's footer (AFooter / a.module.css .footStatement). */}
      <p className={s.footStatement}>
        {company.philosophy.map((w) => <span key={w}>{w} </span>)}
      </p>
      <div className={s.footContact}>
        <div className={s.footReach}>
          <h2 className={s.footLabel}>Have a brief?</h2>
          <a href={`mailto:${business.email}`} className={s.footMail}>{business.email}</a>
          <div className={s.footActions}>
            <Link href={L("start")} className={s.cta}>Start a project</Link>
            <EnquireButton className={s.ghost} source="Footer">Quick enquiry</EnquireButton>
          </div>
        </div>
        <div>
          <h2 className={s.footLabel}>Talk to us</h2>
          <ContactChannels className={s.channels} itemClass={s.channel} include={["call", "whatsapp"]} />
          <p className={s.footHours}>{business.hours.short}</p>
        </div>
        <div>
          <h2 className={s.footLabel}>Offices</h2>
          <ul className={s.footOffices}>{business.offices.map((o) => <li key={o.city}><b>{o.city}</b> <span>{o.address ?? o.role}</span></li>)}</ul>
          <Link href={`${L("about")}#offices`} className={s.footSmallLink}>Offices &amp; production →</Link>
        </div>
      </div>
      <div className={s.footGrid}>
        {groups.map((g) => (
          <nav key={g.slug} aria-label={`Footer: ${g.name}`} style={{ "--hue": g.hue } as React.CSSProperties}>
            <h2><Link href={L(`services/${g.slug}`)}>{g.name}</Link></h2>
            <ul>{g.services.map((sv) => <li key={sv.slug}><Link href={L(`services/${g.slug}/${sv.slug}`)}>{sv.name}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className={s.footRow}>
        <nav aria-label="Footer: company">
          {[["Work", "portfolio"], ["Film", "film"], ["Solutions", "solutions"], ["Lab", "lab"], ["About", "about"], ["Offices", "about#offices"], ["Journal", "blog"], ["Guides", "resources"], ["FAQs", "faq"], ["Contact", "contact"]].map(([t, p]) => <Link key={p} href={L(p)}>{t}</Link>)}
        </nav>
      </div>
      <div className={s.footBottom}>
        <Logo width={104} height={23} />
        <p>{company.positioning}</p>
        <p>© iConcept LLC · <Link href={L("privacy")}>Privacy</Link> · <Link href={L("accessibility")}>Accessibility</Link> · <Link href={L("sitemap")}>Sitemap</Link></p>
      </div>
    </footer>
  );
}

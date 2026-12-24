// Base building blocks shared by every concept. Each concept passes its own CSS module (same class keys,
// completely different visual language) and its own Shell (header, menus, footer), and may override any block.
// All blocks are server components: content, headings and links are in the HTML.
import { jsonForScript } from "@/lib/security/json";
import { flags } from "@/config/flags";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import base from "./base.module.css";

export type Styles = Record<string, string>;
export type Crumb = { label: string; href?: string };
export type CardItem = { href: string; title: string; meta?: string; text?: string; image?: string; hue?: number; badge?: string };
export type Media = { image?: string; youtubeId?: string | null; alt?: string };

export type Kit = {
  id: "a" | "b" | "c" | "d" | "e";
  name: string;
  base: string;
  L: (p?: string) => string;
  s: Styles;
  Hero: (p: { eyebrow?: string; title: string; lede?: string; media?: Media; hue?: number; actions?: ReactNode; kind?: "page" | "feature" | "case" }) => ReactNode;
  Section: (p: { id?: string; eyebrow?: string; title?: string; intro?: string; children?: ReactNode; tone?: "base" | "alt" | "contrast" }) => ReactNode;
  Cards: (p: { items: CardItem[]; variant: "projects" | "services" | "articles" | "links"; label?: string }) => ReactNode;
  Button: (p: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) => ReactNode;
  /** Optional: opens the concept's quick-enquiry panel in place (Concept E). Without it, CTAs link to the brief builder. */
  Enquire?: (p: { children: ReactNode; service?: string; context?: string; source?: string; variant?: "primary" | "secondary" }) => ReactNode;
  /** Optional: replaces the shared contact page body (form + aside). */
  ContactBody?: () => ReactNode;
};

export const hueStyle = (hue?: number) => (hue === undefined ? undefined : ({ "--hue": hue } as React.CSSProperties));

/** Default implementations; concepts call makeKit() and override what they need. */
export function makeKit(cfg: Omit<Kit, "Hero" | "Section" | "Cards" | "Button"> & Partial<Kit>): Kit {
  // Merge the structural base with the concept module: every key gets both class names.
  const keys = new Set([...Object.keys(base), ...Object.keys(cfg.s)]);
  const s: Styles = Object.fromEntries([...keys].map((k) => [k, [base[k], cfg.s[k]].filter(Boolean).join(" ")]));
  const Button: Kit["Button"] = ({ href, children, variant = "primary" }) => (
    <Link href={href} className={`${s.btn} ${variant === "primary" ? s.btnPrimary : s.btnSecondary}`}>{children}</Link>
  );
  const Hero: Kit["Hero"] = ({ eyebrow, title, lede, media, hue, actions, kind = "page" }) => (
    <header className={s.hero} data-kind={kind} style={hueStyle(hue)}>
      <div className={s.heroInner}>
        {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
        <h1 className={s.heroTitle}>{title}</h1>
        {lede && <p className={s.lede}>{lede}</p>}
        {actions && <div className={s.heroActions}>{actions}</div>}
      </div>
      {media?.image && (
        <div className={s.heroMedia}>
          <Image src={media.image} alt={media.alt ?? ""} fill priority sizes="(max-width: 900px) 100vw, 60vw" />
        </div>
      )}
    </header>
  );
  const Section: Kit["Section"] = ({ id, eyebrow, title, intro, children, tone = "base" }) => (
    <section id={id} className={`${s.section} ${tone === "alt" ? s.sectionAlt : tone === "contrast" ? s.sectionContrast : ""}`} aria-labelledby={title && id ? `${id}-h` : undefined}>
      <div className={s.sectionInner}>
        {(eyebrow || title || intro) && (
          <div className={s.sectionHead}>
            {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
            {title && <h2 id={id ? `${id}-h` : undefined} className={s.sectionTitle}>{title}</h2>}
            {intro && <p className={s.sectionIntro}>{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
  const Cards: Kit["Cards"] = ({ items, variant, label }) => (
    <ul className={s.cards} data-variant={variant} aria-label={label}>
      {items.map((c, i) => (
        <li key={c.href + i} className={s.card} style={hueStyle(c.hue)}>
          <Link href={c.href} className={s.cardLink}>
            {c.image && (
              <span className={s.cardMedia}>
                <Image src={c.image} alt="" fill sizes={variant === "projects" ? "(max-width: 700px) 100vw, 33vw" : "(max-width: 700px) 100vw, 25vw"} />
              </span>
            )}
            <span className={s.cardBody}>
              {c.meta && <span className={s.cardMeta}>{c.meta}</span>}
              <span className={s.cardTitle}>{c.title}</span>
              {c.text && <span className={s.cardText}>{c.text}</span>}
              {c.badge && <span className={s.cardBadge}>{c.badge}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return { Button, Hero, Section, Cards, ...cfg, s } as Kit;
}

/* Small shared pieces (styled by each concept's module) */

export function Crumbs({ k, items }: { k: Kit; items: Crumb[] }) {
  const all: Crumb[] = [{ label: "Home", href: k.L() }, ...items];
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: `https://www.iconceptme.com${c.href}` } : {}) })),
  };
  return (
    <nav aria-label="Breadcrumb" className={k.s.crumbs}>
      <ol>
        {all.map((c, i) => (
          <li key={i}>{c.href && i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(ld) }} />
    </nav>
  );
}

export const Note = ({ k, children }: { k: Kit; children: ReactNode }) => <p className={k.s.note}><span className="placeholder-tag">Provisional</span> {children}</p>;
export const Draft = ({ k }: { k: Kit }) => !flags.reviewLabels ? null : <p className={k.s.draft}>Draft copy for review. Wording will be confirmed with iConcept before launch.</p>;

export function List({ k, title, items, ordered }: { k: Kit; title?: string; items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div className={k.s.listBlock}>
      {title && <h3 className={k.s.listTitle}>{title}</h3>}
      <Tag className={k.s.list}>{items.map((x) => <li key={x}>{x}</li>)}</Tag>
    </div>
  );
}

export function Facts({ k, items }: { k: Kit; items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className={k.s.facts}>
      {items.map((f) => (
        <div key={f.label} className={k.s.fact}><dt>{f.label}</dt><dd>{f.value}</dd></div>
      ))}
    </dl>
  );
}

export function Faq({ k, items }: { k: Kit; items: { q: string; a: string }[] }) {
  if (!items.length) return null;
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <div className={k.s.faq}>
      {items.map((f) => (
        <details key={f.q} className={k.s.faqItem}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(ld) }} />
    </div>
  );
}

export function Cta({ k, title, text, primary, secondary, actions, extra }: { k: Kit; title: string; text: string; primary?: { href: string; label: string }; secondary?: { href: string; label: string }; actions?: ReactNode; extra?: ReactNode }) {
  return (
    <aside className={k.s.cta} aria-label={title}>
      <h2 className={k.s.ctaTitle}>{title}</h2>
      <p>{text}</p>
      <div className={k.s.heroActions}>
        {actions}
        {primary && <k.Button href={primary.href}>{primary.label}</k.Button>}
        {secondary && <k.Button href={secondary.href} variant="secondary">{secondary.label}</k.Button>}
      </div>
      {extra}
    </aside>
  );
}

export function Gallery({ k, images, alt }: { k: Kit; images: string[]; alt: string }) {
  if (!images.length) return null;
  return (
    <ul className={k.s.gallery}>
      {images.map((src, i) => (
        <li key={src}><Image src={src} alt={`${alt}, image ${i + 1}`} fill sizes="(max-width: 700px) 100vw, 50vw" /></li>
      ))}
    </ul>
  );
}

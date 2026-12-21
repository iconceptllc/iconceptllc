// Server-side HTML sanitiser for CMS content. WordPress HTML is never injected into the page: it is parsed
// into a small tree of allow-listed elements, which <RichText> renders as ordinary React elements (React
// escapes all text). Anything not on the list is unwrapped (its text kept) or, for active content, dropped
// together with its children. Links are limited to http(s), mailto, tel and site-relative URLs; images to
// approved hosts.

export type RichNode =
  | { t: "text"; v: string }
  | { t: "p" | "h2" | "h3" | "ul" | "ol" | "li" | "strong" | "em" | "blockquote" | "figure" | "figcaption" | "code" | "pre"; c: RichNode[] }
  | { t: "br" | "hr" }
  | { t: "a"; href: string; external: boolean; c: RichNode[] }
  | { t: "img"; src: string; alt: string; width?: number; height?: number };

type ContainerTag = Extract<RichNode, { c: RichNode[] }>["t"];

/** Elements whose content is removed entirely (scripts, embeds, forms, styles). */
const DROP = new Set(["script", "style", "iframe", "frame", "frameset", "object", "embed", "noscript", "template", "form", "input", "button", "select", "textarea", "svg", "math", "canvas", "video", "audio", "link", "meta", "base", "head", "title"]);
const VOID = new Set(["br", "hr", "img", "wbr", "area", "col", "source", "track", "input", "link", "meta", "base", "embed", "param"]);
const RENAME: Record<string, ContainerTag | "br" | "hr" | "a" | "img"> = {
  p: "p", h1: "h2", h2: "h2", h3: "h3", h4: "h3", h5: "h3", h6: "h3", ul: "ul", ol: "ol", li: "li",
  strong: "strong", b: "strong", em: "em", i: "em", blockquote: "blockquote", figure: "figure", figcaption: "figcaption",
  code: "code", pre: "pre", br: "br", hr: "hr", a: "a", img: "img",
};

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", hellip: "…", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", copy: "©", reg: "®", trade: "™" };
export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (m, d) => safeCodePoint(Number(d)) ?? m)
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => safeCodePoint(parseInt(h, 16)) ?? m)
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}
function safeCodePoint(n: number): string | null {
  if (!Number.isFinite(n) || n <= 0 || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return null;
  return String.fromCodePoint(n);
}

function attrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) out[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  return out;
}

export type SanitizeOptions = { imageHosts: string[]; siteHosts: string[] };

export function safeHref(href: string, siteHosts: string[]): { href: string; external: boolean } | null {
  // Strip control characters and whitespace that browsers ignore inside schemes ("java\nscript:").
  const h = href.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  if (!h) return null;
  if (h.startsWith("#")) return { href: h, external: false };
  if (h.startsWith("/") && !h.startsWith("//")) return { href: h, external: false };
  let u: URL;
  try { u = new URL(h); } catch { return null; }
  if (u.protocol === "mailto:" || u.protocol === "tel:") return { href: u.href, external: false };
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (siteHosts.includes(u.hostname)) return { href: `${u.pathname}${u.search}${u.hash}`, external: false };
  return { href: u.href, external: true };
}

function safeSrc(src: string, hosts: string[]): string | null {
  try {
    const u = new URL(src);
    if ((u.protocol !== "https:" && u.protocol !== "http:") || !hosts.includes(u.host)) return null;
    return u.href;
  } catch { return null; }
}

const dim = (v: string | undefined) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 10000 ? n : undefined; };

export function sanitizeHtml(html: string, opts: SanitizeOptions): RichNode[] {
  // Remove comments, CDATA and dropped elements with everything inside them.
  let s = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "").replace(/<![^>]*>/g, "");
  for (const tag of DROP) {
    if (VOID.has(tag)) continue;
    s = s.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}\\s*>`, "gi"), "");
  }
  const root: { c: RichNode[] } = { c: [] };
  const stack: { tag: string; node: { c: RichNode[] } }[] = [{ tag: "#root", node: root }];
  const top = () => stack[stack.length - 1].node;
  const pushText = (v: string) => {
    if (!v) return;
    const c = top().c; const last = c[c.length - 1];
    if (last && last.t === "text") last.v += v; else c.push({ t: "text", v });
  };
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  let i = 0; let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    pushText(decodeEntities(s.slice(i, m.index).replace(/[<>]/g, "")));
    i = re.lastIndex;
    const closing = m[1] === "/"; const tag = m[2].toLowerCase();
    if (DROP.has(tag)) continue; // stray or void dropped element
    const mapped = RENAME[tag];
    if (closing) {
      // close the nearest matching open element (and anything left open inside it)
      for (let j = stack.length - 1; j > 0; j--) if (stack[j].tag === tag) { stack.length = j; break; }
      continue;
    }
    if (!mapped) continue; // unknown element: unwrap (its text still arrives as text)
    const a = attrs(m[3]);
    if (mapped === "br" || mapped === "hr") { top().c.push({ t: mapped }); continue; }
    if (mapped === "img") {
      const src = safeSrc(a.src ?? "", opts.imageHosts);
      if (src) top().c.push({ t: "img", src, alt: (a.alt ?? "").slice(0, 300), width: dim(a.width), height: dim(a.height) });
      continue;
    }
    if (VOID.has(tag) || /\/\s*$/.test(m[3])) continue;
    let node: RichNode & { c: RichNode[] };
    if (mapped === "a") {
      const link = a.href ? safeHref(a.href, opts.siteHosts) : null;
      if (!link) { stack.push({ tag, node: top() }); continue; } // unsafe link: keep its text, drop the link
      node = { t: "a", href: link.href, external: link.external, c: [] };
    } else {
      node = { t: mapped, c: [] } as RichNode & { c: RichNode[] };
    }
    top().c.push(node);
    stack.push({ tag, node });
  }
  pushText(decodeEntities(s.slice(i).replace(/[<>]/g, "")));
  return prune(root.c);
}

/** Drop empty containers and whitespace-only text between blocks. */
function prune(nodes: RichNode[]): RichNode[] {
  const out: RichNode[] = [];
  for (const n of nodes) {
    if (n.t === "text") { if (n.v.trim() || out.length) out.push(n); continue; }
    if ("c" in n) {
      n.c = prune(n.c);
      if (!n.c.length) continue;
    }
    out.push(n);
  }
  return out;
}

/** Plain text of a node list (for excerpts, reading time and search). */
export function textOf(nodes: RichNode[]): string {
  return nodes.map((n) => (n.t === "text" ? n.v : "c" in n ? `${textOf(n.c)} ` : n.t === "br" ? " " : "")).join("").replace(/\s+/g, " ").trim();
}

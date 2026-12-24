// Renders sanitised CMS content (lib/cms/sanitize.ts) as React elements. No dangerouslySetInnerHTML.
import Image from "next/image";
import Link from "next/link";
import type { RichNode } from "@/lib/cms/sanitize";

function render(n: RichNode, key: number): React.ReactNode {
  switch (n.t) {
    case "text": return n.v;
    case "br": return <br key={key} />;
    case "hr": return <hr key={key} />;
    case "img": {
      const w = n.width ?? 1200, h = n.height ?? Math.round((w * 9) / 16);
      return <Image key={key} src={n.src} alt={n.alt} width={w} height={h} sizes="(max-width: 800px) 100vw, 760px" style={{ width: "100%", height: "auto" }} />;
    }
    case "a":
      return n.external
        ? <a key={key} href={n.href} target="_blank" rel="noopener noreferrer nofollow">{n.c.map(render)}<span className="visually-hidden"> (opens in a new tab)</span></a>
        : n.href.startsWith("/") ? <Link key={key} href={n.href}>{n.c.map(render)}</Link> : <a key={key} href={n.href}>{n.c.map(render)}</a>;
    default: {
      const Tag = n.t;
      return <Tag key={key}>{n.c.map(render)}</Tag>;
    }
  }
}

export function RichText({ nodes }: { nodes: RichNode[] }) {
  return <>{nodes.map(render)}</>;
}

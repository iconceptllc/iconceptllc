// Route factory used by the catch-all page, the blog article route and not-found.tsx.
import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, type Kit } from "./kit";
import { resolve } from "./pages";
import { isIndexable } from "./model";
import JsonLd from "./JsonLd";
import { pageMetadata, fitTitle, breadcrumbJsonLd } from "@/lib/site";

type Props = { params: Promise<{ slug: string[] }> };

export function siteRoute(k: Kit) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const r = await resolve(k, slug);
    const path = k.L(slug.join("/"));
    const meta = pageMetadata({
      title: fitTitle(`${r.title} | iConcept`, r.title),
      description: r.description,
      path,
      type: r.ogType ?? "website",
      images: r.image ? [{ url: r.image }] : undefined,
    });
    return r.noindex || !isIndexable(slug.join("/")) ? { ...meta, robots: { index: false, follow: true } } : meta;
  }
  async function Page({ params }: Props) {
    const { slug } = await params;
    const r = await resolve(k, slug);
    const path = k.L(slug.join("/"));
    return (
      <>
        <JsonLd data={breadcrumbJsonLd(r.crumbs, path)} />
        {r.schema?.map((d, i) => <JsonLd key={i} data={d} />)}
        <Crumbs k={k} items={r.crumbs} />
        {r.body}
      </>
    );
  }
  return { generateMetadata, Page };
}

export function SiteNotFound({ k }: { k: Kit }) {
  const H = k.Hero, S = k.Section, C = k.Cards;
  return (
    <>
      <H eyebrow="404" title="This page isn’t here" lede="It may have moved, or the link may be wrong. These pages are a good place to continue." actions={<><k.Button href={k.L()}>Go to the homepage</k.Button><k.Button href={k.L("search")} variant="secondary">Search the site</k.Button></>} />
      <S id="nf">
        <C variant="links" items={[["Work", "portfolio", "37 published projects"], ["Services", "services", "Six capability groups"], ["Lab", "lab", "Interactive demos"], ["Contact", "contact", "Talk to the team"]].map(([t, p, x]) => ({ href: k.L(p), title: t, text: x }))} />
        <p style={{ marginTop: 24 }}><Link href={k.L("sitemap")}>See every page</Link></p>
      </S>
    </>
  );
}

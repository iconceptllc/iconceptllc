// Shared page templates. One resolver turns a path into a page type and renders it with a concept's Kit.
// Templates decide structure and content; the Kit (Shell, Hero, Section, Cards, Button + CSS module) decides
// how it looks and moves. ~35 page types cover 120+ URLs per concept without hand-written pages.
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { RichText } from "./RichText";
import { SITE_URL } from "@/lib/site";
import { ReelPlayer } from "../_shared/ui";
import { workflows } from "../_shared/content";
import {
  company, groups, proposedOfferings, allServices, findGroup, findService, projects, findProject, workCategories, featuredWork,
  films, industries, solutions, labDemos, resources, faqs, pageTypes, staticPaths, type Project, type Group,
} from "./model";
import { Cta, Draft, Facts, Faq, Gallery, List, Note, type CardItem, type Crumb, type Kit } from "./kit";
import { getArticle, getArticles } from "./journal";
import { flags } from "@/config/flags";
import { business } from "./business";
import { BriefBuilder, SearchClient, type SearchItem } from "./client";
import { Compare, EnquiryAgent, PickBox, PrizeDial, Readiness, Responsive, ScratchCard, WorkflowRunner, type Flow } from "./demos";

export type Resolved = {
  title: string; description: string; crumbs: Crumb[]; body: React.ReactNode;
  /** Extra JSON-LD for this page (Service, CreativeWork, Article, FAQPage...). */
  schema?: object[];
  ogType?: "website" | "article"; image?: string; noindex?: boolean;
};

/* ---------- card mappers */
const projectCard = (k: Kit) => (p: Project): CardItem => ({ href: k.L(`portfolio/${p.slug}`), title: p.title, meta: `${p.client} · ${p.year}`, text: p.subtitle, image: p.image, hue: workCategories.find((c) => c.slug === p.categorySlug)?.hue });
const groupCard = (k: Kit) => (g: Group): CardItem => ({ href: k.L(`services/${g.slug}`), title: g.name, meta: `${g.services.length} services`, text: g.summary, hue: g.hue });
const serviceCards = (k: Kit, g: Group): CardItem[] => g.services.map((s) => ({ href: k.L(`services/${g.slug}/${s.slug}`), title: s.name, meta: s.short, text: s.summary, hue: g.hue, badge: s.proof === "case-studies" ? `${s.projects.length} case ${s.projects.length === 1 ? "study" : "studies"}` : "Capability" }));

const flows: Flow[] = workflows.map((w) => ({
  id: w.id, name: w.label, trigger: w.steps[0].log,
  steps: w.steps.slice(1).map((st, i, a) => ({ label: st.node, detail: st.log, human: i === a.length - 1 })),
}));

function DemoFor({ k, slug }: { k: Kit; slug: string }) {
  const tagMap: Record<string, { slug: string; title: string; href: string }[]> = {};
  const add = (tag: string, cond: (p: Project) => boolean) => (tagMap[tag] = projects.filter(cond).slice(0, 3).map((p) => ({ slug: p.slug, title: p.title, href: k.L(`portfolio/${p.slug}`) })));
  add("scan-and-win", (p) => /scan/i.test(p.slug)); add("microsite", (p) => p.categorySlug === "microsites"); add("game", (p) => p.categorySlug === "games");
  add("video", (p) => p.categorySlug === "film"); add("cgi", (p) => p.categorySlug === "cgi"); add("web", (p) => p.slug === "dac-microsite" || p.slug === "americana-microsite");
  switch (slug) {
    case "enquiry-agent": return <EnquiryAgent matches={tagMap} examples={["We are launching a new snack in KSA next month and want a scan and win promotion with a weekly draw.", "We need a corporate film for our 25th anniversary event.", "Can an AI assistant answer product questions on our website and pass leads to sales?"]} />;
    case "workflow": return <WorkflowRunner flows={flows} />;
    case "readiness": return <Readiness />;
    case "scratch-card": return <ScratchCard />;
    case "prize-dial": return <PrizeDial />;
    case "pick-a-box": return <PickBox />;
    case "compare": return <Compare before={findProject("cgi-product-visualization")!.image} after={findProject("3d-animation")!.image} label="CGI comparison" />;
    case "responsive": return <Responsive items={["alpro-scan-and-win", "galaxy-chocowonderland", "henkel-unlock-big-wins"].map((s) => findProject(s)!).map((p) => ({ title: p.title, image: p.image }))} />;
  }
  return null;
}

/* ---------- search index */
async function searchIndex(k: Kit): Promise<SearchItem[]> {
  const arts = await getArticles();
  return [
    ...groups.map((g) => ({ title: g.name, kind: "Capabilities", href: k.L(`services/${g.slug}`), text: g.summary })),
    ...allServices.map((s) => ({ title: s.name, kind: "Services", href: k.L(`services/${s.group.slug}/${s.slug}`), text: `${s.short}. ${s.summary}` })),
    ...projects.map((p) => ({ title: p.title, kind: "Work", href: k.L(`portfolio/${p.slug}`), text: `${p.client} · ${p.category} · ${p.tags.join(" ")}` })),
    ...solutions.map((s) => ({ title: s.name, kind: "Solutions", href: k.L(`solutions/${s.slug}`), text: s.text })),
    ...industries.map((s) => ({ title: s.name, kind: "Industries", href: k.L(`industries/${s.slug}`), text: s.text })),
    ...labDemos.map((d) => ({ title: d.name, kind: "Lab", href: k.L(`lab/${d.slug}`), text: d.text })),
    ...arts.map((a) => ({ title: a.title, kind: "Journal", href: k.L(`blog/${a.slug}`), text: a.excerpt })),
    ...resources.map((r) => ({ title: r.name, kind: "Resources", href: k.L(`resources/${r.slug}`), text: r.text })),
    ...faqs.map((f) => ({ title: f.q, kind: "FAQ", href: k.L("faq"), text: f.a })),
    ...[["about", "About iConcept"], ["contact", "Contact"], ["start", "Start a project brief"], ["film", "Film & showreel"], ["ai", "AI & Automation overview"]].map(([p, t]) => ({ title: t, kind: "Pages", href: k.L(p), text: "" })),
  ];
}

/** Primary hero action: opens the quick enquiry where the concept has one, otherwise links to the brief builder. */
const ask = (k: Kit, label: string, service?: string, context?: string) => k.Enquire ? <k.Enquire service={service} context={context}>{label}</k.Enquire> : <k.Button href={k.L("start")}>{label}</k.Button>;

/** Lower-case a topic for use mid-sentence, keeping acronyms (AI, UI/UX, FMCG) and project/brand names intact. */
const sentence = (t: string) => (t.startsWith("a project like") ? t : t.replace(/\b([A-Z])([a-z]+)/g, (m) => m.toLowerCase()));

const contactCta = (k: Kit, topic?: string, service?: string) => k.Enquire ? (
  <Cta k={k} title={topic ? `Planning ${sentence(topic)}?` : "Tell us what you need to achieve"} text="Send a quick enquiry without leaving this page, or build a detailed brief in about two minutes. The right team replies."
    actions={<k.Enquire service={service} context={topic ? sentence(topic) : undefined}>Send a quick enquiry</k.Enquire>} secondary={{ href: k.L("start"), label: "Build a detailed brief" }}
    extra={<p className={k.s.ctaAlt}>Prefer to talk? <Link href={k.L("contact")}>Call, WhatsApp or email us</Link></p>} />
) : (
  <Cta k={k} title={topic ? `Planning ${sentence(topic)}?` : "Tell us what you need to achieve"} text="Share a few details and the right team will reply. The brief builder takes about two minutes." primary={{ href: k.L("start"), label: "Build a project brief" }} secondary={{ href: k.L("contact"), label: "Contact us" }} />
);

/** FAQPage JSON-LD: only for pages that show these exact questions and answers. */
const faqSchema = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/* ---------- resolver */
export async function resolve(k: Kit, slug: string[]): Promise<Resolved> {
  const [a, b, c] = slug;
  const H = k.Hero, S = k.Section, C = k.Cards, B = k.Button;

  if (a === "services" && !b) return {
    title: "Services", description: "Six capability groups: Digital Engineering, Campaigns & Experiences, Creative Production, Growth & Marketing, AI & Automation, Hosting & Care.", crumbs: [{ label: "Services" }],
    body: <>
      <H eyebrow="Services" title="One team for strategy, creativity and technology" lede={`${company.positioning} Six capability groups, ${allServices.length} services, one accountable team.`} />
      <S id="groups" title="Capability groups"><C variant="services" items={groups.map(groupCard(k))} label="Capability groups" /></S>
      <S id="all" title="Every service" tone="alt">
        <div className={k.s.matrix}>{groups.map((g) => (
          <div key={g.slug} className={k.s.matrixCol} style={{ "--hue": g.hue } as React.CSSProperties}>
            <h3><Link href={k.L(`services/${g.slug}`)}>{g.name}</Link></h3>
            <ul>{g.services.map((s) => <li key={s.slug}><Link href={k.L(`services/${g.slug}/${s.slug}`)}>{s.name}</Link>{s.proof === "case-studies" && <span className={k.s.proofDot} title="Has published case studies">●</span>}</li>)}</ul>
          </div>))}
        </div>
        <p className={k.s.legend}><span className={k.s.proofDot}>●</span> has published case studies</p>
      </S>
      <S id="proposed" title="In development" intro="Offerings we are exploring. Shown for review; not yet available."><C variant="links" items={proposedOfferings.map((o) => ({ href: k.L("start"), title: o.name, text: o.text, badge: "Proposed" }))} /></S>
      {contactCta(k)}
    </>,
  };

  if (a === "services" && b && !c) {
    const g = findGroup(b); if (!g) notFound();
    const work = projects.filter((p) => g.services.some((s) => s.projects.includes(p.slug)));
    return {
      schema: [{ "@context": "https://schema.org", "@type": "Service", name: g.name, description: g.summary, provider: { "@id": `${SITE_URL}/#organization` }, url: `${SITE_URL}/services/${g.slug}`,
        hasOfferCatalog: { "@type": "OfferCatalog", name: g.name, itemListElement: g.services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, url: `${SITE_URL}/services/${g.slug}/${s.slug}` } })) } }],
      title: g.name, description: g.summary, crumbs: [{ label: "Services", href: k.L("services") }, { label: g.name }],
      body: <>
        <H eyebrow="Capability" title={g.name} lede={g.summary} hue={g.hue} media={work[0] ? { image: work[0].image } : undefined} actions={ask(k, "Discuss a project", g.slug, g.name.toLowerCase())} />
        <S id="services" title={`${g.services.length} services`}><C variant="services" items={serviceCards(k, g)} /></S>
        <S id="process" title="How we work" tone="alt"><List k={k} items={g.process} ordered /></S>
        {work.length > 0 && <S id="portfolio" title="Related work"><C variant="projects" items={work.slice(0, 6).map(projectCard(k))} /></S>}
        {contactCta(k, g.name, g.slug)}
      </>,
    };
  }

  if (a === "services" && b && c) {
    const g = findGroup(b); const s = findService(b, c); if (!g || !s) notFound();
    const work = s.projects.map((x) => findProject(x)!).filter(Boolean);
    const schema: object[] = [{
      "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.summary, serviceType: s.name,
      category: g.name, provider: { "@id": `${SITE_URL}/#organization` }, areaServed: ["AE", "SA", "QA", "KW", "BH", "OM"],
      url: `${SITE_URL}/services/${g.slug}/${s.slug}`,
    }];
    if (s.faqs.length) schema.push(faqSchema(s.faqs));
    return {
      schema, title: s.name, description: s.summary, crumbs: [{ label: "Services", href: k.L("services") }, { label: g.name, href: k.L(`services/${g.slug}`) }, { label: s.name }],
      body: <>
        <H eyebrow={g.name} title={s.name} lede={s.summary} hue={g.hue} media={work[0] ? { image: work[0].image } : undefined} actions={<>{ask(k, "Discuss your project", `${g.slug}/${s.slug}`, s.name.toLowerCase())}{work.length > 0 && <B href="#work" variant="secondary">See the work</B>}</>} />
        <S id="fit" title="When this helps">
          <Draft k={k} />
          <div className={k.s.cols3}><List k={k} title="Problems we solve" items={s.problems} /><List k={k} title="Who it is for" items={s.audience} /><List k={k} title="What we bring" items={s.capabilities} /></div>
        </S>
        <S id="deliver" title="Process and deliverables" tone="alt"><div className={k.s.cols2}><List k={k} title="Process" items={g.process} ordered /><List k={k} title="Deliverables" items={s.deliverables} /></div></S>
        {(work.length > 0 || flags.reviewLabels) && <S id="portfolio" title={work.length ? "Work in this area" : "Proof"}>
          {work.length ? <C variant="projects" items={work.map(projectCard(k))} /> : <Note k={k}>No published case study for this service yet. A relevant project or demo will be added after approval; until then, see the <Link href={k.L("lab")}>Lab</Link>.</Note>}
        </S>}
        {s.faqs.length > 0 && <S id="faq" title="Questions" tone="alt"><Faq k={k} items={s.faqs} /></S>}
        <S id="more" title={`More in ${g.name}`}><C variant="links" items={serviceCards(k, g).filter((x) => !x.href.endsWith(`/${s.slug}`))} /></S>
        {contactCta(k, s.name, `${g.slug}/${s.slug}`)}
      </>,
    };
  }

  if (a === "portfolio" && !b) return {
    title: "Work", description: `${projects.length} published projects: campaign microsites, web games, film, CGI and animation.`, crumbs: [{ label: "Work" }],
    body: <>
      <H eyebrow="Work" title="Campaigns, games, films and CGI" lede={`${projects.length} published projects for brands across the UAE, KSA and the wider GCC.`} />
      <S id="cats"><nav aria-label="Work categories" className={k.s.filterBar}>{workCategories.map((c) => <Link key={c.slug} href={k.L(`portfolio/category/${c.slug}`)}>{c.name} <span>{projects.filter((p) => p.categorySlug === c.slug).length}</span></Link>)}</nav></S>
      <S id="all" title="All projects"><C variant="projects" items={projects.map(projectCard(k))} label="All projects" /></S>
      {contactCta(k)}
    </>,
  };

  if (a === "portfolio" && b === "category" && c) {
    const cat = workCategories.find((x) => x.slug === c); if (!cat) notFound();
    const list = projects.filter((p) => p.categorySlug === c);
    return {
      title: cat.name, description: `${list.length} ${cat.name.toLowerCase()} projects by iConcept.`, crumbs: [{ label: "Work", href: k.L("portfolio") }, { label: cat.name }],
      body: <>
        <H eyebrow="Work" title={cat.name} lede={`${list.length} published projects.`} hue={cat.hue} />
        <S id="cats"><nav aria-label="Work categories" className={k.s.filterBar}>{workCategories.map((x) => <Link key={x.slug} href={k.L(`portfolio/category/${x.slug}`)} aria-current={x.slug === c ? "page" : undefined}>{x.name}</Link>)}</nav></S>
        <S id="list"><C variant="projects" items={list.map(projectCard(k))} /></S>
        {contactCta(k)}
      </>,
    };
  }

  if (a === "portfolio" && b && !c) {
    const p = findProject(b); if (!p) notFound();
    const i = projects.indexOf(p); const next = projects[(i + 1) % projects.length]; const prev = projects[(i - 1 + projects.length) % projects.length];
    const related = projects.filter((x) => x.categorySlug === p.categorySlug && x.slug !== p.slug).slice(0, 3);
    const svc = p.services[0] ? `${p.services[0].group.slug}/${p.services[0].service.slug}` : undefined;
    const url = `${SITE_URL}/portfolio/${p.slug}`;
    const schema: object[] = [{
      "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, headline: p.title, description: p.overview.slice(0, 300),
      url, image: `${SITE_URL}${p.image}`, dateCreated: /^\d{4}$/.test(p.year) ? p.year : undefined, genre: p.category,
      creator: { "@id": `${SITE_URL}/#organization` }, ...(p.client && !/Clients|Brands/.test(p.client) ? { sourceOrganization: { "@type": "Organization", name: p.client } } : {}),
      keywords: p.tags.join(", ") || undefined,
    }];
    if (p.youtubeId) schema.push({ "@context": "https://schema.org", "@type": "VideoObject", name: p.title, description: p.subtitle || p.overview.slice(0, 200), thumbnailUrl: `${SITE_URL}${p.image}`, embedUrl: `https://www.youtube-nocookie.com/embed/${p.youtubeId}`, contentUrl: `https://www.youtube.com/watch?v=${p.youtubeId}` });
    const facts = [{ label: "Client", value: p.client }, { label: "Year", value: p.year }, { label: "Discipline", value: <Link href={k.L(`portfolio/category/${p.categorySlug}`)}>{p.category}</Link> }, ...(p.rich ? [{ label: "Format", value: p.format }] : []), { label: "Services", value: p.services.length ? p.services.map((x, j) => <span key={x.service.slug}>{j ? ", " : ""}<Link href={k.L(`services/${x.group.slug}/${x.service.slug}`)}>{x.service.name}</Link></span>) : p.category }, ...(p.liveUrl ? [{ label: "Live", value: <a href={p.liveUrl} rel="noopener noreferrer" target="_blank">Visit the campaign ↗<span className="visually-hidden"> (opens in a new tab)</span></a> }] : [])];
    const toc = p.rich ? [["story", "Brief and idea"], ...(p.features.length ? [["features", "What we built"]] : []), ...(p.gallery.length ? [["gallery", "The experience"]] : []), ...(flags.reviewLabels ? [["results", "Results"]] : []), ...(p.services.length ? [["services", "Services behind it"]] : [])] : [];
    return {
      title: `${p.title}: ${p.client}`, description: p.overview.slice(0, 155), image: p.image, schema,
      crumbs: [{ label: "Work", href: k.L("portfolio") }, { label: p.category, href: k.L(`portfolio/category/${p.categorySlug}`) }, { label: p.title }],
      body: <>
        <H kind="case" eyebrow={`${p.client} · ${p.category}`} title={p.title} lede={p.subtitle} media={p.youtubeId ? undefined : { image: p.image, alt: `${p.title} for ${p.client}` }} actions={k.Enquire ? ask(k, "Discuss a project like this", svc, `a project like ${p.title}`) : undefined} />
        {p.youtubeId && <S id="film"><ReelPlayer youtubeId={p.youtubeId} poster={p.image} title={`${p.title} video`} className={k.s.reel} priority sizes="(max-width: 1200px) 100vw, 1200px" /></S>}
        <S id="facts"><Facts k={k} items={facts} />
          {toc.length > 0 && <nav aria-label="In this case study" className={k.s.toc}><ol>{toc.map(([id, t]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}</ol></nav>}
        </S>
        <S id="story" title={p.rich ? "The brief and the idea" : "The brief and the idea"}>
          {p.rich ? <div className={k.s.cols2}><div className={k.s.prose}><h3>The brief</h3><p>{p.overview}</p></div><div className={k.s.prose}><h3>The idea</h3><p>{p.description}</p></div></div>
            : <div className={k.s.prose}><p>{p.overview}</p><p>{p.description}</p></div>}
        </S>
        {p.features.length > 0 && <S id="features" title="What we built" tone="alt"><List k={k} items={p.features} /></S>}
        {p.gallery.length > 0 && <S id="gallery" title={p.rich ? "The experience" : "Gallery"} intro={p.rich && p.mobileFirst ? "Screens from the live campaign, designed for phones first." : undefined}><Gallery k={k} images={p.rich ? p.gallery : p.gallery.slice(0, 6)} alt={p.title} /></S>}
        {flags.reviewLabels && <S id="results" title="Results" tone={p.features.length ? "base" : "alt"}><Note k={k}>Verified campaign results have not been supplied for this project. They will be added only with client-approved figures.</Note></S>}
        {p.rich && p.services.length > 0 && <S id="services" title="Services behind it" tone="alt"><C variant="links" items={p.services.map((x) => ({ href: k.L(`services/${x.group.slug}/${x.service.slug}`), title: x.service.name, text: x.service.summary, meta: x.group.name, hue: x.group.hue }))} /></S>}
        {related.length > 0 && <S id="related" title="Related work" tone={p.rich ? "base" : "alt"}><C variant="projects" items={related.map(projectCard(k))} /></S>}
        <nav aria-label="More projects" className={k.s.pager}><Link href={k.L(`portfolio/${prev.slug}`)} rel="prev">← {prev.title}</Link><Link href={k.L(`portfolio/${next.slug}`)} rel="next">{next.title} →</Link></nav>
        {contactCta(k, `a project like ${p.title}`, svc)}
      </>,
    };
  }

  if (a === "film" && !b) {
    const reel = films.find((f) => f.key === "iconcept-showreel")!;
    return {
      title: "Film & showreel", description: "The iConcept showreel and selected films, CGI and animation.", crumbs: [{ label: "Film & showreel" }],
      body: <>
        <H eyebrow="Creative Production" title="Film & showreel" lede="Corporate films, commercials, CGI and animation, produced in the UAE and at our production hub in Kochi." hue={300} />
        <S id="reel"><ReelPlayer youtubeId={reel.youtubeId} poster={reel.poster} title="iConcept showreel" className={k.s.reel} priority sizes="(max-width: 1200px) 100vw, 1200px" /></S>
        <S id="films" title="Selected films" tone="alt">
          <ul className={k.s.films}>{films.filter((f) => f.key !== "iconcept-showreel").map((f) => (
            <li key={f.key}><ReelPlayer youtubeId={f.youtubeId} poster={f.poster} title={f.title} className={k.s.filmPlayer} sizes="(max-width: 700px) 100vw, 33vw" /><p>{f.href ? <Link href={k.L(f.href)}>{f.title}</Link> : f.title}</p></li>
          ))}</ul>
        </S>
        <S id="services" title="Production services"><C variant="links" items={serviceCards(k, findGroup("creative-production")!)} /></S>
        {contactCta(k, "a film")}
      </>,
    };
  }

  if (a === "ai" && !b) {
    const g = findGroup("ai-automation")!;
    return {
      title: "AI & Automation", description: g.summary, crumbs: [{ label: "AI & Automation" }],
      body: <>
        <H eyebrow="AI & Automation" title="AI that takes work off your team" lede={g.summary} hue={g.hue} actions={<><B href={k.L("lab/enquiry-agent")}>Try the agent demo</B><B href={k.L("services/ai-automation")} variant="secondary">All AI services</B></>} />
        <S id="services" title="Agents, workflows and assistants"><C variant="services" items={serviceCards(k, g)} /></S>
        <S id="demo" title="See a workflow run" intro="A simulated automation with a human approval step." tone="alt"><WorkflowRunner flows={flows} /></S>
        <S id="principles" title="How we keep it safe"><List k={k} items={["A person approves anything customer-facing until results are proven", "Agents only see the data a task needs", "Every action is logged and reviewable", "We measure time saved against a baseline"]} /></S>
        {flags.reviewLabels && <S id="proof" title="Proof"><Note k={k}>No AI case study is published yet. The Lab demos show the approach; client examples will be added after approval.</Note></S>}
        <S id="faq" title="Questions" tone="alt"><Faq k={k} items={g.services.flatMap((s) => s.faqs)} /></S>
        {contactCta(k, "an AI project")}
      </>,
    };
  }

  if (a === "solutions" && !b) return {
    title: "Business solutions", description: "Start from the outcome you need: launch a promotion, generate leads, show a product, automate work or tell your story.", crumbs: [{ label: "Solutions" }],
    body: <>
      <H eyebrow="Solutions" title="Start with what you need to achieve" lede="Each solution combines the services and the team needed for one business outcome." />
      <S id="goals"><C variant="services" items={solutions.map((s) => ({ href: k.L(`solutions/${s.slug}`), title: s.name, text: s.text, meta: s.groups.map((x) => findGroup(x)!.name).join(" + "), hue: findGroup(s.groups[0])!.hue }))} /></S>
      <S id="industries" title="By industry" tone="alt"><C variant="links" items={industries.map((i) => ({ href: k.L(`industries/${i.slug}`), title: i.name, text: i.text, meta: `${i.projects.length} projects` }))} /></S>
      {contactCta(k)}
    </>,
  };

  if (a === "solutions" && b) {
    const s = solutions.find((x) => x.slug === b); if (!s) notFound();
    const work = s.projects.map((x) => findProject(x)!);
    return {
      title: s.name, description: s.text, crumbs: [{ label: "Solutions", href: k.L("solutions") }, { label: s.name }],
      body: <>
        <H eyebrow="Solution" title={s.name} lede={s.text} hue={findGroup(s.groups[0])!.hue} media={work[0] ? { image: work[0].image } : undefined} actions={ask(k, "Plan this project", s.groups[0], s.name.toLowerCase())} />
        <S id="get" title="What you get"><Draft k={k} /><List k={k} items={s.deliverables} ordered /></S>
        <S id="who" title="Who works on it" tone="alt"><C variant="links" items={s.groups.map((x) => groupCard(k)(findGroup(x)!))} /></S>
        {(work.length > 0 || flags.reviewLabels) && <S id="portfolio" title="Closest work">{work.length ? <C variant="projects" items={work.map(projectCard(k))} /> : <Note k={k}>No published case study yet; see the <Link href={k.L("lab")}>Lab demos</Link>.</Note>}</S>}
        {contactCta(k, s.name, s.groups[0])}
      </>,
    };
  }

  if (a === "industries" && b) {
    const ind = industries.find((x) => x.slug === b); if (!ind) notFound();
    return {
      title: `${ind.name} campaigns`, description: ind.text, crumbs: [{ label: "Solutions", href: k.L("solutions") }, { label: ind.name }],
      body: <>
        <H eyebrow="Industry" title={ind.name} lede={ind.text} media={ind.projects[0] ? { image: ind.projects[0].image } : undefined} />
        <S id="clients" title="Brands we have worked with in this sector"><p className={k.s.clientList}>{Array.from(new Set(ind.projects.map((p) => p.client))).join(" · ")}</p></S>
        <S id="portfolio" title={`${ind.projects.length} published projects`} tone="alt"><C variant="projects" items={ind.projects.map(projectCard(k))} /></S>
        {contactCta(k)}
      </>,
    };
  }

  if (a === "lab" && !b) return {
    title: "Campaign & Innovation Lab", description: "Interactive demos of campaign mechanics, AI agents and automation. All simulations with mock data.", crumbs: [{ label: "Lab" }],
    body: <>
      <H eyebrow="Lab" title="Campaign & Innovation Lab" lede="Try the mechanics and automations we build. Every demo is a simulation with mock data; nothing is sent." actions={<B href={k.L("lab/enquiry-agent")}>Start with the AI agent</B>} />
      {(["Game", "AI", "Visual"] as const).filter((kind) => labDemos.some((d) => d.kind === kind)).map((kind, i) => (
        <S key={kind} id={kind.toLowerCase()} title={{ Game: "Campaign mechanics", AI: "AI & automation", Visual: "Visual tools" }[kind]} tone={i % 2 ? "alt" : "base"}>
          <C variant="links" items={labDemos.filter((d) => d.kind === kind).map((d) => ({ href: k.L(`lab/${d.slug}`), title: d.name, text: d.text, badge: "Interactive demo: simulation" }))} />
        </S>
      ))}
    </>,
  };

  if (a === "lab" && b) {
    const d = labDemos.find((x) => x.slug === b); if (!d) notFound();
    return {
      title: `${d.name} (demo)`, description: d.text, crumbs: [{ label: "Lab", href: k.L("lab") }, { label: d.name }],
      body: <>
        <H eyebrow={`Lab · ${d.kind}`} title={d.name} lede={d.text} />
        <S id="demo"><div className={k.s.demoStage}><DemoFor k={k} slug={d.slug} /></div></S>
        <S id="more" title="More demos" tone="alt"><C variant="links" items={labDemos.filter((x) => x.slug !== d.slug).slice(0, 4).map((x) => ({ href: k.L(`lab/${x.slug}`), title: x.name, text: x.text, badge: "Interactive demo: simulation" }))} /></S>
        {contactCta(k, d.kind === "AI" ? "an automation" : "a campaign")}
      </>,
    };
  }

  if (a === "about" && !b) return {
    // Information from the previous site's About page, adjusted only where the owner has since confirmed a fact
    // (125+ projects instead of "hundreds"; Dubai and Sharjah offices).
    title: "About iConcept", description: "Award-winning digital content and web solutions agency with 20+ years of delivery across the UAE, India and the UK.", crumbs: [{ label: "About" }],
    body: <>
      <H eyebrow="Our studio" title="About iConcept" lede="Award-winning digital content and web solutions agency with 20+ years of delivery across the UAE, India and the UK. We inspire ideas, innovate with technology, and deliver impact across web, content production and marketing." />
      <S id="numbers"><Facts k={k} items={company.stats.map((s) => ({ label: s.label, value: `${s.value}${s.suffix}` }))} /></S>
      <S id="story" title="Our story" tone="alt"><ul className={k.s.story}>
        <li><h3>Award-winning digital content and web agency</h3><p>Based in Dubai and Sharjah with a production hub in Kochi, we craft digital content, web solutions and marketing for government and private organisations worldwide.</p></li>
        <li><h3>20+ years of expertise</h3><p>From early web builds to AI-powered content, our team blends creativity with advanced technology to launch experiences that connect, engage and grow brands.</p></li>
        <li><h3>Global delivery, local agility</h3><p>Projects delivered across the UAE, India and the UK with multilingual capability, rapid support and culturally tuned storytelling.</p></li>
        <li><h3>Trusted results</h3><p>125+ projects completed across diverse industries, earning repeat partnerships through reliability, quality and measurable impact.</p></li>
      </ul></S>
      <S id="work" title="Case studies" intro="From CGI-powered product launches to gamified microsites and government portals. Explore a few of the stories that shaped our journey."><C variant="projects" items={featuredWork.slice(0, 3).map(projectCard(k))} /><p className={k.s.after}><B href={k.L("portfolio")}>View all projects</B></p></S>
      <S id="process" title="Our process" tone="alt"><List k={k} ordered items={["Research", "Concept design", "Implementation", "Testing"]} /><p className={k.s.after}><B href={k.L("approach")} variant="secondary">How we work</B></p></S>
      <S id="offices" title="Where we are"><ul className={k.s.offices}>{company.offices.map((o) => (
        <li key={o.city}><h3>{o.city}<small>{o.country}</small></h3><p>{o.role}</p>{o.address && <address>{o.address}</address>}</li>
      ))}</ul></S>
      {contactCta(k)}
    </>,
  };

  if (a === "approach" && !b) return {
    title: "How we work", description: "From brief to launch: how iConcept runs projects.", crumbs: [{ label: "How we work" }],
    body: <>
      <H eyebrow="Approach" title="How we work" lede="Clear stages, one accountable team and an approval at every step." />
      <S id="steps"><Draft k={k} /><List k={k} ordered items={["Brief: goals, audience, constraints and success measures", "Concept: ideas, mechanics and a prototype to react to", "Build: design, production and engineering in parallel", "Test: devices, accessibility, performance and load", "Launch and learn: monitoring, reporting and improvements"]} /></S>
      <S id="by" title="Process by capability" tone="alt"><div className={k.s.cols3}>{groups.slice(0, 6).map((g) => <List key={g.slug} k={k} title={g.name} items={g.process} ordered />)}</div></S>
      {contactCta(k)}
    </>,
  };

  if (a === "blog" && !b) {
    const arts = await getArticles();
    return {
      title: "Journal", description: "Articles from iConcept on campaigns, digital and creative work.", crumbs: [{ label: "Journal" }],
      body: <>
        <H eyebrow="Journal" title="Notes on campaigns, creativity and technology" lede="Articles from the iConcept blog." />
        <S id="list">{arts.length ? <C variant="articles" items={arts.map((x) => ({ href: k.L(`blog/${x.slug}`), title: x.title, meta: `${x.date} · ${x.mins} min read`, text: x.excerpt, image: x.image ?? undefined }))} />
          : <div className="ui-empty"><p><b>Articles are unavailable right now.</b> The blog could not be reached. Please try again later.</p></div>}</S>
        <S id="guides" title="Guides" tone="alt"><C variant="links" items={resources.map((r) => ({ href: k.L(`resources/${r.slug}`), title: r.name, text: r.text }))} /></S>
      </>,
    };
  }

  if (a === "blog" && b && !c) {
    const draft = (await draftMode()).isEnabled;
    const art = await getArticle(b, { draft }); if (!art) notFound();
    const more = (await getArticles()).filter((x) => x.slug !== b).slice(0, 3);
    const unpublished = art.status !== "publish";
    return {
      title: art.seoTitle?.replace(/\s*[|–-]\s*iConcept.*$/i, "") || art.title, description: (art.seoDescription || art.excerpt).slice(0, 160),
      crumbs: [{ label: "Journal", href: k.L("blog") }, { label: art.title }],
      ogType: "article", image: art.image ?? undefined, noindex: art.noindex || unpublished || draft,
      schema: [{
        "@context": "https://schema.org", "@type": "BlogPosting", headline: art.title, description: art.excerpt.slice(0, 200),
        datePublished: art.isoDate, dateModified: art.modified, author: { "@type": "Organization", name: art.author === "iConcept" ? "iConcept" : art.author },
        publisher: { "@id": `${SITE_URL}/#organization` }, mainEntityOfPage: `${SITE_URL}/blog/${art.slug}`, ...(art.image ? { image: art.image } : {}),
      }],
      body: <>
        {draft && <div className={k.s.previewBar} role="status"><b>Preview</b> {unpublished ? `This ${art.status} post is not published.` : "You are viewing the latest saved version."} <a href={`/api/preview/exit?slug=${art.slug}`}>Exit preview</a></div>}
        <H kind="feature" eyebrow={`${art.date} · ${art.mins} min read${art.categories[0] ? ` · ${art.categories[0]}` : ""}`} title={art.title} lede={art.excerpt.slice(0, 200)} media={art.image ? { image: art.image, alt: art.imageAlt } : undefined} />
        <S id="body"><article className={k.s.prose}><RichText nodes={art.body} /><p className={k.s.byline}>By {art.author}</p></article></S>
        {more.length > 0 && <S id="more" title="More articles" tone="alt"><C variant="articles" items={more.map((x) => ({ href: k.L(`blog/${x.slug}`), title: x.title, meta: x.date, image: x.image ?? undefined }))} /></S>}
        {contactCta(k)}
      </>,
    };
  }

  if (a === "resources" && !b) return {
    title: "Resources & guides", description: "Practical guides for planning campaigns, websites and AI automation.", crumbs: [{ label: "Resources" }],
    body: <>
      <H eyebrow="Resources" title="Guides for planning your next project" lede="Practical checklists written from our project experience." />
      <S id="list"><C variant="links" items={resources.map((r) => ({ href: k.L(`resources/${r.slug}`), title: r.name, text: r.text, badge: "Draft" }))} /></S>
      <S id="faq" title="Frequently asked questions" tone="alt"><B href={k.L("faq")}>Read the FAQs</B></S>
    </>,
  };

  if (a === "resources" && b) {
    const r = resources.find((x) => x.slug === b); if (!r) notFound();
    return {
      title: r.name, description: r.text, crumbs: [{ label: "Resources", href: k.L("resources") }, { label: r.name }],
      body: <>
        <H kind="feature" eyebrow="Guide" title={r.name} lede={r.text} />
        <S id="body"><article className={k.s.prose}><Draft k={k} /><nav aria-label="In this guide" className={k.s.toc}><ol>{r.sections.map((x, i) => <li key={i}><a href={`#g${i}`}>{x.h}</a></li>)}</ol></nav>{r.sections.map((x, i) => <section key={i} id={`g${i}`}><h2>{x.h}</h2><p>{x.p}</p></section>)}</article></S>
        {contactCta(k)}
      </>,
    };
  }

  if (a === "faq" && !b) return {
    schema: [faqSchema([...faqs, ...allServices.flatMap((s) => s.faqs)])],
    title: "FAQs", description: "Answers to common questions about iConcept.", crumbs: [{ label: "FAQs" }],
    body: <>
      <H eyebrow="FAQs" title="Frequently asked questions" lede="Short answers to the questions clients ask most." />
      <S id="general" title="About iConcept"><Faq k={k} items={faqs} /></S>
      <S id="services" title="About our services" tone="alt"><Faq k={k} items={allServices.flatMap((s) => s.faqs)} /></S>
      {contactCta(k)}
    </>,
  };

  if (a === "contact" && !b) return {
    title: "Contact", description: "Contact iConcept in Dubai, Sharjah or Kochi.", crumbs: [{ label: "Contact" }],
    body: <>
      <H eyebrow="Contact" title="Let’s talk about your project" lede="Send a message and the right team will reply. Prefer more structure? Use the brief builder." actions={<B href={k.L("start")} variant="secondary">Use the brief builder</B>} />
      {k.ContactBody && <k.ContactBody />}
    </>,
  };

  if (a === "start" && !b) return {
    title: "Start a project brief", description: "Build a project brief in five short steps.", crumbs: [{ label: "Start a project" }],
    body: <>
      <H eyebrow="Start a project" title="Build your brief in two minutes" lede="Five short steps. You can review everything before you send it." />
      <S id="brief"><BriefBuilder goals={solutions.map((s) => ({ slug: s.slug, name: s.name }))} groups={groups.map((g) => ({ name: g.name, services: g.services.map((s) => ({ name: s.name })) }))} /></S>
    </>,
  };

  if (a === "search" && !b) {
    const items = await searchIndex(k);
    return {
      title: "Search", description: "Search iConcept services, projects and articles.", crumbs: [{ label: "Search" }],
      body: <>
        <H eyebrow="Search" title="Find a service, project or article" />
        <S id="search"><Suspense fallback={<p className="ui-loading">Loading search…</p>}><SearchClient items={items} /></Suspense></S>
      </>,
    };
  }

  // Factual notices describing what this website actually does (checked against the code, December 2026).
  // Terms of use are not published until approved legal text exists.
  if ((a === "privacy" || a === "accessibility") && !b) {
    const mail = <a href={`mailto:${business.email}`}>{business.email}</a>;
    if (a === "privacy") return {
      title: "Privacy notice", description: "How the iConcept website handles your information: enquiries, cookies, videos and hosting.", crumbs: [{ label: "Privacy notice" }],
      body: <>
        <H eyebrow="Legal" title="Privacy notice" lede="How this website handles your information." />
        <S id="body"><article className={k.s.prose}>
          <h2>Who we are</h2>
          <p>This website is run by iConcept LLC, Dubai, United Arab Emirates. Questions about your information: {mail}.</p>
          <h2>Enquiries</h2>
          {process.env.NEXT_PUBLIC_ENQUIRY_MODE === "email-app"
            ? <p>The enquiry forms on this website do not send or store anything themselves. They open your own email app with a message addressed to {business.email}; it reaches us only if you send it. We use what you send us to reply to your enquiry.</p>
            : <p>When you send an enquiry, the website passes it to our email service, which delivers it to {business.email}. The website does not keep a copy. We use what you send us to reply to your enquiry.</p>}
          <p>If you contact us by WhatsApp or telephone, those services handle the conversation under their own terms.</p>
          <h2>Cookies and analytics</h2>
          <p>This website does not use analytics or advertising cookies. While you fill in a form, your browser keeps a draft in its session storage for up to 24 hours so nothing is lost if you move between pages; &ldquo;Clear form&rdquo; removes it. The draft stays in your browser.</p>
          <h2>Videos</h2>
          <p>Videos are shown as a still image until you press play. The video then loads from YouTube in its privacy-enhanced mode (youtube-nocookie.com), and YouTube&rsquo;s privacy policy applies.</p>
          <h2>Hosting</h2>
          <p>Like any website, our hosting and network providers process technical information such as IP addresses to deliver pages and protect the site from abuse.</p>
          <h2>Your requests</h2>
          <p>To ask what information you have sent us, or to have it corrected or deleted, email {mail}.</p>
          <p className={k.s.byline}>Last updated: 24 December 2026</p>
        </article></S>
      </>,
    };
    return {
      title: "Accessibility statement", description: "The accessibility standard the iConcept website aims for, how it was tested and how to report a problem.", crumbs: [{ label: "Accessibility statement" }],
      body: <>
        <H eyebrow="Legal" title="Accessibility statement" lede="We want everyone to be able to use this website." />
        <S id="body"><article className={k.s.prose}>
          <h2>Standard we aim for</h2>
          <p>We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.</p>
          <h2>How it was tested</h2>
          <p>Before launch the site was checked with automated accessibility testing and by hand: keyboard-only navigation, visible focus, form errors, reduced motion and phone, tablet and desktop layouts, in the Chrome, Safari and Firefox browser engines.</p>
          <h2>Known limitations</h2>
          <p>Embedded YouTube players and some client artwork come from third parties and may not meet every guideline.</p>
          <h2>Feedback</h2>
          <p>If something on this website is hard to use, tell us at {mail} and we will help.</p>
          <p className={k.s.byline}>Last reviewed: December 2026</p>
        </article></S>
      </>,
    };
  }

  if (a === "sitemap" && !b) {
    const arts = await getArticles();
    const paths = staticPaths(arts.map((x) => x.slug));
    const sections = [["Services", "services"], ["Work", "portfolio"], ["Film & AI", "film|ai"], ["Solutions & industries", "solutions|industries"], ["Lab", "lab"], ["About", "about|approach"], ["Journal & resources", "journal|resources|faq"], ["Contact", "contact|start|search"], ["Legal", "privacy|terms|accessibility"]] as const;
    return {
      title: "Sitemap", description: "Every page in this design prototype.", crumbs: [{ label: "Sitemap" }],
      body: <>
        <H eyebrow="Sitemap" title="Every page" lede={`${paths.length + 1} pages from ${pageTypes.length} templates.`} />
        <S id="map"><div className={k.s.sitemap}>{sections.map(([t, re]) => (
          <section key={t}><h2>{t}</h2><ul>{paths.filter((p) => new RegExp(`^(${re})(/|$)`).test(p.path)).map((p) => <li key={p.path}><Link href={k.L(p.path)}>{p.type === "article" ? arts.find((x) => x.slug === p.label)?.title ?? p.label : p.label === p.type ? p.path : p.label}</Link></li>)}</ul></section>
        ))}</div></S>
      </>,
    };
  }

  notFound();
}

/** Static params for the catch-all route. Blog articles are served by app/blog/[slug]. */
export async function siteParams() {
  return staticPaths([]).map((p) => ({ slug: p.path.split("/") }));
}

export { featuredWork };

// Concept E: "Spectrum". The recommended direction, built as one original system: each of the six capability
// groups owns a hue from the logo spiral, carried through navigation, cards, case studies and the footer.
// Dark stage for the story (hero, showreel), light surfaces for reading and deciding.
import Image from "next/image";
import Link from "next/link";
import s from "./e.module.css";
import { company, groups, featuredWork, solutions, workCategories, labDemos, findProject } from "../_site/model";
import { clientLogos, showreel } from "../_shared/content";
import { CountUp, ReelPlayer } from "../_shared/ui";
import { getArticles } from "../_site/journal";
import ESpectrum from "./ESpectrum";
import { L } from "./base";

export default async function ConceptE() {
  const arts = (await getArticles()).slice(0, 3);
  const bands = groups.map((g) => {
    const p = g.services.flatMap((x) => x.projects).map((x) => findProject(x)).find(Boolean);
    return {
      slug: g.slug, name: g.name, short: g.short, summary: g.summary, hue: g.hue, href: L(`services/${g.slug}`),
      services: g.services.map((x) => ({ name: x.name, href: L(`services/${g.slug}/${x.slug}`) })),
      project: p ? { title: p.title, client: p.client, image: p.image, href: L(`portfolio/${p.slug}`) } : undefined,
    };
  });
  return (
    <>
      <section className={s.hero} aria-labelledby="e-title">
        <div className={s.orb} aria-hidden="true" />
        <div className={s.heroText}>
          <p className={s.kicker}>{company.positioning}</p>
          <h1 id="e-title" className={s.heroTitle}>One team for the <span className={s.spectrumText}>whole spectrum</span> of digital work.</h1>
          <p className={s.heroLede}>Campaign microsites and games, films and CGI, websites, marketing and AI agents, planned and delivered together from Dubai, Sharjah and Kochi.</p>
          <div className={s.heroActions}>
            <Link href={L("start")} className={s.cta}>Start a project</Link>
            <Link href={L("portfolio")} className={s.ghost}>See 37 projects</Link>
          </div>
        </div>
        <div className={s.heroReel}>
          <ReelPlayer youtubeId={showreel.youtubeId} poster={showreel.poster} title="the iConcept showreel" className={s.reel} sizes="(max-width: 900px) 100vw, 50vw" priority />
        </div>
        <ul className={s.stats} aria-label="iConcept in numbers">
          {company.stats.map((st) => <li key={st.label}><strong><CountUp value={st.value} suffix={st.suffix} /></strong><span>{st.label}</span></li>)}
        </ul>
      </section>

      <section className={s.light} aria-labelledby="e-cap">
        <div className={s.inner}>
          <header className={s.head}><p className={s.label}>Capabilities</p><h2 id="e-cap">Six disciplines, one accountable team.</h2></header>
          <ESpectrum bands={bands} />
        </div>
      </section>

      <section className={s.light} aria-labelledby="e-work">
        <div className={s.inner}>
          <header className={s.head}>
            <p className={s.label}>Selected work</p><h2 id="e-work">Campaigns people take part in.</h2>
            <nav aria-label="Work categories" className={s.chips}>{workCategories.map((c) => <Link key={c.slug} href={L(`portfolio/category/${c.slug}`)} style={{ "--hue": c.hue } as React.CSSProperties}>{c.name}</Link>)}</nav>
          </header>
          <ul className={s.work}>
            {featuredWork.slice(0, 6).map((p, i) => (
              <li key={p.slug} className={i === 0 ? s.workWide : undefined} style={{ "--hue": workCategories.find((c) => c.slug === p.categorySlug)?.hue } as React.CSSProperties}>
                <Link href={L(`portfolio/${p.slug}`)}>
                  <span className={s.workImg}><Image src={p.image} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" /></span>
                  <span className={s.workMeta}>{p.client} · {p.category}</span>
                  <span className={s.workTitle}>{p.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={s.more}><Link href={L("portfolio")}>All 37 projects →</Link></p>
        </div>
      </section>

      <section className={s.tinted} aria-labelledby="e-sol">
        <div className={s.inner}>
          <header className={s.head}><p className={s.label}>Solutions</p><h2 id="e-sol">Or start from the outcome you need.</h2></header>
          <ol className={s.solutions}>
            {solutions.map((x) => {
              const hue = groups.find((g) => g.slug === x.groups[0])!.hue;
              return <li key={x.slug} style={{ "--hue": hue } as React.CSSProperties}><Link href={L(`solutions/${x.slug}`)}><b>{x.name}</b><span>{x.text}</span></Link></li>;
            })}
          </ol>
        </div>
      </section>

      <section className={s.dark} aria-labelledby="e-lab">
        <div className={s.inner}>
          <header className={s.head}><p className={s.label}>Campaign & Innovation Lab</p><h2 id="e-lab">Try the mechanics and the automations.</h2><p className={s.sub}>Every demo is a simulation with mock data. Nothing is sent.</p></header>
          <ul className={s.lab}>
            {labDemos.map((d) => <li key={d.slug}><Link href={L(`lab/${d.slug}`)}><small>{d.kind}</small><b>{d.name}</b><span>{d.text}</span></Link></li>)}
          </ul>
        </div>
      </section>

      {arts.length > 0 && (
        <section className={s.light} aria-labelledby="e-journal">
          <div className={s.inner}>
            <header className={s.head}><p className={s.label}>Journal</p><h2 id="e-journal">Notes from the team.</h2></header>
            <ul className={s.articles}>
              {arts.map((a) => <li key={a.slug}><Link href={L(`blog/${a.slug}`)}>{a.image && <span className={s.artImg}><Image src={a.image} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" /></span>}<small>{a.date} · {a.mins} min</small><b>{a.title}</b></Link></li>)}
            </ul>
          </div>
        </section>
      )}

      <section className={s.logos} aria-labelledby="e-clients">
        <div className={s.inner}>
          <header className={s.head}><p className={s.label}>Our clients</p><h2 id="e-clients">Brands and organisations we have worked with.</h2></header>
          <ul>{clientLogos.map((c) => <li key={c.src} data-dark={c.dark || undefined}><Image src={c.src} alt={c.alt} fill sizes="(max-width: 760px) 30vw, 180px" /></li>)}</ul>
        </div>
      </section>
    </>
  );
}

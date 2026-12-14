import type { Metadata } from "next";
import JsonLd from "../../components/JsonLd";
import { getProjectBySlug, portfolioProjects } from "@/data/portfolio";
import { SITE_URL } from "@/lib/site";

type Props = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return portfolioProjects.map((p) => ({ slug: p.slug }));
}

function caseStudyTitle(title: string, category: string) {
  const full = `${title}: ${category} Case Study`;
  // Keep titles near the 60-character guideline once " | iConcept" is appended.
  return full.length <= 52 ? full : title;
}

export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: { absolute: "Project not found | iConcept" }, robots: { index: false } };

  const title = caseStudyTitle(project.title, project.category);
  const description = project.overview.slice(0, 160);
  const url = `/portfolio/${slug}`;

  return {
    title: { absolute: `${title} | iConcept` },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: `${title} | iConcept`,
      description,
      images: [{ url: project.heroImage, alt: project.title }],
    },
  };
}

export default async function Layout({ children, params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  return (
    <>
      {project && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: project.title,
            headline: project.title,
            description: project.overview,
            url: `${SITE_URL}/portfolio/${slug}`,
            image: new URL(project.heroImage, SITE_URL).toString(),
            dateCreated: project.year,
            genre: project.category,
            keywords: project.tags.join(", "),
            sourceOrganization: { "@id": `${SITE_URL}/#organization` },
            ...(project.client && project.client !== "Various Brands"
              ? { funder: { "@type": "Organization", name: project.client } }
              : {}),
          }}
        />
      )}
      {children}
    </>
  );
}

import type { MetadataRoute } from "next";
import { portfolioProjects } from "@/data/portfolio";
import { getAllPostSlugs } from "@/lib/wordpress";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/services/web-solutions", priority: 0.9 },
  { path: "/services/marketing-services", priority: 0.9 },
  { path: "/services/content-production", priority: 0.9 },
  { path: "/portfolio", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  { path: "/blog", priority: 0.7 },
  { path: "/contact", priority: 0.8 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  let postSlugs: string[] = [];
  try {
    postSlugs = await getAllPostSlugs();
  } catch {
    // Blog API unreachable: still publish the rest of the sitemap.
  }

  return [
    ...STATIC_ROUTES.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      priority,
    })),
    ...portfolioProjects.map((p) => ({
      url: `${SITE_URL}/portfolio/${p.slug}`,
      priority: 0.6,
    })),
    ...postSlugs.map((slug) => ({
      url: `${SITE_URL}/blog/${slug}`,
      priority: 0.6,
    })),
  ];
}

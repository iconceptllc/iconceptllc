import type { MetadataRoute } from "next";
import { getAllPostSummaries } from "@/lib/wordpress";
import { SITE_URL } from "@/lib/site";
import { staticPaths, isIndexable } from "@/app/_site/model";

export const revalidate = 3600;

// Google ignores <priority> and <changefreq>, and only trusts <lastmod> when it is accurate, so lastmod is
// set only where a real modification date exists (blog posts). Only canonical, indexable, published URLs.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // No try/catch on purpose: if WordPress is down, regeneration fails and Next.js keeps serving the last
  // good sitemap instead of one without the blog URLs. Drafts never appear: summaries are status=publish.
  const posts = await getAllPostSummaries();
  return [
    { url: SITE_URL },
    ...staticPaths([]).filter((p) => isIndexable(p.path)).map((p) => ({ url: `${SITE_URL}/${p.path}` })),
    ...posts.filter((p) => !p.noindex).map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(`${p.modified_gmt}Z`) })),
  ];
}

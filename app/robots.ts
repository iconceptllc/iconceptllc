import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Search and AI-answer crawlers may read the public site. /api is never useful to index.
// Preview deployments are kept out of search by the X-Robots-Tag header (next.config.ts), not by robots.txt,
// so crawlers that do fetch a preview URL still see the noindex instruction.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

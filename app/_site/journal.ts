// Blog ("Journal") content from headless WordPress, mapped to the site's own article contract.
// Bodies are sanitised on the server into an allow-listed node tree (lib/cms/sanitize.ts) and rendered by
// <RichText>; WordPress HTML is never injected. Outages throw (see lib/wordpress.ts): pages keep their last
// good copy instead of turning into empty lists.
import "server-only";
import {
  getPublishedPosts, getPostBySlug, getAllPostSummaries, featuredImage, toPlainText, formatDate, readingTime,
  categoryNames, authorName, isNoindex, WP_HOST, type ValidPost,
} from "@/lib/wordpress";
import { sanitizeHtml, textOf, type RichNode } from "@/lib/cms/sanitize";

export type Article = {
  slug: string; title: string; excerpt: string; date: string; isoDate: string; modified: string;
  image: string | null; imageAlt: string; mins: number; categories: string[]; author: string;
  seoTitle?: string; seoDescription?: string; noindex: boolean; status: ValidPost["status"];
};
export type FullArticle = Article & { body: RichNode[] };

const IMAGE_HOSTS = [WP_HOST, "blog.iconceptme.com", "www.iconceptme.com", "iconceptme.com"];
const SITE_HOSTS = ["www.iconceptme.com", "iconceptme.com"];

function toArticle(p: ValidPost): Article {
  const img = featuredImage(p);
  const text = toPlainText(p.content.rendered);
  return {
    slug: p.slug,
    title: toPlainText(p.title.rendered),
    excerpt: toPlainText(p.excerpt.rendered).replace(/\s*\[(?:…|&hellip;|\.\.\.)\]\s*$/, "…").slice(0, 220),
    date: formatDate(p.date),
    isoDate: p.date,
    modified: `${p.modified_gmt}Z`,
    image: img?.url ?? null,
    imageAlt: img?.alt ?? "",
    mins: readingTime(text),
    categories: categoryNames(p),
    author: authorName(p),
    seoTitle: p.yoast_head_json?.title ? toPlainText(p.yoast_head_json.title) : undefined,
    seoDescription: p.yoast_head_json?.description ? toPlainText(p.yoast_head_json.description) : undefined,
    noindex: isNoindex(p),
    status: p.status,
  };
}

/** Published articles, newest first. Throws WordPressUnavailableError on an outage. */
export async function getArticles(): Promise<Article[]> {
  return (await getPublishedPosts(12)).map(toArticle);
}

/** Slugs of every published article (all API pages). */
export async function getArticleSlugs(): Promise<string[]> {
  return (await getAllPostSummaries()).map((p) => p.slug);
}

/** One article. With draft=true (Draft Mode only) unpublished revisions are returned too. */
export async function getArticle(slug: string, opts: { draft?: boolean } = {}): Promise<FullArticle | null> {
  const p = await getPostBySlug(slug, { draft: opts.draft });
  if (!p) return null;
  const body = sanitizeHtml(p.content.rendered, { imageHosts: IMAGE_HOSTS, siteHosts: SITE_HOSTS });
  return { ...toArticle(p), mins: readingTime(textOf(body)), body };
}

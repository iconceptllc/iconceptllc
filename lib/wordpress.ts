// Headless WordPress client. Read-only, typed and validated.
//
//   WORDPRESS_API_URL       REST base (default: the live blog). Local tests point it at the mock server.
//   WORDPRESS_PREVIEW_AUTH  Authorization header value used ONLY in Draft Mode to read unpublished posts
//                           (WordPress application password: "Basic base64(user:app-password)"). Never sent
//                           to the browser, never used for published content.
//
// Outage policy: a fetch or HTTP failure, or a response that is not the expected shape, throws
// WordPressUnavailableError. During ISR revalidation Next.js then keeps serving the last good page (and a
// build fails loudly instead of publishing pages or a sitemap without blog URLs). Only a valid, successful
// response with no matching post counts as "not found".
import "server-only";
import type { WPPost } from "@/types/wordpress";
import { array, literal, number, object, optional, partition, string, boolean } from "@/lib/cms/contract";

export const WP_API = (process.env.WORDPRESS_API_URL ?? "https://blog.iconceptme.com/wp-json/wp/v2").replace(/\/$/, "");
export const WP_HOST = new URL(WP_API).host;
/** Cache tag for every published-content fetch; the revalidation webhook expires it. */
export const WP_TAG = "wp-posts";

export class WordPressUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "WordPressUnavailableError";
  }
}

const rendered = object({ rendered: string({ max: 500_000 }) });
const media = object({
  source_url: optional(string({ max: 2000 })),
  alt_text: optional(string({ max: 500 })),
  media_details: optional(object({ sizes: optional((x: unknown) => ({ ok: true as const, value: x as Record<string, { source_url?: string }> })) })),
});
const term = object({ name: string({ max: 200 }), taxonomy: optional(string({ max: 50 })) });
/** Contract for one post. Fields not listed here are dropped. */
const postContract = object({
  id: number({ int: true, min: 1 }),
  slug: string({ min: 1, max: 200, pattern: /^[a-z0-9-]+$/ }),
  status: literal("publish", "draft", "pending", "future", "private"),
  date: string({ min: 10 }),
  modified_gmt: string({ min: 10 }),
  title: rendered,
  excerpt: rendered,
  content: rendered,
  yoast_head_json: optional(object({
    title: optional(string({ max: 300 })),
    description: optional(string({ max: 1000 })),
    robots: optional(object({ index: optional(string({ max: 20 })) })),
  })),
  sticky: optional(boolean),
  _embedded: optional(object({
    author: optional(array(object({ name: optional(string({ max: 200 })) }))),
    "wp:featuredmedia": optional(array(media)),
    "wp:term": optional(array(array(term))),
  })),
});
export type ValidPost = ReturnType<typeof postContract> extends infer R ? (R extends { ok: true; value: infer V } ? V : never) : never;

type FetchMode = { draft?: boolean };

async function wpFetch(pathAndQuery: string, mode: FetchMode = {}): Promise<Response> {
  const url = `${WP_API}${pathAndQuery}`;
  const init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = mode.draft
    ? { cache: "no-store", headers: process.env.WORDPRESS_PREVIEW_AUTH ? { Authorization: process.env.WORDPRESS_PREVIEW_AUTH } : {} }
    : { next: { revalidate: 300, tags: [WP_TAG] } };
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  } catch (cause) {
    throw new WordPressUnavailableError(`WordPress API unreachable: ${pathAndQuery}`, { cause });
  }
  if (!res.ok) throw new WordPressUnavailableError(`WordPress API returned ${res.status}: ${pathAndQuery}`);
  return res;
}

async function listOf(res: Response, label: string): Promise<ValidPost[]> {
  let body: unknown;
  try { body = await res.json(); } catch (cause) { throw new WordPressUnavailableError(`WordPress returned invalid JSON (${label})`, { cause }); }
  if (!Array.isArray(body)) throw new WordPressUnavailableError(`WordPress returned an unexpected shape (${label})`);
  const { items, rejected } = partition(postContract, body, label);
  if (rejected.length) console.warn(`[wordpress] ${rejected.length} field error(s) in ${label}; invalid posts skipped:`, rejected.slice(0, 5));
  return items;
}

const PUBLISHED = "status=publish";

/** First page of published posts (newest first), with embeds. */
export async function getPublishedPosts(perPage = 12): Promise<ValidPost[]> {
  const posts = await listOf(await wpFetch(`/posts?_embed&per_page=${perPage}&page=1&${PUBLISHED}`), "posts");
  return posts.filter((p) => p.status === "publish"); // belt and braces: never list anything unpublished
}

/** One published post, or (in Draft Mode, authenticated) the latest revision of any status. */
export async function getPostBySlug(slug: string, mode: FetchMode = {}): Promise<ValidPost | null> {
  if (!/^[a-z0-9-]{1,200}$/.test(slug)) return null;
  const status = mode.draft ? "status=publish,draft,pending,future,private&context=view" : PUBLISHED;
  const posts = await listOf(await wpFetch(`/posts?_embed&slug=${slug}&${status}`, mode), `post ${slug}`);
  const p = posts.find((x) => x.slug === slug) ?? null;
  if (!p) return null;
  if (!mode.draft && p.status !== "publish") return null;
  return p;
}

export type PostSummary = { slug: string; modified_gmt: string; noindex: boolean };
// title is required so a record the full-post contract would reject never reaches the sitemap or static params
const summaryContract = object({ slug: string({ min: 1, max: 200, pattern: /^[a-z0-9-]+$/ }), modified_gmt: string({ min: 10 }), title: rendered, yoast_head_json: optional(object({ robots: optional(object({ index: optional(string({ max: 20 })) })) })), status: optional(literal("publish", "draft", "pending", "future", "private")) });

/** Every published post (all pages of the API), for static params and the sitemap. */
export async function getAllPostSummaries(): Promise<PostSummary[]> {
  const all: PostSummary[] = [];
  let page = 1; let totalPages = 1;
  do {
    const res = await wpFetch(`/posts?per_page=100&page=${page}&${PUBLISHED}&_fields=slug,modified_gmt,status,title,yoast_head_json.robots`);
    let body: unknown;
    try { body = await res.json(); } catch (cause) { throw new WordPressUnavailableError("WordPress returned invalid JSON (summaries)", { cause }); }
    if (!Array.isArray(body)) throw new WordPressUnavailableError("WordPress returned an unexpected shape (summaries)");
    const { items } = partition(summaryContract, body, "summaries");
    all.push(...items.filter((x) => !x.status || x.status === "publish").map((x) => ({ slug: x.slug, modified_gmt: x.modified_gmt, noindex: x.yoast_head_json?.robots?.index === "noindex" })));
    totalPages = parseInt(res.headers.get("X-WP-TotalPages") ?? "1", 10) || 1;
    page += 1;
  } while (page <= totalPages && page <= 50);
  return all;
}

/* ---------- field helpers (validated post in, plain values out) */

export function featuredImage(post: ValidPost, size: "large" | "full" = "large"): { url: string; alt: string } | null {
  const m = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!m) return null;
  const sizes = m.media_details?.sizes ?? {};
  const url = (size === "large" ? sizes.large?.source_url ?? sizes.medium_large?.source_url : sizes.full?.source_url) ?? m.source_url;
  return url ? { url, alt: m.alt_text ?? "" } : null;
}

export const authorName = (p: ValidPost) => p._embedded?.author?.[0]?.name ?? "iConcept";
export const categoryNames = (p: ValidPost) => (p._embedded?.["wp:term"]?.[0] ?? []).filter((t) => !t.taxonomy || t.taxonomy === "category").map((t) => t.name);
/** Editors can set a post to noindex in Yoast; the site honours it. */
export const isNoindex = (p: ValidPost) => p.yoast_head_json?.robots?.index === "noindex";

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };
/** WordPress "rendered" fields are HTML. Strip tags and decode entities for titles, meta tags and JSON-LD. */
export function toPlainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
}

export function readingTime(text: string): number {
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 200));
}

export type { WPPost };

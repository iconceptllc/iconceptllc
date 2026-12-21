// Blog articles from WordPress. Known posts are built ahead of time; a post published later renders on its
// first request and is then cached (ISR). An unknown slug is a 404; a WordPress outage keeps the last good copy.
import { kit } from "../../_spectrum/kit";
import { siteRoute } from "../../_site/route";
import { getArticleSlugs } from "../../_site/journal";

type Props = { params: Promise<{ slug: string }> };
const route = siteRoute(kit);

export const revalidate = 300;
export async function generateStaticParams() {
  return (await getArticleSlugs()).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return route.generateMetadata({ params: Promise.resolve({ slug: ["blog", slug] }) });
}
export default async function BlogArticle({ params }: Props) {
  const { slug } = await params;
  return route.Page({ params: Promise.resolve({ slug: ["blog", slug] }) });
}

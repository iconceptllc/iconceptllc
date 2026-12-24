// Every inner page: one catch-all route rendering the shared templates (app/_site/pages.tsx) with the
// Spectrum kit. All paths are generated at build time; any other path is a real 404 (dynamicParams = false).
// Blog articles have their own route (app/blog/[slug]) so new WordPress posts work without a rebuild.
import { kit } from "../_spectrum/kit";
import { siteRoute } from "../_site/route";
import { siteParams } from "../_site/pages";

const route = siteRoute(kit);
export const dynamicParams = false;
export const generateStaticParams = siteParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;

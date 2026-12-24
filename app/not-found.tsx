import type { Metadata } from "next";
import { kit } from "./_spectrum/kit";
import { SiteNotFound } from "./_site/route";

// No robots field here: Next.js already adds exactly one noindex robots meta to not-found responses (E9).
export const metadata: Metadata = { title: { absolute: "Page not found | iConcept" } };

export default function NotFound() {
  return <SiteNotFound k={kit} />;
}

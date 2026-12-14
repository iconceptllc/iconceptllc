import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Website Design & Development Company in Dubai | iConcept" },
  description:
    "Custom websites, e-commerce and campaign microsites built in Dubai by iConcept for brands like Americana, Almarai and Persil. Fast, bilingual, SEO-ready.",
  alternates: { canonical: "/services/web-solutions" },
  openGraph: {
    url: "/services/web-solutions",
    title: "Website Design & Development Company in Dubai | iConcept",
    description:
      "Custom websites, e-commerce and campaign microsites built in Dubai by iConcept for brands like Americana, Almarai and Persil. Fast, bilingual, SEO-ready.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

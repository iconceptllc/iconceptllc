import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Video, CGI & Content Production in Dubai | iConcept" },
  description:
    "Corporate films, CGI and AI video, animation, podcasts and social content produced by iConcept's in-house team in Dubai and Kochi.",
  alternates: { canonical: "/services/content-production" },
  openGraph: {
    url: "/services/content-production",
    title: "Video, CGI & Content Production in Dubai | iConcept",
    description:
      "Corporate films, CGI and AI video, animation, podcasts and social content produced by iConcept's in-house team in Dubai and Kochi.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

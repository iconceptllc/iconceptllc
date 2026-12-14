import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Digital Agency Services in Dubai | iConcept" },
  description:
    "Websites, FMCG promotion microsites, digital and social media marketing, AI and CGI content, corporate films, podcasts and AI solutions from one Dubai team.",
  alternates: { canonical: "/services" },
  openGraph: {
    url: "/services",
    title: "Digital Agency Services in Dubai | iConcept",
    description:
      "Websites, FMCG promotion microsites, digital and social media marketing, AI and CGI content, corporate films, podcasts and AI solutions from one Dubai team.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

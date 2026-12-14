import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Digital & Social Media Marketing Agency in Dubai | iConcept" },
  description:
    "Digital marketing, SEO, social media marketing and campaign management from iConcept, a Dubai agency helping brands grow across the UAE and GCC.",
  alternates: { canonical: "/services/marketing-services" },
  openGraph: {
    url: "/services/marketing-services",
    title: "Digital & Social Media Marketing Agency in Dubai | iConcept",
    description:
      "Digital marketing, SEO, social media marketing and campaign management from iConcept, a Dubai agency helping brands grow across the UAE and GCC.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

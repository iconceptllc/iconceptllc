import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Contact iConcept, Business Bay, Dubai | iConcept" },
  description:
    "Get a proposal from iConcept. Office 906, Capital Golden Tower, Business Bay, Dubai. Call +971 50 369 0637 or WhatsApp +971 58 958 8080.",
  alternates: { canonical: "/contact" },
  openGraph: {
    url: "/contact",
    title: "Contact iConcept, Business Bay, Dubai | iConcept",
    description:
      "Get a proposal from iConcept. Office 906, Capital Golden Tower, Business Bay, Dubai. Call +971 50 369 0637 or WhatsApp +971 58 958 8080.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

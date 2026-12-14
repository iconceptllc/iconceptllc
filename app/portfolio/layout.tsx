import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Portfolio: Microsites, Websites, CGI & Film Work | iConcept" },
  description:
    "Selected work by iConcept for Almarai, Americana, Snickers, Persil, Henkel, L'Oréal and more: promotion microsites, websites, games, CGI and video.",
  alternates: { canonical: "/portfolio" },
  openGraph: {
    url: "/portfolio",
    title: "Portfolio: Microsites, Websites, CGI & Film Work | iConcept",
    description:
      "Selected work by iConcept for Almarai, Americana, Snickers, Persil, Henkel, L'Oréal and more: promotion microsites, websites, games, CGI and video.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "About iConcept, a Dubai Digital Agency with 20+ Years | iConcept" },
  description:
    "Meet iConcept LLC: an award-winning Dubai digital agency with 20+ years delivering websites, campaign microsites, CGI, film and AI work across the UAE, GCC, India and the UK.",
  alternates: { canonical: "/about" },
  openGraph: {
    url: "/about",
    title: "About iConcept, a Dubai Digital Agency Since 20+ Years | iConcept",
    description:
      "Meet iConcept LLC: an award-winning Dubai digital agency with 20+ years delivering websites, campaign microsites, CGI, film and AI work across the UAE, GCC, India and the UK.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

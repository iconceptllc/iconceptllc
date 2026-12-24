import type { Metadata } from "next";
import { business } from "@/config/business";

const e164 = (n: string | null) => (n ? n.replace(/[^\d+]/g, "") : undefined);

export const SITE_URL = "https://www.iconceptme.com";
export const SITE_NAME = "iConcept";

export const DEFAULT_TITLE =
  "Digital Agency in Dubai: Web, CGI, Film & AI | iConcept";
export const DEFAULT_DESCRIPTION =
  "iConcept is a creative digital agency in the UAE with 20+ years of experience: websites, FMCG promotion microsites and games, CGI and AI content, corporate films, marketing and AI automation.";

// Default share image: the iConcept showreel poster (existing brand asset).
// TODO(owner): replace with a purpose-made 1200x630 image when available.
export const DEFAULT_SHARE_IMAGE = {
  url: "/video-posters/iconcept-showreel.webp",
  width: 960,
  height: 540,
  alt: "iConcept",
};

export const TITLE_MAX = 60;

/**
 * First candidate that fits in ~60 characters (Google truncates longer titles).
 * If none fits, the last candidate is cut at a word boundary.
 */
export function fitTitle(...candidates: string[]): string {
  const fit = candidates.find((c) => c.length <= TITLE_MAX);
  if (fit) return fit;
  const last = candidates[candidates.length - 1];
  const cut = last.slice(0, TITLE_MAX + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,:;–-]+$/, "");
}

type ShareImage = { url: string; width?: number; height?: number; alt?: string };

/**
 * Full metadata for one page. Next.js replaces (does not merge) a parent's
 * openGraph/twitter objects, so every page gets the complete set here.
 */
export function pageMetadata({
  title,
  description,
  path,
  images,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  images?: ShareImage[];
  type?: "website" | "article";
}): Metadata {
  const shareImages = images?.length ? images : [DEFAULT_SHARE_IMAGE];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: "en_AE",
      type,
      url: path,
      title,
      description,
      images: shareImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: shareImages.map((i) => i.url),
    },
  };
}

export const SOCIAL_PROFILES = [...business.social];

export function organizationJsonLd() {
  const dubai = business.offices.find((o) => o.city === "Dubai");
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${SITE_URL}/#organization`,
    name: business.name,
    legalName: business.legalName,
    url: SITE_URL,
    logo: `${SITE_URL}/iconcept-logo.png`,
    image: `${SITE_URL}/iconcept-logo.png`,
    description: DEFAULT_DESCRIPTION,
    email: business.email,
    telephone: business.phone.status !== "pending" ? e164(business.phone.number) : undefined,
    contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", telephone: e164(business.phone.number), email: business.email, areaServed: "AE" }],
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: [...business.hours.days], opens: business.hours.opens, closes: business.hours.closes }],
    address: dubai?.address
      ? { "@type": "PostalAddress", streetAddress: "Office 906, Capital Golden Tower", addressLocality: "Business Bay, Dubai", addressCountry: "AE" }
      : undefined,
    areaServed: [...business.areaServed],
    slogan: business.philosophy.join(" "),
    sameAs: SOCIAL_PROFILES,
    knowsAbout: [
      "Website design and development",
      "Campaign microsites",
      "Online gamification",
      "Digital marketing",
      "Social media marketing",
      "AI and CGI content",
      "Corporate film production",
      "AI agents and automation",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={query}`, "query-input": "required name=query" },
  };
}

export function breadcrumbJsonLd(items: { label: string; href?: string }[], current: string) {
  const list = [{ label: "Home", href: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: list.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: `${SITE_URL}${c.href ?? current}`.replace(/\/$/, "") || SITE_URL,
    })),
  };
}

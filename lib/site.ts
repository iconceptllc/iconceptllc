export const SITE_URL = "https://www.iconceptme.com";
export const SITE_NAME = "iConcept";

export const DEFAULT_TITLE =
  "Digital Agency in Dubai: Web, CGI, Film & AI | iConcept";
export const DEFAULT_DESCRIPTION =
  "iConcept is a Dubai digital agency with 20+ years of experience building websites, FMCG promotion microsites, CGI and AI content, corporate films and podcasts for brands across the GCC.";

export const SOCIAL_PROFILES = [
  "https://www.instagram.com/iconceptllc/",
  "https://www.facebook.com/iconceptllc",
  "https://www.youtube.com/@iconceptllc",
  "https://www.linkedin.com/company/iconcept-llc/",
];

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${SITE_URL}/#organization`,
    name: "iConcept",
    legalName: "iConcept LLC",
    url: SITE_URL,
    logo: `${SITE_URL}/iconcept-logo.png`,
    image: `${SITE_URL}/iconcept-logo.png`,
    description: DEFAULT_DESCRIPTION,
    email: "contact@iconceptme.com",
    telephone: "+971503690637",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Office 906, Capital Golden Tower",
      addressLocality: "Business Bay, Dubai",
      addressCountry: "AE",
    },
    areaServed: ["AE", "SA", "QA", "KW", "BH", "OM"],
    sameAs: SOCIAL_PROFILES,
    knowsAbout: [
      "Website design and development",
      "Campaign microsites",
      "Digital marketing",
      "Social media marketing",
      "AI and CGI content",
      "Corporate film production",
      "Podcast production",
      "AI solutions",
    ],
  };
}


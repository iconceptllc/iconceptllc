// Shared, real content for the Phase 3 concepts (local prototypes only).
// Facts come from the owner-confirmed list in CLAUDE.md; projects come from data/portfolio.ts.
// Anything not confirmed is marked `placeholder: true` and shown with a visible label.
import { portfolioProjects, type PortfolioProject } from "@/data/portfolio";
import { videos } from "@/lib/videos";
import { groups } from "../_site/model";

export const brand = {
  name: "iConcept",
  philosophy: ["Inspire.", "Innovate.", "Impact."],
  positioning: "An established, award-winning creative digital agency in the UAE.",
  email: "contact@iconceptme.com",
  offices: ["Dubai, UAE", "Sharjah, UAE"],
  productionHub: "Kochi, India",
  // Published address on the current site (exact addresses still to be confirmed by the owner).
  publishedAddress: "Office 906, Capital Golden Tower, Business Bay, Dubai",
};

// Owner-confirmed figures (2026-12-14). Award details are not confirmed, so no award names are shown.
export const stats = [
  { value: 20, suffix: "+", label: "years of experience" },
  { value: 125, suffix: "+", label: "projects delivered" },
  { value: 20, suffix: "", label: "countries" },
  { value: 24, suffix: "", label: "awards" },
  { value: 95, suffix: "%", label: "client satisfaction" },
];

export type Proof = "case-studies" | "capability";

export type Service = { name: string; proof: Proof; slugs?: string[]; slug?: string };
export type Pillar = { id: string; title: string; short: string; summary: string; href: string; services: Service[] };

// Phase 3B: pillars come from the shared six-group IA in ../_site/model.ts. hrefs are relative to a concept
// (each concept prefixes them with its own base path, e.g. /concepts/a).
export const pillars: Pillar[] = groups.map((g) => ({
  id: g.slug,
  title: g.name,
  short: g.short,
  summary: g.summary,
  href: `services/${g.slug}`,
  services: g.services.map((sv) => ({ name: sv.name, proof: sv.proof, slugs: sv.projects, slug: sv.slug })),
}));
export const pillarHues = groups.map((g) => g.hue);

export type ProjectCard = {
  slug: string;
  title: string;
  client: string;
  category: string;
  year: string;
  image: string;
  summary: string;
  youtubeId?: string | null;
  href: string;
};

const pick = (p: PortfolioProject): ProjectCard => {
  const key = p.heroVideo || p.videoSrc;
  return {
    slug: p.slug,
    title: p.title,
    client: p.client,
    category: p.category,
    year: p.year,
    // Video projects have no /works image; their YouTube poster is the real cover.
    image: key ? videos[key]?.poster ?? p.heroImage : p.heroImage,
    summary: p.subtitle || p.overview,
    youtubeId: key ? videos[key]?.youtubeId : undefined,
    href: `portfolio/${p.slug}`,
  };
};

export const projectBySlug = (slug: string) => {
  const p = portfolioProjects.find((x) => x.slug === slug);
  return p ? pick(p) : undefined;
};

// A balanced selection across disciplines (all real, published projects).
export const featuredSlugs = [
  "snickers-football-game",
  "loreal-memory-game",
  "anamorphic-billboard",
  "alpro-scan-and-win",
  "cgi-product-visualization",
  "galaxy-chocowonderland",
  "corporate-video",
  "henkel-unlock-big-wins",
];
export const featured: ProjectCard[] = featuredSlugs.map((s) => projectBySlug(s)).filter(Boolean) as ProjectCard[];
export const allProjects: ProjectCard[] = portfolioProjects.map(pick);
export const projectCount = portfolioProjects.length;

export const showreel = { youtubeId: videos["iconcept-showreel"].youtubeId, poster: videos["iconcept-showreel"].poster };

// Client logos already shown on the live site (public/clients). Used as a trust strip.
// Client logos already published on the live site. `dark` marks artwork drawn in white, which needs a dark tile.
export const clientLogos: { src: string; alt: string; dark?: boolean }[] = [
  { src: "/clients/almarai.svg", alt: "Almarai" },
  { src: "/clients/persil.svg", alt: "Persil" },
  { src: "/clients/galaxy.svg", alt: "Galaxy" },
  { src: "/clients/snickers.svg", alt: "Snickers" },
  { src: "/clients/americana.webp", alt: "Americana" },
  { src: "/clients/alpro.webp", alt: "Alpro", dark: true },
  { src: "/clients/uae-ministry-of-public-works.webp", alt: "UAE Ministry of Public Works" },
  { src: "/clients/the-department-of-economic-development-dubai.webp", alt: "Department of Economic Development, Dubai", dark: true },
  { src: "/clients/sharjah-taxi.svg", alt: "Sharjah Taxi" },
  { src: "/clients/nbf.svg", alt: "National Bank of Fujairah", dark: true },
  { src: "/clients/emsteel.webp", alt: "Emsteel", dark: true },
  { src: "/clients/sap-ariba.svg", alt: "SAP Ariba" },
  { src: "/clients/hisense.svg", alt: "Hisense" },
  { src: "/clients/extra.svg", alt: "Extra" },
  { src: "/clients/alyoum.webp", alt: "Alyoum" },
  { src: "/clients/pert.webp", alt: "Pert Plus" },
  { src: "/clients/dac.webp", alt: "DAC" },
  { src: "/clients/ajmal.webp", alt: "Ajmal" },
  { src: "/clients/nmc.svg", alt: "NMC", dark: true },
  { src: "/clients/circor_logo_white.svg", alt: "Circor", dark: true },
  { src: "/clients/sapora.svg", alt: "Sapora", dark: true },
  { src: "/clients/dunes.svg", alt: "Dunes" },
  { src: "/clients/bg-middleeast.webp", alt: "BG Middle East" },
  { src: "/clients/aptech.webp", alt: "Aptech Computer Training" },
];

// Mock AI/automation scenarios (no live data, no API calls). Shown with a "demo" label.
export const workflows = [
  {
    id: "enquiry",
    label: "Qualify a website enquiry",
    steps: [
      { node: "Website form", log: "New enquiry received: 'FMCG launch in KSA, Q2, microsite + game'" },
      { node: "AI agent", log: "Classified: Campaigns & Gamification · budget band: not stated · urgency: medium" },
      { node: "CRM", log: "Lead created and tagged 'microsite', 'KSA', source: website" },
      { node: "Knowledge base", log: "Matched 3 similar projects: Alyoum Scan & Win, Alpro Scan & Win, Henkel Unlock Big Wins" },
      { node: "Email draft", log: "Reply drafted with relevant case studies, waiting for human approval" },
    ],
  },
  {
    id: "campaign",
    label: "Validate campaign entries",
    steps: [
      { node: "Scan & win entry", log: "Receipt photo uploaded from campaign microsite" },
      { node: "Vision model", log: "Receipt read: store, date and product line detected" },
      { node: "Rules engine", log: "Checked against campaign rules: valid date, eligible product" },
      { node: "Fraud check", log: "Duplicate receipt check passed" },
      { node: "Draw pool", log: "Entry added to weekly draw, confirmation message queued" },
    ],
  },
  {
    id: "content",
    label: "Localise a campaign asset",
    steps: [
      { node: "Brief", log: "English campaign copy and key visual uploaded" },
      { node: "AI translation", log: "Arabic draft produced with brand glossary applied" },
      { node: "Review", log: "Flagged 2 phrases for a native copywriter" },
      { node: "Design system", log: "RTL layout variants generated for 4 social formats" },
      { node: "Approval", log: "Pack ready for the client review link" },
    ],
  },
];

// Business goals for the problem-led concept (rules-based mapping, not an AI call).
export const goals = [
  {
    id: "launch",
    label: "Launch a promotion that people actually join",
    pillars: ["campaigns-experiences", "growth-marketing"],
    projects: ["alyoum-scan-and-win", "snickers-football-game", "americana-spinning-wheel"],
    deliverables: ["Campaign microsite (mobile-first)", "Scan & win or game mechanic", "Entry validation and draw tooling", "Launch content for social"],
  },
  {
    id: "leads",
    label: "Turn our website into a source of qualified leads",
    pillars: ["digital-engineering", "growth-marketing"],
    projects: ["alpro-scan-and-win", "galaxy-chocowonderland"],
    deliverables: ["Conversion-focused website", "Service and landing pages built for search and AI answers", "Enquiry forms with qualification", "Analytics and reporting"],
  },
  {
    id: "explain",
    label: "Explain a product people can't see or touch yet",
    pillars: ["creative-production"],
    projects: ["cgi-product-visualization", "3d-animation", "anamorphic-billboard"],
    deliverables: ["CGI product film", "3D or anamorphic visuals", "Short-form cuts for social", "Interactive product viewer"],
  },
  {
    id: "automate",
    label: "Automate repetitive work with AI",
    pillars: ["ai-automation"],
    projects: [],
    deliverables: ["Process review and automation map", "AI agent or assistant prototype", "Integration with your CRM, email or sheets", "Human-approval steps and logging"],
  },
  {
    id: "brand",
    label: "Tell our company story with film",
    pillars: ["creative-production", "growth-marketing"],
    projects: ["corporate-video", "2d-animation"],
    deliverables: ["Corporate film", "Animated explainer", "Cut-downs for LinkedIn and events", "Distribution plan"],
  },
];

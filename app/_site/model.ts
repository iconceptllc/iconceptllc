// Phase 3B shared content model: one information architecture and one set of content for all five concepts.
// Facts: owner-confirmed list in CLAUDE.md. Projects: data/portfolio.ts (all 37). Videos: lib/videos.ts.
// Service copy is DRAFT for review (marked `draft` in the UI). Nothing here invents clients, results, awards,
// testimonials, prices or addresses; unknowns are `placeholder` entries that render with a visible label.
import { visibleLabDemos } from "@/config/flags";
import { portfolioProjects, type PortfolioProject } from "@/data/portfolio";
import { videos, type VideoKey } from "@/lib/videos";
import { business, visibleStats } from "@/config/business";

// Company facts, offices and stats live in config/business.ts (single source of truth).
export const company = {
  name: business.name,
  legalName: business.legalName,
  philosophy: [...business.philosophy],
  positioning: business.positioning,
  email: business.email,
  offices: business.offices,
  get stats() { return visibleStats(); },
};

/* ---------------------------------------------------------------- IA: capability groups and services */

export type Availability = "available" | "proposed";
export type Service = {
  slug: string; name: string; short: string; summary: string;
  problems: string[]; audience: string[]; capabilities: string[]; deliverables: string[];
  projects: string[]; // portfolio slugs (real)
  faqs: { q: string; a: string }[];
  proof: "case-studies" | "capability";
};
export type Group = {
  slug: string; name: string; short: string; summary: string; hue: number; // OKLCH hue from the logo spiral
  process: string[]; services: Service[];
};

const proof = (projects: string[]): Service["proof"] => (projects.length ? "case-studies" : "capability");
const svc = (s: Omit<Service, "proof">): Service => ({ ...s, proof: proof(s.projects) });

export const groups: Group[] = [
  {
    slug: "digital-engineering", name: "Digital Engineering", short: "Websites, products and platforms", hue: 250,
    summary: "Websites, web applications and online stores that are fast, accessible, easy to manage and built to convert.",
    process: ["Discovery and requirements", "UX architecture and prototypes", "Design system and UI", "Engineering and content", "Testing, launch and handover"],
    services: [
      svc({ slug: "website-development", name: "Website design & development", short: "Corporate and brand websites",
        summary: "Corporate and brand websites designed around what your buyers need to find, built on a modern stack that loads fast and is simple for your team to update.",
        problems: ["The current site is slow, dated or hard to update", "Visitors can't quickly tell what you offer", "The site brings traffic but few enquiries"],
        audience: ["Marketing teams replacing an ageing site", "Companies entering a new market", "Brands that need bilingual (English/Arabic) sites"],
        capabilities: ["Information architecture and content planning", "Responsive UI design and design systems", "Next.js and headless CMS builds", "Accessibility (WCAG 2.2 AA) and Core Web Vitals", "Search and AI-answer readiness"],
        deliverables: ["Sitemap and wireframes", "Design system and page designs", "Production website with CMS", "Analytics and launch checklist"],
        projects: [], faqs: [{ q: "Can you work with our existing CMS?", a: "Yes. We can design and build on top of an existing CMS such as WordPress, or recommend a headless setup when performance or flexibility needs it." }, { q: "Do you build bilingual sites?", a: "We design for English and Arabic, including right-to-left layouts, from the start of the project." }] }),
      svc({ slug: "ui-ux-product-design", name: "UI/UX & product design", short: "Research, flows and interfaces",
        summary: "User research, flows, prototypes and interface design for digital products and campaign platforms, tested before they are built.",
        problems: ["Users drop out of key journeys", "The product grew without a consistent design", "Teams can't agree on what to build first"],
        audience: ["Product teams", "Brands launching an app or portal", "Agencies needing a UX partner"],
        capabilities: ["Journey mapping and usability testing", "Clickable prototypes", "Design systems and component libraries", "Accessibility reviews"],
        deliverables: ["Research findings", "Prototype", "UI kit and specifications", "Prioritised roadmap"],
        projects: [], faqs: [{ q: "Can you design without building?", a: "Yes. Design can be delivered as a prototype and specification for your own developers." }] }),
      svc({ slug: "web-applications", name: "Web applications", short: "Portals, dashboards and tools",
        summary: "Custom web applications such as customer portals, dashboards, booking and campaign management tools, built to be secure and maintainable.",
        problems: ["Work runs on spreadsheets and email", "Off-the-shelf tools don't fit the process", "Data is scattered across systems"],
        audience: ["Operations and marketing teams", "Businesses digitising a manual process"],
        capabilities: ["Requirements and data modelling", "Secure authentication and roles", "APIs and integrations", "Admin dashboards and reporting"],
        deliverables: ["Technical specification", "Working application", "Admin tools", "Documentation and support plan"],
        projects: ["alyoum-scan-and-win"], faqs: [{ q: "Who owns the code?", a: "Ownership is agreed in the contract before the project starts." }] }),
      svc({ slug: "e-commerce", name: "E-commerce", short: "Online stores and promotions",
        summary: "Online stores and commerce experiences that make products easy to find, compare and buy on mobile.",
        problems: ["Mobile checkout loses customers", "Product content is hard to manage", "Promotions can't run on the current store"],
        audience: ["Retail and FMCG brands", "Distributors selling direct"],
        capabilities: ["Store design and build", "Product data and search", "Payment and delivery integrations", "Promotions and loyalty mechanics"],
        deliverables: ["Store design", "Configured platform", "Integrations", "Launch and training"],
        projects: [], faqs: [{ q: "Which platforms do you use?", a: "We recommend the platform after the brief, based on catalogue size, integrations and your team." }] }),
    ],
  },
  {
    slug: "campaigns-experiences", name: "Campaigns & Experiences", short: "Microsites, games and activations", hue: 25,
    summary: "Promotional microsites, scan-and-win mechanics, branded games and interactive experiences that turn a campaign into something people take part in.",
    process: ["Campaign brief and mechanic", "Rules, flow and prototype", "Design and build", "Testing and launch", "Live operations and reporting"],
    services: [
      svc({ slug: "promotional-microsites", name: "Promotional microsites", short: "Scan & win, raffles, entries",
        summary: "Mobile-first campaign microsites for scan-and-win, receipt upload, raffles and instant-win promotions, built to handle launch-day traffic.",
        problems: ["Promotions need a fast, reliable entry journey", "Entries must be validated and stored securely", "The campaign must work across countries and languages"],
        audience: ["FMCG brand and trade marketing teams", "Retail promotions", "Agencies needing a production partner"],
        capabilities: ["Entry mechanics (QR, receipt upload, codes)", "Bilingual English/Arabic builds", "Entry validation and draw tooling", "Campaign dashboards"],
        deliverables: ["Campaign flow and rules prototype", "Production microsite", "Admin and draw tools", "Post-campaign data export"],
        projects: ["alpro-scan-and-win", "alyoum-scan-and-win", "almarai-win-with-almarai", "galaxy-chocowonderland", "hisense-fifa-2022-scan-and-win", "henkel-unlock-big-wins"],
        faqs: [{ q: "Can entries be validated automatically?", a: "Yes. Microsites can check receipts or codes against campaign rules, with manual review where needed." }, { q: "How quickly can a microsite launch?", a: "It depends on the mechanic and approvals. We plan the timeline with you at the brief stage." }] }),
      svc({ slug: "fmcg-campaigns", name: "FMCG campaigns & activations", short: "Launches and brand activation",
        summary: "Campaign concepts and activations for FMCG brands, connecting packaging, retail, social and digital into one promotion.",
        problems: ["Launches need a reason for shoppers to engage", "Retail and digital activity aren't connected", "Regional campaigns need local adaptation"],
        audience: ["FMCG brand teams", "Shopper and trade marketing"],
        capabilities: ["Campaign concepts", "Retail-to-digital mechanics", "Multi-country rollouts", "Content for social and retail"],
        deliverables: ["Campaign concept", "Mechanic and rules", "Digital build", "Launch assets"],
        projects: ["henkel-unlock-big-wins", "galaxy-ramadan-jewel-rewards", "americana-back-to-school", "palette-get-ready-to-fly-eid", "ariel-tide-scan-win"],
        faqs: [{ q: "Do you work across the GCC?", a: "Yes. Published projects include campaigns for the UAE, KSA and multi-country GCC promotions." }] }),
      svc({ slug: "online-gamification", name: "Online gamification", short: "Branded games and mechanics",
        summary: "Branded web games, spin-and-win, memory and skill games that drive participation and repeat visits.",
        problems: ["Promotions feel passive", "Audiences don't return after one visit", "The brand needs a playful way to explain a product"],
        audience: ["Consumer brands", "Retail and QSR marketing"],
        capabilities: ["Game concept and mechanics", "HTML5 games for mobile", "Leaderboards and prize logic", "Fair-play and fraud controls"],
        deliverables: ["Game concept", "Playable prototype", "Production game", "Prize and reporting tools"],
        projects: ["snickers-football-game", "loreal-memory-game", "americana-spinning-wheel", "persil-spinning-wheel", "americana-spin-and-win"],
        faqs: [{ q: "Do games work without an app download?", a: "Yes. Our games run in the mobile browser, so there is nothing to install." }] }),
      svc({ slug: "interactive-experiences", name: "Interactive brand experiences", short: "Installations and immersive work",
        summary: "Interactive and immersive brand moments, from anamorphic billboards to event experiences that people photograph and share.",
        problems: ["Out-of-home media gets ignored", "Events need a memorable centrepiece"],
        audience: ["Brand and event teams", "Media owners"],
        capabilities: ["Anamorphic 3D content", "Interactive installations", "Event microsites", "Social capture"],
        deliverables: ["Concept", "3D content", "Interactive build", "Social cut-downs"],
        projects: ["anamorphic-billboard", "americana-disha-patani-meet-and-greet"], faqs: [] }),
    ],
  },
  {
    slug: "creative-production", name: "Creative Production", short: "Film, CGI, AI content, animation", hue: 300,
    summary: "Corporate films, commercials, CGI and AI-assisted content, animation and podcasts, produced by our teams in the UAE and our production hub in Kochi.",
    process: ["Creative brief and script", "Storyboards and look development", "Production or CGI build", "Edit, grade, sound", "Versions and delivery"],
    services: [
      svc({ slug: "ai-cgi-content", name: "AI & CGI content", short: "Product CGI and AI-assisted visuals",
        summary: "Photoreal CGI and AI-assisted visuals for products that are hard, slow or expensive to shoot, reviewed by our artists before delivery.",
        problems: ["The product isn't ready to photograph", "Every market needs many versions", "Shoots are slow and costly"],
        audience: ["FMCG and electronics brands", "E-commerce teams"],
        capabilities: ["Product modelling and look development", "CGI animation", "AI-assisted imagery with human review", "Versioning for markets and formats"],
        deliverables: ["3D models", "Stills and animations", "Social formats", "Source files on request"],
        projects: ["cgi-product-visualization", "3d-animation"], faqs: [{ q: "How do you use AI in content?", a: "AI speeds up concepts and versions; artists review and finish every output, and usage follows the client's brand guidelines." }] }),
      svc({ slug: "corporate-films", name: "Corporate films", short: "Company and brand stories",
        summary: "Corporate and brand films that explain who you are and why it matters, for websites, events and recruitment.",
        problems: ["The company story is hard to explain", "Event and investor presentations need film"],
        audience: ["Corporate communications", "HR and employer branding"],
        capabilities: ["Scriptwriting", "Filming and interviews", "Editing and motion graphics", "Cut-downs for social"],
        deliverables: ["Script", "Master film", "Social versions", "Subtitled versions"],
        projects: ["corporate-video"], faqs: [] }),
      svc({ slug: "commercials", name: "Commercials & ads", short: "TV, digital and social ads",
        summary: "Commercials and digital ads for launches and campaigns, from concept to final versions for every channel.",
        problems: ["Campaigns need many ad formats fast", "Social ads don't stop the scroll"],
        audience: ["Brand and media teams"],
        capabilities: ["Concepts and scripts", "Live action and CGI", "Format versioning", "Localisation"],
        deliverables: ["Master ad", "Channel versions", "Stills", "Localised versions"],
        projects: ["anamorphic-billboard"], faqs: [] }),
      svc({ slug: "animation-motion", name: "Animation & motion graphics", short: "2D, 3D and explainers",
        summary: "2D and 3D animation and motion graphics that make products and processes easy to understand.",
        problems: ["The product or process is complex", "Content needs to work without sound"],
        audience: ["Marketing and product teams", "Training and internal comms"],
        capabilities: ["2D animation", "3D animation", "Explainer videos", "Motion design systems"],
        deliverables: ["Storyboard", "Animation", "Social cuts", "Motion templates"],
        projects: ["2d-animation", "3d-animation"], faqs: [] }),
      svc({ slug: "podcast-production", name: "Podcast production", short: "Video and audio podcasts",
        summary: "Planning, recording and editing of video and audio podcasts for brands and leaders.",
        problems: ["Leaders want a regular voice in the market", "Content needs a repeatable format"],
        audience: ["Brands and executives", "Industry associations"],
        capabilities: ["Format development", "Recording and multi-camera production", "Editing and clips", "Distribution support"],
        deliverables: ["Format and run-sheet", "Edited episodes", "Short clips", "Artwork"],
        projects: [], faqs: [] }),
    ],
  },
  {
    slug: "growth-marketing", name: "Growth & Marketing", short: "Strategy, social, search", hue: 145,
    summary: "Digital marketing strategy, social media and campaign management, and search visibility across Google and AI answer engines.",
    process: ["Audit and goals", "Strategy and plan", "Content and campaigns", "Measurement", "Monthly optimisation"],
    services: [
      svc({ slug: "digital-strategy", name: "Strategy & campaign management", short: "Plans that tie to outcomes",
        summary: "Digital strategy and campaign management that connect channels, content and budget to measurable business outcomes.",
        problems: ["Activity is busy but results are unclear", "Channels are managed in silos"],
        audience: ["Marketing leads", "Founders and GMs"],
        capabilities: ["Audience and competitor research", "Channel planning", "Campaign management", "Reporting dashboards"],
        deliverables: ["Strategy document", "Campaign plan", "Dashboards", "Monthly reports"],
        projects: [], faqs: [] }),
      svc({ slug: "social-media", name: "Social media management", short: "Content and community",
        summary: "Social content, community management and paid social for brands that want consistent, on-brand activity.",
        problems: ["Posting is irregular", "Content doesn't match the brand"],
        audience: ["Brands without an in-house social team"],
        capabilities: ["Content calendars", "Design and video for social", "Community management", "Paid social"],
        deliverables: ["Monthly calendar", "Content", "Reports"],
        projects: [], faqs: [] }),
      svc({ slug: "seo-aeo-geo", name: "SEO, AEO & GEO", short: "Search and AI-answer visibility",
        summary: "Technical SEO, content and structured data so your business is found in search results and cited accurately in AI answers.",
        problems: ["The site doesn't appear for service searches", "AI assistants describe the company incorrectly or not at all"],
        audience: ["B2B and service businesses", "E-commerce sites"],
        capabilities: ["Technical SEO audits", "Content strategy and briefs", "Structured data", "AI-answer monitoring"],
        deliverables: ["Audit and roadmap", "Optimised pages", "Monthly reporting"],
        projects: [], faqs: [{ q: "Can you guarantee rankings or AI citations?", a: "No one can. We improve the factors that search and AI systems use and report on measured results." }] }),
    ],
  },
  {
    slug: "ai-automation", name: "AI & Automation", short: "Agents, workflows, assistants", hue: 290,
    summary: "AI agents, workflows and integrations that take repetitive work off your team, with a person approving anything that matters.",
    process: ["Process review", "Prototype with real examples", "Integration and safeguards", "Pilot with your team", "Rollout and monitoring"],
    services: [
      svc({ slug: "ai-agents", name: "AI agents", short: "Agents that act on your behalf",
        summary: "AI agents that qualify enquiries, answer product questions or prepare work for your team, connected to your systems and limited to clear tasks.",
        problems: ["Enquiries wait hours for a first reply", "The same questions are answered again and again"],
        audience: ["Sales and customer teams", "Marketing operations"],
        capabilities: ["Task design and guardrails", "Knowledge-base grounding", "Human approval steps", "Logging and evaluation"],
        deliverables: ["Agent design", "Working pilot", "Evaluation report", "Runbook"],
        projects: [], faqs: [{ q: "Will an agent reply to customers on its own?", a: "Only if you decide it should. By default, anything customer-facing waits for a person to approve it." }] }),
      svc({ slug: "ai-workflows", name: "AI workflow development", short: "Multi-step automated processes",
        summary: "Multi-step workflows where AI reads, classifies and drafts while existing tools handle storage, routing and notifications.",
        problems: ["Staff copy data between systems", "Requests are routed by hand"],
        audience: ["Operations teams", "Campaign and promotions teams"],
        capabilities: ["Process mapping", "Document and image reading", "Routing and approvals", "Error handling"],
        deliverables: ["Workflow map", "Working automation", "Monitoring", "Handover"],
        projects: [], faqs: [] }),
      svc({ slug: "ai-integrations", name: "AI integrations", short: "AI inside the tools you use",
        summary: "Connecting AI models to your CRM, inbox, website or spreadsheets so results appear where your team already works.",
        problems: ["AI tools sit apart from daily work", "Data can't leave approved systems"],
        audience: ["IT and digital teams"],
        capabilities: ["API integrations", "Data handling and privacy controls", "Model selection", "Cost monitoring"],
        deliverables: ["Integration design", "Working integration", "Security notes"],
        projects: [], faqs: [] }),
      svc({ slug: "ai-assistants", name: "Assistants & chatbots", short: "Website and internal assistants",
        summary: "Website and internal assistants that answer from your own approved content and hand over to a person when needed.",
        problems: ["Visitors can't find answers", "Staff search across many documents"],
        audience: ["Customer service", "HR and internal comms"],
        capabilities: ["Content grounding", "Tone and brand voice", "Hand-over to people", "Analytics"],
        deliverables: ["Assistant", "Content setup", "Reporting"],
        projects: [], faqs: [] }),
      svc({ slug: "process-automation", name: "Business process automation", short: "Rules-based automation",
        summary: "Rules-based automation of approvals, notifications and data entry, with or without AI, wherever it saves time reliably.",
        problems: ["Approvals stall in inboxes", "Manual data entry causes errors"],
        audience: ["SMEs and operations teams"],
        capabilities: ["Process review", "No-code and custom automation", "Integrations", "Training"],
        deliverables: ["Automation map", "Working automations", "Training"],
        projects: [], faqs: [] }),
    ],
  },
  {
    slug: "hosting-care", name: "Hosting & Care", short: "Hosting, maintenance, updates", hue: 60,
    summary: "Managed hosting, maintenance and secure development practices that keep your website and campaigns fast, updated and online.",
    process: ["Audit", "Migration or setup", "Monitoring", "Monthly updates", "Reporting"],
    services: [
      svc({ slug: "hosting", name: "Managed hosting", short: "Fast, monitored hosting",
        summary: "Hosting set up for performance and reliability, with monitoring and backups.",
        problems: ["The site is slow or goes down", "Nobody owns hosting"],
        audience: ["Companies without an in-house web team"],
        capabilities: ["Hosting setup and migration", "CDN and caching", "Backups", "Uptime monitoring"],
        deliverables: ["Hosting plan", "Migration", "Monitoring reports"],
        projects: [], faqs: [] }),
      svc({ slug: "maintenance", name: "Maintenance & support", short: "Updates and fixes",
        summary: "Ongoing updates, fixes and small improvements so your site stays current.",
        problems: ["Small changes take weeks", "Plugins and frameworks fall out of date"],
        audience: ["Marketing teams"],
        capabilities: ["Content updates", "Bug fixes", "Framework and plugin updates", "Performance checks"],
        deliverables: ["Support plan", "Monthly report"],
        projects: [], faqs: [] }),
      svc({ slug: "secure-development", name: "Secure development & updates", short: "Security as part of the build",
        summary: "Security built into how we develop and maintain sites: patched dependencies, security headers and safe handling of form data. We are not a cybersecurity consultancy.",
        problems: ["Old dependencies have known vulnerabilities", "Forms collect data without protection"],
        audience: ["Any business running a website or campaign"],
        capabilities: ["Dependency updates", "Security headers", "Form protection and rate limits", "Access reviews"],
        deliverables: ["Security checklist", "Update log"],
        projects: [], faqs: [] }),
    ],
  },
];

export const proposedOfferings = [
  { name: "Campaign operations platform", text: "Entry validation, fraud checks and draws as a reusable service for repeat promotions." },
  { name: "Bilingual microsite kit", text: "A tested English/Arabic campaign template that shortens launch time." },
  { name: "AI content localisation", text: "AI-assisted adaptation of campaign assets for each market, reviewed by native copywriters." },
  { name: "3D product configurator", text: "Interactive 3D product viewers built from the same CGI assets as the campaign film." },
];

export const allServices = groups.flatMap((g) => g.services.map((s) => ({ ...s, group: g })));
export const findGroup = (slug: string) => groups.find((g) => g.slug === slug);
export const findService = (g: string, s: string) => findGroup(g)?.services.find((x) => x.slug === s);

/* ---------------------------------------------------------------- Portfolio */

export type Project = {
  slug: string; title: string; subtitle: string; client: string; year: string; category: string; categorySlug: string;
  image: string; gallery: string[]; youtubeId?: string | null; overview: string; description: string; features: string[];
  liveUrl?: string; tags: string[]; services: { group: Group; service: Service }[];
  format: string; mobileFirst: boolean; rich: boolean;
};

/**
 * The 14 case studies that get the extended template: the projects with the most published source material
 * (features, gallery, video, live link), spread across clients and disciplines. Content comes only from
 * data/portfolio.ts and lib/videos.ts; nothing is added. Results stay "not supplied" until client-approved.
 */
export const richCaseStudies = [
  "alyoum-scan-and-win", "henkel-unlock-big-wins", "americana-spin-and-win", "americana-disha-patani-meet-and-greet",
  "pert-scan-win-upgrade", "loreal-memory-game", "palette-try-it-share-it-win-it", "sapora-christmas", "ariel-tide-scan-win",
  "galaxy-ramadan-jewel-rewards", "snickers-football-game", "anamorphic-billboard", "cgi-product-visualization", "corporate-video",
];
const FORMAT: Record<string, string> = { microsite: "Campaign microsite", game: "Web game", website: "Website", video: "Film" };
export const workCategories = [
  { slug: "microsites", name: "Campaign microsites", match: "Micro Sites", hue: 25 },
  { slug: "games", name: "Web games", match: "Web Games", hue: 55 },
  { slug: "film", name: "Film & video", match: "Video Production", hue: 300 },
  { slug: "cgi", name: "CGI & 3D", match: "CGI & 3D", hue: 250 },
];
const toProject = (p: PortfolioProject): Project => {
  const key = (p.heroVideo || p.videoSrc) as VideoKey | undefined;
  const cat = workCategories.find((c) => c.match === p.category) ?? workCategories[0];
  return {
    slug: p.slug, title: p.title, subtitle: p.subtitle, client: p.client, year: p.year, category: cat.name, categorySlug: cat.slug,
    image: key ? videos[key]?.poster ?? p.heroImage : p.heroImage,
    gallery: (p.gallery || []).filter((g) => typeof g === "string"),
    youtubeId: key ? videos[key]?.youtubeId : undefined,
    overview: p.overview, description: p.description, features: p.features || [], liveUrl: p.liveUrl, tags: p.tags || [],
    services: allServices.filter((s) => s.projects.includes(p.slug)).map((s) => ({ group: s.group, service: s })),
    format: `${FORMAT[p.projectType] ?? p.projectType}${p.projectType !== "video" && p.mediaSize === "mobile" ? ", mobile-first" : ""}`,
    mobileFirst: p.mediaSize === "mobile", rich: richCaseStudies.includes(p.slug),
  };
};
export const projects: Project[] = portfolioProjects.map(toProject);
export const findProject = (slug: string) => projects.find((p) => p.slug === slug);
export const featuredWork = ["snickers-football-game", "loreal-memory-game", "anamorphic-billboard", "alpro-scan-and-win", "cgi-product-visualization", "galaxy-chocowonderland", "corporate-video", "henkel-unlock-big-wins"].map((s) => findProject(s)!);

export const films = (Object.entries(videos) as [VideoKey, { youtubeId: string | null; poster: string }][])
  .filter(([k, v]) => v.youtubeId && k !== "3d-detail" && k !== "motion-graphics")
  .map(([key, v]) => {
    const p = portfolioProjects.find((x) => x.heroVideo === key || x.videoSrc === key);
    const names: Record<string, string> = { "iconcept-showreel": "iConcept showreel", helin_eren: "Helin Eren", trop: "Trop", trop_violet_fabric_softner: "Trop Violet fabric softener", rose_evil_intredeu: "Rose Evil", anamorphic: "Anamorphic billboard", cgi: "CGI product visualisation", corporate: "Corporate video", "2d": "2D animation", "3d": "3D animation" };
    return { key, title: p?.title ?? names[key] ?? key, youtubeId: v.youtubeId!, poster: v.poster, href: p ? `portfolio/${p.slug}` : undefined };
  });

/* ---------------------------------------------------------------- Industries (examples grounded in published clients) */

export const industries = [
  { slug: "food-beverage", name: "Food & beverage", text: "Promotions, games and launch content for food, dairy, snack and quick-service brands.",
    clients: ["Americana", "Almarai", "Alpro", "Snickers", "Galaxy", "Raising Cane’s", "Alyoum", "Extra Gum", "Shehrazade", "Sapora"] },
  { slug: "home-personal-care", name: "Home & personal care", text: "Scan-and-win and loyalty campaigns for laundry, home care, hair and beauty brands.",
    clients: ["Persil", "Henkel", "Ariel & Tide", "Gliss", "Palette", "L’Oréal Paris UAE", "BEKIND", "Pert"] },
  { slug: "electronics-retail", name: "Electronics & retail", text: "Sports-season promotions and retail activations for consumer electronics.",
    clients: ["Hisense", "DAC"] },
].map((i) => ({ ...i, projects: projects.filter((p) => i.clients.includes(p.client)) }));

/* ---------------------------------------------------------------- Business solutions (goal-led) */

export const solutions = [
  { slug: "launch-a-promotion", name: "Launch a promotion people join", text: "From mechanic to microsite to draw: a campaign shoppers actually enter.", groups: ["campaigns-experiences", "growth-marketing"], projects: ["alyoum-scan-and-win", "snickers-football-game", "americana-spinning-wheel"], deliverables: ["Campaign mechanic and rules", "Mobile-first microsite", "Entry validation and draws", "Launch content"] },
  { slug: "generate-qualified-leads", name: "Turn the website into a lead source", text: "A site that explains the offer quickly and turns visits into qualified enquiries.", groups: ["digital-engineering", "growth-marketing"], projects: ["alpro-scan-and-win", "galaxy-chocowonderland"], deliverables: ["Conversion-focused site", "Service pages for search and AI answers", "Qualified enquiry forms", "Analytics"] },
  { slug: "show-an-unseen-product", name: "Show a product before it exists", text: "CGI and animation that make a product real before the first shoot.", groups: ["creative-production"], projects: ["cgi-product-visualization", "3d-animation", "anamorphic-billboard"], deliverables: ["CGI film", "Stills for every market", "Social versions", "3D viewer (proposed)"] },
  { slug: "automate-repetitive-work", name: "Automate repetitive work with AI", text: "Agents and workflows that remove manual steps while people keep control.", groups: ["ai-automation"], projects: [], deliverables: ["Process review", "Agent or workflow pilot", "Integration with your tools", "Approval steps and logs"] },
  { slug: "tell-the-company-story", name: "Tell the company story on film", text: "A corporate film and a set of cut-downs for every channel.", groups: ["creative-production", "growth-marketing"], projects: ["corporate-video", "2d-animation"], deliverables: ["Corporate film", "Explainer animation", "Social and event cuts", "Distribution plan"] },
];

/* ---------------------------------------------------------------- Lab (simulations; mock data only) */

const allLabDemos = [
  { slug: "enquiry-agent", name: "Enquiry qualification agent", kind: "AI", text: "Type a brief; a simulated agent classifies it, matches real projects and drafts a reply that waits for approval." },
  { slug: "workflow", name: "Workflow automation runner", kind: "AI", text: "Watch three automations run step by step with a log and a human approval gate." },
  { slug: "readiness", name: "AI readiness check", kind: "AI", text: "Five questions that tell you whether a process is ready for automation." },
  { slug: "scratch-card", name: "Scratch & reveal", kind: "Game", text: "A scratch-card mechanic of the kind used in campaign microsites." },
  { slug: "prize-dial", name: "Prize dial", kind: "Game", text: "An original spin mechanic with a fixed, transparent set of mock outcomes." },
  { slug: "pick-a-box", name: "Pick a box", kind: "Game", text: "A three-box instant-win reveal, the simplest mechanic for a QR promotion." },
  { slug: "compare", name: "Before/after comparison", kind: "Visual", text: "A comparison slider for CGI and retouching work (awaiting authentic before/after assets)." },
  { slug: "responsive", name: "Responsive showcase", kind: "Visual", text: "See a real campaign at phone, tablet and desktop sizes." },
];
/** Only the demos switched on in config/flags.ts. */
export const labDemos = allLabDemos.filter((d) => visibleLabDemos.includes(d.slug));

/* ---------------------------------------------------------------- About, resources, FAQ, legal */

export const resources = [
  { slug: "scan-and-win-checklist", name: "Planning a scan-and-win promotion: a checklist", text: "What to decide before you brief a campaign microsite.",
    sections: [
      { h: "Start with the mechanic", p: "Decide how people enter (QR on pack, receipt upload, unique codes) and what they can win. The mechanic drives everything else: the journey, the rules and the data you collect." },
      { h: "Write the rules early", p: "Eligibility, dates, prize limits and how winners are chosen should be agreed before design starts. Check the promotion permit requirements in each country with the relevant authority." },
      { h: "Plan for launch-day traffic", p: "Most entries arrive in the first days and around media bursts. Ask how the site will be load-tested and what happens if an upload service is slow." },
      { h: "Validate and protect entries", p: "Define what makes an entry valid, how duplicates are detected and who reviews edge cases. Store only the personal data the rules require." },
      { h: "Measure what matters", p: "Agree the reporting you need (entries by day, by store, by country) so the dashboard is built in, not added after launch." },
    ] },
  { slug: "website-brief", name: "How to write a website brief", text: "The ten answers that make a website project faster and cheaper.",
    sections: [
      { h: "Goals and audience", p: "Say what the site must achieve and for whom. 'Generate qualified enquiries from facility managers' is more useful than 'a modern website'." },
      { h: "Content and ownership", p: "List what content exists, who will write the rest and who updates the site after launch." },
      { h: "Integrations", p: "Name the systems the site must connect to: CRM, booking, email, analytics." },
      { h: "Constraints", p: "Share deadlines, languages, brand guidelines and any technical or legal requirements." },
    ] },
  { slug: "where-ai-fits", name: "Where AI automation fits in a marketing team", text: "A plain-language guide to choosing a first automation.",
    sections: [
      { h: "Look for repetition", p: "Good first candidates happen many times a week, use information that is already digital and follow rules someone can explain." },
      { h: "Keep a person in the loop", p: "Let AI draft, classify and summarise; let people approve anything that reaches a customer until the results are proven." },
      { h: "Measure before and after", p: "Record how long the task takes today, then compare during a short pilot." },
    ] },
];

export const faqs = [
  { q: "What does iConcept do?", a: "iConcept is a creative digital agency in the UAE. We design and build websites and campaign microsites, produce films, CGI and animation, run digital marketing and develop AI agents and automations." },
  { q: "Where are you based?", a: "We have operational offices in Dubai and Sharjah, UAE, and a production hub in Kochi, India." },
  { q: "Do you work outside the UAE?", a: "Yes. We have delivered projects in 20 countries." },
  { q: "How long have you been operating?", a: "iConcept has more than 20 years of experience." },
  { q: "How much does a project cost?", a: "It depends on scope. Share a brief and we will reply with an approach, a team and an estimate." },
  { q: "Can you handle both the creative and the technical build?", a: "Yes. Concepts, design, film, CGI and engineering are handled by one team, which shortens timelines and keeps quality consistent." },
  { q: "Do you build campaign microsites in Arabic?", a: "Yes. Many of our campaigns are bilingual English/Arabic for the UAE and KSA." },
  { q: "Do you offer hosting and maintenance?", a: "Yes. We host, monitor and maintain the sites and campaigns we build." },
  { q: "Is iConcept a cybersecurity company?", a: "No. We build and maintain sites securely (updates, headers, protected forms), but we do not offer security consultancy or penetration testing." },
];

/* ---------------------------------------------------------------- Page inventory (drives routing, the portal and the sitemap preview) */

export type PageRef = { path: string; type: string; label: string };
export const pageTypes: { type: string; label: string; sample: string }[] = [
  { type: "home", label: "Home", sample: "" },
  { type: "services", label: "Services overview", sample: "services" },
  { type: "group", label: "Capability category", sample: "services/digital-engineering" },
  { type: "service", label: "Service page", sample: "services/digital-engineering/website-development" },
  { type: "portfolio", label: "Portfolio overview", sample: "portfolio" },
  { type: "work-category", label: "Portfolio category", sample: "portfolio/category/microsites" },
  { type: "case-study", label: "Case study", sample: "portfolio/snickers-football-game" },
  { type: "film", label: "Film & showreel", sample: "film" },
  { type: "ai", label: "AI solutions overview", sample: "ai" },
  { type: "ai-service", label: "AI agent / workflow page", sample: "services/ai-automation/ai-agents" },
  { type: "solutions", label: "Business solutions", sample: "solutions" },
  { type: "solution", label: "Business solution page", sample: "solutions/launch-a-promotion" },
  { type: "industry", label: "Industry example", sample: "industries/food-beverage" },
  { type: "lab", label: "Campaign & Innovation Lab", sample: "lab" },
  { type: "lab-game", label: "Gamification demo", sample: "lab/prize-dial" },
  { type: "lab-ai", label: "AI / automation demo", sample: "lab/enquiry-agent" },
  { type: "about", label: "About", sample: "about" },
  { type: "approach", label: "How we work", sample: "approach" },
  { type: "blog", label: "Blog overview", sample: "blog" },
  { type: "article", label: "Blog article", sample: "blog/__first__" },
  { type: "resources", label: "Resources & guides", sample: "resources" },
  { type: "resource", label: "Guide", sample: "resources/scan-and-win-checklist" },
  { type: "faq", label: "FAQs", sample: "faq" },
  { type: "contact", label: "Contact", sample: "contact" },
  { type: "start", label: "Project brief builder", sample: "start" },
  { type: "search", label: "Search + results", sample: "search?q=microsite" },
  { type: "privacy", label: "Privacy notice", sample: "privacy" },
  { type: "accessibility", label: "Accessibility statement", sample: "accessibility" },
  { type: "sitemap", label: "HTML sitemap", sample: "sitemap" },
  { type: "404", label: "Custom 404", sample: "this-page-does-not-exist" },
];

/** All static paths (without concept prefix). Blog article paths are added at build from WordPress. */
export function staticPaths(articleSlugs: string[]): PageRef[] {
  const p: PageRef[] = [];
  const add = (path: string, type: string, label: string) => p.push({ path, type, label });
  add("services", "services", "Services");
  for (const g of groups) {
    add(`services/${g.slug}`, "group", g.name);
    for (const s of g.services) add(`services/${g.slug}/${s.slug}`, g.slug === "ai-automation" ? "ai-service" : "service", s.name);
  }
  add("portfolio", "portfolio", "Work");
  for (const c of workCategories) add(`portfolio/category/${c.slug}`, "work-category", c.name);
  for (const pr of projects) add(`portfolio/${pr.slug}`, "case-study", pr.title);
  add("film", "film", "Film & showreel");
  add("ai", "ai", "AI solutions");
  add("solutions", "solutions", "Business solutions");
  for (const s of solutions) add(`solutions/${s.slug}`, "solution", s.name);
  for (const i of industries) add(`industries/${i.slug}`, "industry", i.name);
  add("lab", "lab", "Lab");
  for (const d of labDemos) add(`lab/${d.slug}`, d.kind === "AI" ? "lab-ai" : "lab-game", d.name);
  add("about", "about", "About");
  add("approach", "approach", "How we work");
  add("blog", "blog", "Journal");
  for (const a of articleSlugs) add(`blog/${a}`, "article", a);
  add("resources", "resources", "Resources");
  for (const r of resources) add(`resources/${r.slug}`, "resource", r.name);
  for (const x of ["faq", "contact", "start", "search", "privacy", "accessibility", "sitemap"]) add(x, x, x);
  return p;
}

/**
 * Pages kept out of search until their content is approved (placeholder-only layouts) or that have no
 * value as a search result. They carry robots noindex,follow and are left out of sitemap.xml.
 */
export const NOINDEX_PATHS = new Set(["search", "sitemap", "privacy", "accessibility"]);
export const isIndexable = (path: string) => !NOINDEX_PATHS.has(path.replace(/^\//, ""));

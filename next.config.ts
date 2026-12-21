import type { NextConfig } from "next";

// Content Security Policy, sent as Report-Only for now: browsers log violations
// to the console without blocking anything. Switch to "Content-Security-Policy"
// once a Vercel preview shows no violations.
// 'unsafe-inline' is needed for Next.js's inline bootstrap scripts, the JSON-LD
// blocks and styled-jsx; removing it needs per-request nonces (dynamic rendering).
// Local CMS mock (WORDPRESS_API_URL=http://127.0.0.1:3006/...) needs its image host allowed; production never sets it.
const wpUrl = new URL(process.env.WORDPRESS_API_URL ?? "https://blog.iconceptme.com/wp-json/wp/v2");
const localWp = wpUrl.hostname === "127.0.0.1" || wpUrl.hostname === "localhost";

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://blog.iconceptme.com https://www.iconceptme.com https://iconceptme.com https://i.ytimg.com${localWp ? ` ${wpUrl.origin}` : ""}`,
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

// HSTS is not set here: Vercel already sends Strict-Transport-Security for
// the production domain, and sending it twice would duplicate the header.
const securityHeaders = [
  { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    const rules = [{ source: "/:path*", headers: securityHeaders }];
    // Vercel preview (and development) deployments must never be indexed. Production is unaffected.
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
      rules.push({ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] });
    }
    rules.push({ source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }, { key: "Cache-Control", value: "no-store" }] });
    return rules;
  },
  // The old Vercel domain serves a duplicate copy of the site; send it to the real domain.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "iconceptllc.vercel.app" }],
        destination: "https://www.iconceptme.com/:path*",
        permanent: true,
      },
      // Phase 5 service architecture: each old service URL maps one-to-one to its new capability page
      // (308, no chains). Every other established URL (/about, /contact, /portfolio, /portfolio/*, /blog,
      // /blog/*, /services) is unchanged.
      { source: "/services/web-solutions", destination: "/services/digital-engineering", permanent: true },
      { source: "/services/marketing-services", destination: "/services/growth-marketing", permanent: true },
      { source: "/services/content-production", destination: "/services/creative-production", permanent: true },
    ];
  },
  poweredByHeader: false,
  // Lets a second local build (e.g. against the CMS mock) live beside the main one. Unset on Vercel.
  // Until enquiry emails are connected, every enquiry form carries a visible "demo" notice (see FormNotice).
  env: { NEXT_PUBLIC_ENQUIRY_DEMO: process.env.ENQUIRY_BACKEND === "email" ? "0" : "1" },
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    // Only for the local CMS mock on 127.0.0.1; false (the safe default) for every real build.
    dangerouslyAllowLocalIP: localWp,
    remotePatterns: [
      ...(localWp ? [{ protocol: wpUrl.protocol.replace(":", "") as "http" | "https", hostname: wpUrl.hostname, port: wpUrl.port, pathname: "/wp-content/uploads/**" }] : []),
      {
        protocol: "https",
        hostname: "www.iconceptme.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "iconceptme.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "blog.iconceptme.com",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
};

export default nextConfig;

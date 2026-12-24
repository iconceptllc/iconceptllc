import type { NextConfig } from "next";

// Content Security Policy, ENFORCED (Phase 6). It was report-only through Phase 5; the three-engine browser suite
// found no violations, so it now blocks anything outside this list.
// 'unsafe-inline' stays for scripts and styles: Next.js's inline bootstrap scripts, the JSON-LD blocks and
// styled-jsx need it, and removing it requires per-request nonces, which would turn every static page into a
// server-rendered one (slower, and costly on a free hosting plan). The other directives still stop plug-ins,
// <base> hijacking, framing by other sites, form posts elsewhere and connections to unknown hosts.
// Local CMS mock (WORDPRESS_API_URL=http://127.0.0.1:3006/...) needs its image host allowed; production never sets it.
const wpUrl = new URL(process.env.WORDPRESS_API_URL ?? "https://blog.iconceptme.com/wp-json/wp/v2");
const localWp = wpUrl.hostname === "127.0.0.1" || wpUrl.hostname === "localhost";
// Cloudflare Turnstile (bot check on the enquiry forms) and, on Vercel previews only, the Vercel toolbar.
const TURNSTILE = "https://challenges.cloudflare.com";
const vercelPreview = process.env.VERCEL_ENV === "preview" ? " https://vercel.live" : "";
// Local test builds served over plain http set LOCAL_HTTP=1, so assets are not upgraded to https (nothing listens
// there). Every other build is treated as https.
const localBuild = process.env.LOCAL_HTTP === "1";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${TURNSTILE}${vercelPreview}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://blog.iconceptme.com https://www.iconceptme.com https://iconceptme.com https://i.ytimg.com${localWp ? ` ${wpUrl.origin}` : ""}${vercelPreview}`,
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self'${vercelPreview}`,
  `frame-src https://www.youtube-nocookie.com https://www.youtube.com ${TURNSTILE}${vercelPreview}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(localBuild ? [] : ["upgrade-insecure-requests"]),
].join("; ");

// HSTS: Vercel already sends Strict-Transport-Security for production domains (sending it twice would duplicate
// it). Any other host gets it from here.
const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  ...(process.env.VERCEL || localBuild ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000" }]),
];

const nextConfig: NextConfig = {
  async headers() {
    const rules = [
      { source: "/:path*", headers: securityHeaders },
      // Deliberately failing test routes (app/qa-test) are a plain 404 everywhere except local QA; never indexed.
      { source: "/qa-test/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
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
      // The project's default Vercel address would otherwise serve a second, indexable copy of the site.
      // Preview deployments use other hostnames and are not affected.
      { source: "/:path*", has: [{ type: "host", value: "iconceptllc.vercel.app" }], destination: "https://www.iconceptme.com/:path*", permanent: true },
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
  // How the enquiry forms behave, fixed at build time from ENQUIRY_BACKEND:
  //   email → posts to /api/enquiries, which sends through EmailJS from the server;
  //   mock  → local test builds (demo notice, local file store);
  //   unset → "email-app": the form opens the visitor's own email app with the enquiry filled in. Nothing is sent
  //           by the website, so it can never show a false "received" message. This is the safe production default.
  env: {
    NEXT_PUBLIC_ENQUIRY_MODE: process.env.ENQUIRY_BACKEND === "email" ? "send" : process.env.ENQUIRY_BACKEND === "mock" ? "demo" : "email-app",
    NEXT_PUBLIC_ENQUIRY_DEMO: process.env.ENQUIRY_BACKEND === "mock" ? "1" : "0",
  },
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

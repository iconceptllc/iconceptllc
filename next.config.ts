import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old Vercel domain serves a duplicate copy of the site; send it to the real domain.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "iconceptllc.vercel.app" }],
        destination: "https://www.iconceptme.com/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dxtzc8b5m/**",
      },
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

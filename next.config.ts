import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "prepptools.com" }],
        destination: "https://www.prepptools.com/:path*",
        permanent: true,
      },
      // PowerPoint to PDF needs server-side rendering; retired until it can be built properly.
      { source: "/tools/ppt-to-pdf", destination: "/tools?category=office", permanent: true },
      // Old course admin (replaced by /admin/cheatsheets).
      { source: "/cheatsheets-admin", destination: "/admin/cheatsheets", permanent: true },
      { source: "/cheatsheets-admin/new", destination: "/admin/cheatsheets/new", permanent: true },
      { source: "/cheatsheets-admin/:id/edit", destination: "/admin/cheatsheets/:id/edit", permanent: true },
      {
        source: "/cheatsheets",
        destination: "/courses",
        permanent: true,
      },
      {
        source: "/cheatsheets/:path*",
        destination: "/courses/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

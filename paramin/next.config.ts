import type { NextConfig } from "next";
import path from "node:path";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/**": ["./data/catalog.json", "./data/history.json"],
    "/api/visuel": ["./node_modules/@fontsource/rubik/files/rubik-latin-{400,700,800}-normal.woff"],
  },
  async redirects() {
    return [
      { source: "/panier", destination: "/favoris", permanent: true },
      { source: "/ar/panier", destination: "/ar/favoris", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/sitemap-:id(\\d+).xml", destination: "/sitemap/:id.xml" },
        { source: "/sitemap.xml", destination: "/sitemap-index.xml" },
      ],
      afterFiles: [
        { source: "/:file((?!_next|_vercel|api/|go/|sitemap).*\\.(?!(?:js|rsc)$)[a-z0-9]+)", destination: "/fr/introuvable" },
      ],
      fallback: [],
    };
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/espace-para/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/ar/espace-para/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/alerte/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/ar/alerte/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default nextConfig;

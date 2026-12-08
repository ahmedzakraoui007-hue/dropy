import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: { "/**": ["./data/catalog.json"], "/api/visuel": ["./node_modules/@fontsource/rubik/files/rubik-latin-{400,700,800}-normal.woff"] },
};

export default nextConfig;

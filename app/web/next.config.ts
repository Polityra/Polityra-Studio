import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  // Vercel's `services` routing sends /_next/image to the web function,
  // where the platform image optimizer is not available, so every optimized
  // image 404s in production. Serve the original files from public/ instead;
  // they are small and already web-optimized.
  images: {
    unoptimized: true,
  },
  outputFileTracingRoot: path.resolve(process.cwd(), "../.."),

  transpilePackages: ["@cms/component-library"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: path.resolve(process.cwd(), "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

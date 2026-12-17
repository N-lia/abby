import type { NextConfig } from "next";

// Cache Components / Partial Prefetching are off so the concepts can be exported
// as static files (`STATIC_EXPORT=1 npm run build`) for a public preview URL,
// which Taste verify needs. Re-enable them for the full build if wanted.
const nextConfig: NextConfig = {
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  basePath: process.env.BASE_PATH || undefined,
  trailingSlash: Boolean(process.env.STATIC_EXPORT),
  images: { unoptimized: Boolean(process.env.STATIC_EXPORT) },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

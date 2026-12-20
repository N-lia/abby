import type { NextConfig } from "next";

// Cache Components / Partial Prefetching are off so the store can also be exported
// as static files (`STATIC_EXPORT=1 npm run build`) for the GitHub Pages preview,
// which Taste verify needs.
const nextConfig: NextConfig = {
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  basePath: process.env.BASE_PATH || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH ?? "" },
  // `*.server.ts` files (the Paystack verify API route) are only part of the app
  // when it runs on a Node server. The static export (GitHub Pages) leaves them out.
  pageExtensions: process.env.STATIC_EXPORT ? ["tsx", "ts"] : ["tsx", "ts", "server.ts"],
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

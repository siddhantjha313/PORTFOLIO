import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// MDX case studies (src/content/projects/*.mdx), imported by app/projects/[slug]/page.tsx.
const withMDX = createMDX({});

export default withMDX(nextConfig);

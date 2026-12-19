import type { MetadataRoute } from "next";

// Stub created in Phase 0; sitemap URL and final rules are added in Phase 8.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}

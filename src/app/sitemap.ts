import type { MetadataRoute } from "next";
import { featuredProjects } from "@/data/projects";
import { siteUrl } from "@/lib/seo";

/** Home plus one case study per featured project. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    ...featuredProjects.map((p) => ({ url: `${base}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}

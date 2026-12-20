import type { MetadataRoute } from "next";
import { caseStudyProjects } from "@/data/projects";
import { siteUrl } from "@/lib/seo";

/** Home, the colophon, and one page per case study. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/colophon`, changeFrequency: "monthly", priority: 0.3 },
    ...caseStudyProjects.map((p) => ({ url: `${base}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}

import type { MetadataRoute } from "next";
import { caseStudyProjects } from "@/data/projects";
import { posts } from "@/data/writing";
import { siteUrl } from "@/lib/seo";

/** Home, the colophon, one page per case study, and /writing with its posts once one is published. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/colophon`, changeFrequency: "monthly", priority: 0.3 },
    ...caseStudyProjects.map((p) => ({ url: `${base}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...(posts.length
      ? [
          { url: `${base}/writing`, changeFrequency: "monthly" as const, priority: 0.5 },
          ...posts.map((p) => ({ url: `${base}/writing/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.5 })),
        ]
      : []),
  ];
}

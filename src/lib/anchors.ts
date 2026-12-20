import type { Project } from "@/data/types";

/** Stable, shareable anchor per project: #project-rag, #project-agents, #project-workboard … */
export function projectAnchor(p: Pick<Project, "slug" | "exhibit">): string {
  return `project-${p.exhibit ?? p.slug}`;
}

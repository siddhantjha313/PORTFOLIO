import { notFound } from "next/navigation";

// MDX case study pages, built in Phase 7. Until then there are no case studies.
// Cache Components rejects an empty generateStaticParams, so a placeholder param
// is returned and rendered as 404 (pattern from Next's own docs).
const PLACEHOLDER = "__placeholder__";

export async function generateStaticParams() {
  return [{ slug: PLACEHOLDER }];
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  // No case studies exist yet, so every slug (including the placeholder) is a 404.
  await params;
  notFound();
}

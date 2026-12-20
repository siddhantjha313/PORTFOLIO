// The /writing index (UI-2027 §8). One entry per published post; the body is
// src/content/writing/<slug>.mdx. Nothing is listed until the owner has written it: no placeholder posts.
// TODO(you): write the first post, "Validating an LLM judge" (slug validating-an-llm-judge): how the RAG
// judge was checked against your labels with Cohen's kappa. Add the MDX file and an entry below; the
// route, the sitemap, the footer link and the hero link appear on their own.

export type Post = {
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  summary: string;
};

export const posts: Post[] = [];

/** Newest first. */
export const sortedPosts = (): Post[] => [...posts].sort((a, b) => b.date.localeCompare(a.date));

export const latestPost = (): Post | undefined => sortedPosts()[0];

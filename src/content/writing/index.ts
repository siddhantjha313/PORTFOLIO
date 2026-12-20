import type { ComponentType } from "react";

// Post bodies, keyed by the slug in src/data/writing.ts. An explicit map rather than a template import,
// because Turbopack cannot resolve `import(\`./${slug}.mdx\`)` while this folder holds no MDX yet.
// Add one line per post, e.g. "validating-an-llm-judge": () => import("./validating-an-llm-judge.mdx"),
// tests/unit/writing.test.ts fails if a listed post has no body.
export const postBodies: Record<string, () => Promise<{ default: ComponentType }>> = {};

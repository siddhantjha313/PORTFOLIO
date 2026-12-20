import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactNode } from "react";
import { ui } from "@/data/meta";
import { isTodo } from "@/lib/todo";
import { ArchitectureDiagram } from "@/components/viz/ArchitectureDiagram";
import { TradeOffs } from "@/components/projects/TradeOffs";
import { EvalSummary } from "@/components/evals/EvalSummary";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Global MDX components (required by @next/mdx). Case-study source may hold TODO(you) lines for facts the
 * user has not supplied; those never render. A section's missing facts show once as "Coming soon".
 */
const components: MDXComponents = {
  // Rendered from src/data, so a fact lives in one place (UI-2027 §2.2, §2.3).
  Architecture: ArchitectureDiagram,
  TradeOffs,
  EvalSummary,
  h1: () => null, // the page renders the title from src/data
  h2: ({ children }) => (
    <h2 id={slug(textOf(children))} className="mt-14 mb-4 scroll-mt-24 font-display text-2xl font-semibold tracking-tight text-balance text-ink first:mt-0">
      {children}
    </h2>
  ),
  p: ({ children }) =>
    isTodo(textOf(children)) ? null : <p className="mb-4 max-w-[65ch] leading-relaxed text-ink">{children}</p>,
  ul: ({ children }) => <ul className="case-list mb-4 space-y-2">{children}</ul>,
  li: ({ children }) =>
    isTodo(textOf(children)) ? (
      <li data-pending className="list-none font-mono text-sm text-mute">
        {ui.labels.todo}
      </li>
    ) : (
      <li className="relative max-w-[65ch] pl-5 leading-relaxed text-ink before:absolute before:top-[0.7em] before:left-0 before:size-1.5 before:rounded-full before:bg-line-strong">
        {children}
      </li>
    ),
  a: ({ href, children }) => (
    <a href={href} className="text-ice underline underline-offset-4">
      {children}
    </a>
  ),
  code: ({ children }) => <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-sm">{children}</code>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}

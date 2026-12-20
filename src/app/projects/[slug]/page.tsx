import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Footer } from "@/components/shell/Footer";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { caseStudyCopy as c, copy, nav, pendingLink, site } from "@/data/meta";
import { caseStudyProjects, featuredProjects } from "@/data/projects";
import { projectAnchor } from "@/lib/anchors";
import { isTodo } from "@/lib/todo";

// One MDX case study per project with `caseStudy: true` (src/content/projects/<slug>.mdx).
// Unknown slugs: notFound() here, and src/proxy.ts makes the HTTP status a real 404.

const slugs = caseStudyProjects.map((p) => p.slug);
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = caseStudyProjects.find((x) => x.slug === slug);
  if (!p) return { robots: { index: false } };
  return {
    title: `${p.title}: ${c.titleSuffix} · ${site.name}`,
    description: p.tagline,
    alternates: { canonical: `/projects/${p.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = caseStudyProjects.find((x) => x.slug === slug);
  if (!p) notFound();
  const index = featuredProjects.indexOf(p); // -1 for an "other build"
  const { default: Body } = await import(`@/content/projects/${slug}.mdx`);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-[color-mix(in_oklab,var(--bg)_84%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-ink">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent-fill ring-1 ring-accent-border" />
            {nav.brand}
          </Link>
          <ThemeToggle compact />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-x-6 px-5 pt-28 pb-24 md:px-8 md:pt-36">
          <div className="col-span-12 mb-10">
            <Link
              href={`/#${projectAnchor(p)}`}
              className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-wide text-mute uppercase hover:text-ink"
            >
              <span aria-hidden="true">←</span> {c.back}
            </Link>
          </div>

          <header className="col-span-12 md:col-span-10">
            <p className="font-mono text-xs tracking-[0.14em] text-mute uppercase">
              {c.eyebrow}
              {index >= 0 && ` · ${copy.exhibits.exhibitLabel} ${String(index + 1).padStart(2, "0")}`}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2rem,6vw,4.25rem)] leading-[1] font-bold tracking-[-0.04em] text-balance text-ink">
              {p.title}
            </h1>
            <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ink">{p.tagline}</p>

            {p.stack.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.stack}</h2>
                <ul translate="no" className="flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <li key={s}>
                      <Chip>{s}</Chip>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8">
              <h2 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.links}</h2>
              <div className="flex flex-wrap gap-3">
                {p.links.map((l) =>
                  isTodo(l.href) ? (
                    <Button key={l.label} disabled>
                      {pendingLink(l.label)}
                    </Button>
                  ) : (
                    <Button key={l.label} href={l.href} external>
                      {l.label}
                    </Button>
                  ),
                )}
              </div>
            </div>
          </header>

          <nav aria-label={c.contents} className="col-span-12 mt-16 md:col-span-3">
            <div className="md:sticky md:top-24">
              <h2 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{c.contents}</h2>
              <ol className="space-y-1">
                {c.sections.map((s) => (
                  <li key={s}>
                    <a href={`#${anchor(s)}`} className="inline-flex min-h-11 items-center text-sm text-mute hover:text-ink">
                      {s}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="col-span-12 mt-16 border-t border-line pt-10 md:col-span-9 md:border-t-0 md:pt-0">
            <Body />
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}

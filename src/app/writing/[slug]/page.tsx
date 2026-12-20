import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/shell/PageShell";
import { site, writingCopy as c } from "@/data/meta";
import { posts } from "@/data/writing";
import { postBodies } from "@/content/writing";
import { formatPostDate, postReadingMinutes } from "@/lib/writing";

// One MDX post per entry in src/data/writing.ts (src/content/writing/<slug>.mdx).
// Cache Components refuses an empty generateStaticParams, so while there are no posts a placeholder slug is
// prerendered and answered with notFound(); src/proxy.ts gives every unknown /writing/* a real 404 status.
const PLACEHOLDER = "__none__";

export function generateStaticParams() {
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) return { robots: { index: false } };
  return { title: `${p.title} · ${site.name}`, description: p.summary, alternates: { canonical: `/writing/${p.slug}` } };
}

export default async function PostPage({ params }: PageProps<"/writing/[slug]">) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  const load = postBodies[slug];
  if (!p || !load) notFound();
  const { default: Body } = await load();
  return (
    <PageShell back={{ href: "/writing", label: c.backToIndex }}>
      <article className="max-w-[68ch]">
        <p className="font-mono text-xs tracking-wide text-mute uppercase">
          <time dateTime={p.date}>{formatPostDate(p.date)}</time> · {c.minutes(postReadingMinutes(p.slug))}
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.4rem)] leading-[1.05] font-bold tracking-[-0.035em] text-ink">{p.title}</h1>
        <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink">
          <Body />
        </div>
      </article>
    </PageShell>
  );
}

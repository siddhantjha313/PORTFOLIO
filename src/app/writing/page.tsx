import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/PageShell";
import { site, writingCopy as c } from "@/data/meta";
import { sortedPosts } from "@/data/writing";
import { formatPostDate, postReadingMinutes } from "@/lib/writing";

const list = sortedPosts();

export const metadata: Metadata = {
  title: `${c.title} · ${site.name}`,
  description: c.metaDescription,
  alternates: { canonical: "/writing" },
  // Not indexed while there is nothing to read (it is also left out of the sitemap and the nav).
  ...(list.length === 0 ? { robots: { index: false } } : {}),
};

export default function WritingIndex() {
  return (
    <PageShell back={{ href: "/", label: c.back }}>
      <h1 className="font-display text-[clamp(2.2rem,6vw,4rem)] leading-none font-bold tracking-[-0.04em] text-ink">{c.title}</h1>
      <p className="mt-6 max-w-[60ch] text-lg text-mute">{c.lead}</p>
      {list.length === 0 ? (
        <p className="mt-14 border-t border-line pt-8 text-ink">{c.empty}</p>
      ) : (
        <ol className="mt-14 divide-y divide-line border-y border-line">
          {list.map((p) => (
            <li key={p.slug} className="py-8">
              <p className="font-mono text-xs tracking-wide text-mute uppercase">
                <time dateTime={p.date}>{formatPostDate(p.date)}</time> · {c.minutes(postReadingMinutes(p.slug))}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
                <Link href={`/writing/${p.slug}`} className="underline-offset-4 hover:underline">
                  {p.title}
                </Link>
              </h2>
              <p className="mt-2 max-w-[65ch] text-mute">{p.summary}</p>
            </li>
          ))}
        </ol>
      )}
    </PageShell>
  );
}

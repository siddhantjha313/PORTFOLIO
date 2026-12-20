import type { Metadata } from "next";
import { PageShell } from "@/components/shell/PageShell";
import { colophonCopy as c, lighthouse, site } from "@/data/meta";
import { figures } from "@/data/evals";
import { projects } from "@/data/projects";
import { linkRow } from "@/components/projects/ProjectLinks";
import { resumeAvailable } from "@/lib/resume";
import { isTodo } from "@/lib/todo";

export const metadata: Metadata = {
  title: `${c.title} · ${site.name}`,
  description: c.metaDescription,
  alternates: { canonical: "/colophon" },
};

/** What is still missing, counted from the data at build time, so this page can never drift from the site. */
function outstanding(): string[] {
  const pendingLinks =
    projects.flatMap((p) => linkRow(p)).filter((s) => s.state === "pending").length +
    projects.flatMap((p) => p.links).filter((l) => isTodo(l.href)).length;
  const all = Object.values(figures).filter((f): f is { value: string | null; n: string | null; conditions: string[]; missing: string[] } => typeof f === "object" && f !== null && "missing" in f);
  const unmeasured = all.filter((f) => f.value === null).length;
  const workboard = projects.find((p) => p.slug === "workboard");
  return [
    ...(pendingLinks ? [c.outstanding.links(pendingLinks)] : []),
    ...(unmeasured ? [c.outstanding.metrics(unmeasured, all.length)] : []),
    ...(resumeAvailable() ? [] : [c.outstanding.resume]),
    ...(Object.values(lighthouse).some((v) => isTodo(v)) ? [c.outstanding.lighthouse] : []),
    ...(workboard && typeof workboard.demo === "string" && isTodo(workboard.demo) ? [c.outstanding.workboard] : []),
  ];
}

function Block({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{title}</h2>
      <ul className="mt-4 max-w-[65ch] space-y-3 text-ink">
        {items.map((t) => (
          <li key={t} className="flex gap-3 leading-relaxed">
            <span aria-hidden="true" className="mt-3 h-px w-3 shrink-0 bg-line-strong" />
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ColophonPage() {
  const missing = outstanding();
  return (
    <PageShell back={{ href: "/", label: c.back }}>
      <h1 className="font-display text-[clamp(2rem,6vw,4.25rem)] leading-[1] font-bold tracking-[-0.04em] text-ink">{c.title}</h1>
      <p className="mt-6 mb-14 max-w-[60ch] text-lg leading-relaxed text-ink">{c.lead}</p>
      <div className="space-y-14">
        <Block title={c.built.title} items={c.built.items} />
        <Block title={c.real.title} items={c.real.items} />
        <Block title={c.illustrative.title} items={c.illustrative.items} />
        <Block title={c.simulated.title} items={c.simulated.items} />
        <section className="border-t border-line pt-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{c.outstanding.title}</h2>
          <p className="mt-2 font-mono text-xs text-mute">{c.outstanding.lead}</p>
          <ul className="mt-4 max-w-[65ch] space-y-3 text-ink">
            {missing.map((t) => (
              <li key={t} className="flex gap-3 leading-relaxed">
                <span aria-hidden="true" className="mt-3 h-px w-3 shrink-0 bg-line-strong" />
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}

import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { copy, eyebrowFor, statLabels } from "@/data/meta";
import { featuredProjects, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { journey } from "@/data/journey";

export function About() {
  const internship = journey.find((j) => j.kind === "experience");
  const facts = [
    {
      label: copy.about.facts.education,
      value: `${profile.education.degree}, ${profile.education.school} (${profile.education.period})`,
    },
    { label: copy.about.facts.location, value: profile.location },
    {
      label: copy.about.facts.openTo,
      value: `${profile.targets.level}: ${profile.targets.roles.join(", ")}. ${profile.targets.where}.`,
    },
    ...(internship
      ? [
          {
            label: copy.about.facts.experience,
            value: `${internship.title}, ${internship.org}`,
          },
        ]
      : []),
  ];

  // Every stat is counted from the data layer (FACTS), never typed in by hand.
  const stats = [
    { value: projects.length, label: statLabels.projects },
    { value: featuredProjects.length, label: statLabels.featured },
    {
      value: journey.filter((j) => j.kind === "certification").length,
      label: statLabels.certifications,
    },
    {
      value: Number(profile.education.period.slice(-4)),
      label: statLabels.graduating,
    },
  ];

  return (
    <Section id="about" eyebrow={eyebrowFor("about")} title={copy.about.title}>
      <div className="grid grid-cols-12 gap-6 md:gap-10">
        <div className="col-span-12 space-y-5 text-lg leading-relaxed text-ink md:col-span-7">
          {copy.about.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="font-mono text-sm text-accent-text">{profile.next}</p>
        </div>
        <Card className="col-span-12 md:col-span-5">
          <dl className="divide-y divide-line">
            {facts.map((f) => (
              <div key={f.label} className="py-3 first:pt-0 last:pb-0">
                <dt className="font-mono text-xs tracking-wide text-mute uppercase">
                  {f.label}
                </dt>
                <dd className="mt-1 text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse gap-1">
            <dt className="font-mono text-xs tracking-wide text-mute uppercase">
              {s.label}
            </dt>
            <dd className="font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-none font-semibold tracking-[-0.03em] text-ink">
              <span className="tabular-nums">{s.value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { copy, eyebrowFor } from "@/data/meta";
import { profile } from "@/data/profile";
import { journey } from "@/data/journey";

export function About() {
  const internship = journey.find((j) => j.kind === "experience");
  const facts = [
    { label: copy.about.facts.education, value: `${profile.education.degree}, ${profile.education.school} (${profile.education.period})` },
    { label: copy.about.facts.location, value: profile.location },
    { label: copy.about.facts.openTo, value: `${profile.targets.level}: ${profile.targets.roles.join(", ")}. ${profile.targets.where}.` },
    ...(internship ? [{ label: copy.about.facts.experience, value: `${internship.title}, ${internship.org}` }] : []),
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
                <dt className="font-mono text-xs tracking-wide text-mute uppercase">{f.label}</dt>
                <dd className="mt-1 text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </Section>
  );
}

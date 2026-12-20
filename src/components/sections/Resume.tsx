import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { copy, eyebrowFor } from "@/data/meta";
import { profile } from "@/data/profile";
import { journey } from "@/data/journey";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { resumeAvailable } from "@/lib/resume";
import { isTodo } from "@/lib/todo";

const h = copy.resume.headings;

function resumeData() {
  return {
    education: journey.filter((j) => j.kind === "education"),
    experience: journey.filter((j) => j.kind === "experience"),
    certifications: journey.filter((j) => j.kind === "certification"),
    projects,
    skills: skillGroups.flatMap((g) => g.skills).filter((s) => s.level === "hands-on").map((s) => s.name),
    links: [profile.email, ...profile.links.map((l) => l.href)],
  };
}

/** Plain-text version for "Copy as text". Built from the same data; TODO values are left out. */
function resumeText(): string {
  const d = resumeData();
  const when = (p: string) => (isTodo(p) ? "" : ` (${p})`);
  return [
    profile.name,
    profile.role,
    d.links.join(" | "),
    "",
    h.education.toUpperCase(),
    ...d.education.map((e) => `- ${e.title}, ${e.org}${when(e.period)}`),
    "",
    h.experience.toUpperCase(),
    ...d.experience.map((e) => `- ${e.title}, ${e.org}${when(e.period)}${e.detail ? `: ${e.detail}` : ""}`),
    "",
    h.projects.toUpperCase(),
    ...d.projects.map((p) => `- ${p.title}: ${p.tagline}`),
    "",
    h.certifications.toUpperCase(),
    ...d.certifications.map((c) => `- ${c.title}, ${c.org}${when(c.period)}`),
    "",
    h.skills.toUpperCase(),
    d.skills.join(", "),
  ].join("\n");
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-4">
      <h3 className="mb-3 font-mono text-xs tracking-[0.14em] text-mute uppercase">{title}</h3>
      {children}
    </section>
  );
}

export function Resume() {
  const d = resumeData();
  const hasPdf = resumeAvailable();

  return (
    <Section id="resume" eyebrow={eyebrowFor("resume")} title={copy.resume.title}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[60ch] text-lg text-mute">{copy.resume.lead}</p>
        <div className="flex flex-wrap gap-3">
          {/* TODO(you): add public/resume.pdf; the download appears at build time. Until then no dead
              control: this section already is the readable resume. */}
          {hasPdf && (
            <Button variant="primary" href={profile.resumePath}>
              {copy.resume.download}
            </Button>
          )}
          <CopyButton text={resumeText()} label={copy.resume.copy} copiedLabel={copy.resume.copied} />
        </div>
      </div>

      <Card className="grid gap-8 p-6 md:grid-cols-12 md:p-10">
        <header className="md:col-span-12">
          <p className="font-display text-2xl font-semibold tracking-tight text-ink">{profile.name}</p>
          <p className="mt-1 text-mute">{profile.role}</p>
          <p className="mt-2 font-mono text-xs break-all text-mute">
            <a className="inline-block py-1 text-ice underline-offset-4 hover:underline" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            {profile.links.map((l) => (
              <span key={l.href}>
                {" · "}
                <a className="inline-block py-1 text-ice underline-offset-4 hover:underline" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </span>
            ))}
          </p>
        </header>

        <div className="space-y-8 md:col-span-7">
          <Block title={h.experience}>
            {d.experience.map((e) => (
              <div key={e.title}>
                <p className="font-medium text-ink">
                  {e.title}, {e.org}
                </p>
                {e.detail && <p className="text-mute">{e.detail}</p>}
              </div>
            ))}
          </Block>
          <Block title={h.projects}>
            <ul className="space-y-3">
              {d.projects.map((p) => (
                <li key={p.slug}>
                  <p className="font-medium text-ink">{p.title}</p>
                  <p className="text-mute">{p.tagline}</p>
                </li>
              ))}
            </ul>
          </Block>
        </div>

        <div className="space-y-8 md:col-span-5">
          <Block title={h.education}>
            {d.education.map((e) => (
              <p key={e.title} className="text-ink">
                {e.title}
                <span className="block text-mute">
                  {e.org}
                  {!isTodo(e.period) && `, ${e.period}`}
                </span>
              </p>
            ))}
          </Block>
          <Block title={h.certifications}>
            <ul className="space-y-1">
              {d.certifications.map((c) => (
                <li key={c.title} className="text-ink">
                  {c.title} <span className="text-mute">· {c.org}</span>
                </li>
              ))}
            </ul>
          </Block>
          <Block title={h.skills}>
            <p className="text-ink">{d.skills.join(", ")}</p>
          </Block>
        </div>
      </Card>
    </Section>
  );
}

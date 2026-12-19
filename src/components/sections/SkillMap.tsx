import { Section } from "@/components/ui/Section";
import { Chip } from "@/components/ui/Chip";
import { copy, eyebrowFor, ui } from "@/data/meta";
import { skillGroups } from "@/data/skills";
import { projects } from "@/data/projects";
import type { Level } from "@/data/types";

const TONE: Record<Level, "accent" | "ice" | "default"> = { "hands-on": "accent", building: "ice", exploring: "default" };
const titleOf = (slug: string) => projects.find((p) => p.slug === slug)?.title ?? slug;

export function SkillMap() {
  return (
    <Section id="skills" eyebrow={eyebrowFor("skills")} title={copy.skills.title}>
      <p className="mb-6 max-w-[60ch] text-lg text-mute">{copy.skills.lead}</p>
      <ul className="mb-12 flex flex-wrap gap-x-6 gap-y-3">
        {(Object.keys(copy.skills.legend) as Level[]).map((level) => (
          <li key={level} className="flex items-center gap-2 text-sm text-mute">
            <Chip tone={TONE[level]}>{ui.levels[level]}</Chip>
            {copy.skills.legend[level]}
          </li>
        ))}
      </ul>

      <div className="grid gap-x-10 gap-y-12 md:grid-cols-2">
        {skillGroups.map((group, gi) => (
          <section key={group.id} aria-labelledby={`skills-${group.id}`} className="border-t border-line pt-5">
            <h3 id={`skills-${group.id}`} className="mb-4 flex items-baseline gap-3 font-display text-lg font-semibold tracking-tight">
              <span className="font-mono text-xs font-normal text-mute tabular-nums">{String(gi + 1).padStart(2, "0")}</span>
              {group.title}
            </h3>
            <ul className="space-y-3">
              {group.skills.map((s) => (
                <li key={s.name}>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-ink">{s.name}</span>
                    <Chip tone={TONE[s.level]}>{ui.levels[s.level]}</Chip>
                  </div>
                  {s.usedIn.length > 0 && (
                    <p className="mt-0.5 text-xs text-mute">
                      {copy.skills.usedIn}: {s.usedIn.map(titleOf).join(", ")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Section>
  );
}

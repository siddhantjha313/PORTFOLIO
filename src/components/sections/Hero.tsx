import { MotionToggle } from "@/components/motion/MotionToggle";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/Headline";
import { HeroPipeline } from "@/components/viz/HeroPipeline";
import { copy, ui, writingCopy } from "@/data/meta";
import { latestPost } from "@/data/writing";
import { profile } from "@/data/profile";
import { resumeAvailable } from "@/lib/resume";
import { projects } from "@/data/projects";
import { projectAnchor } from "@/lib/anchors";

const anchorFor = (slug: string) => {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`profile lists an unknown project: ${slug}`);
  return projectAnchor(p);
};

export function Hero() {
  const github = profile.links.find((l) => l.label === "GitHub");
  const hasResume = resumeAvailable();
  const latest = latestPost(); // linked only once a post exists (UI-2027 §8)

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pt-28 pb-14 md:pb-20"
    >
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10" />
      <HeroPipeline />
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-12 gap-x-6 px-5 md:px-8">
        {/* Font-independent structure (no layout shift on the font swap): eyebrow + pause on one fixed-height row. */}
        <div className="col-span-12 mb-10">
          <div className="flex min-h-11 items-center justify-between gap-4 md:justify-start">
            <p className="font-mono text-xs tracking-[0.14em] whitespace-nowrap text-mute uppercase">{copy.hero.eyebrow}</p>
            <MotionToggle />
          </div>
        </div>

        <h1 id="hero-title" className="col-span-12">
          <span translate="no" className="mb-5 block font-display text-[clamp(1.15rem,2.4vw,1.6rem)] font-semibold tracking-[-0.02em] text-ink">
            {profile.name}
          </span>
          <Headline
            className="block font-display text-[clamp(2.05rem,8.2vw,6.6rem)] leading-[0.96] font-bold tracking-[-0.045em] text-balance text-ink"
            breakAfter={[0, 1]} /* Turning / intelligence / into engineering. (stable height across the font swap) */
            parts={[
              { text: profile.headline.before },
              { text: profile.headline.accent, accent: true },
              { text: profile.headline.after },
            ]}
          />
        </h1>

        <p className="col-span-12 mt-6 max-w-[60ch] font-mono text-sm text-mute md:col-span-8">
          {profile.subline}
        </p>

        <div className="col-span-12 mt-8 flex flex-wrap gap-3">
          <Button variant="primary" href="#exhibits">
            {ui.buttons.work}
          </Button>
          {/* TODO(you): add public/resume.pdf; this becomes "Resume" and opens the PDF with no code change.
              Until then it is a working control: it scrolls to the readable HTML resume. */}
          {hasResume ? (
            <Button href={profile.resumePath}>{ui.buttons.resume}</Button>
          ) : (
            <Button href="#resume">{ui.buttons.readResume}</Button>
          )}
          {github && (
            <Button href={github.href} external>
              {ui.buttons.github}
            </Button>
          )}
        </div>

        {latest && (
          <p className="col-span-12 mt-5 text-sm text-mute">
            <span className="font-mono text-xs tracking-[0.14em] uppercase">{writingCopy.heroLatest}</span>{" "}
            <a href={`/writing/${latest.slug}`} className="inline-flex min-h-11 items-center text-ink underline underline-offset-4 hover:text-accent-text">
              {latest.title}
            </a>
          </p>
        )}

        <div className="col-span-12 mt-14 border-t border-line pt-6">
          <h2 className="mb-4 font-mono text-xs tracking-[0.14em] text-mute uppercase">
            {copy.hero.proofLabel}
          </h2>
          <ol className="grid gap-x-8 gap-y-1 sm:grid-cols-3">
            {profile.proofPoints.map((p, i) => (
              <li key={p.slug}>
                <a
                  href={`#${anchorFor(p.slug)}`}
                  className="flex min-h-11 gap-3 py-1 text-sm leading-snug text-ink underline-offset-4 hover:underline"
                >
                  <span className="font-mono text-xs text-accent-text tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span>{p.text}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-col gap-x-3 text-sm text-mute sm:flex-row sm:flex-wrap sm:items-center">
            <h3 className="font-mono text-xs tracking-[0.14em] uppercase">{copy.hero.otherLabel}</h3>
            <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
              {profile.otherBuilds.map((p, i) => (
                <li key={p.slug} className="flex items-center gap-3">
                  {i > 0 && (
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                  )}
                  <a href={`#${anchorFor(p.slug)}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline">
                    {p.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

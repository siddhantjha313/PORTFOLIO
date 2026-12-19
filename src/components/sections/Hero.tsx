import { KineticHeadline } from "@/components/motion/KineticHeadline";
import { Magnetic } from "@/components/motion/Magnetic";
import { NetworkCanvas } from "@/components/motion/NetworkCanvas";
import { Button } from "@/components/ui/Button";
import { copy, ui } from "@/data/meta";
import { profile } from "@/data/profile";
import { resumeAvailable } from "@/lib/resume";

export function Hero() {
  const github = profile.links.find((l) => l.label === "GitHub");
  const hasResume = resumeAvailable();
  const lastLine = ui.boot.lines.length - 1;

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pt-28 pb-14 md:pb-20"
    >
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10" />
      <NetworkCanvas />
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-12 gap-x-6 px-5 md:px-8">
        <div className="col-span-12 mb-10 flex flex-wrap items-end justify-between gap-6">
          <p className="font-mono text-xs tracking-[0.14em] text-mute uppercase">
            {copy.hero.eyebrow}
          </p>
          {/* Status log: the static end state of the boot intro. */}
          <div
            aria-hidden="true"
            className="space-y-1 font-mono text-xs text-mute"
          >
            {ui.boot.lines.map((line, i) => (
              <p key={line} className="flex items-center gap-2">
                <span
                  className={
                    i === lastLine
                      ? "size-1.5 rounded-full bg-accent-fill ring-1 ring-accent-border"
                      : "size-1.5 rounded-full bg-line-strong"
                  }
                />
                <span
                  className={i === lastLine ? "text-accent-text" : undefined}
                >
                  {line}
                </span>
                {i < lastLine && <span className="text-ice">{ui.boot.ok}</span>}
              </p>
            ))}
          </div>
        </div>

        <h1 id="hero-title" className="col-span-12">
          <span className="mb-5 block font-display text-[clamp(1.15rem,2.4vw,1.6rem)] font-semibold tracking-[-0.02em] text-ink">
            {profile.name}
          </span>
          <KineticHeadline
            className="block font-display text-[clamp(2.05rem,8.2vw,6.6rem)] leading-[0.96] font-bold tracking-[-0.045em] text-balance text-ink"
            parts={[
              { text: profile.headline.before },
              { text: profile.headline.accent, accent: true },
              { text: profile.headline.after },
            ]}
          />
        </h1>

        <p className="col-span-12 mt-6 max-w-[60ch] font-mono text-sm text-mute md:col-span-8">
          {profile.role}
        </p>

        <div className="col-span-12 mt-8 flex flex-wrap gap-3">
          <Magnetic>
            <Button variant="primary" href="#exhibits">
              {ui.buttons.enterLab}
            </Button>
          </Magnetic>
          {/* TODO(you): add public/resume.pdf; the button turns into a download with no code change. */}
          {hasResume ? (
            <Button href={profile.resumePath}>{ui.buttons.resume}</Button>
          ) : (
            <Button disabled>{ui.buttons.resumeUnavailable}</Button>
          )}
          {github && (
            <Magnetic>
              <Button href={github.href} external>
                {ui.buttons.github}
              </Button>
            </Magnetic>
          )}
        </div>

        <div className="col-span-12 mt-14 border-t border-line pt-6">
          <h2 className="mb-4 font-mono text-xs tracking-[0.14em] text-mute uppercase">
            {copy.hero.proofLabel}
          </h2>
          <ol className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            {profile.proofPoints.map((p, i) => (
              <li key={p} className="flex gap-3 text-sm leading-snug text-ink">
                <span className="font-mono text-xs text-accent-text tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

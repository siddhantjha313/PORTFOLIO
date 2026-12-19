import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

type SectionProps = {
  id: string;
  /** Mono label above the title, e.g. "03 / Skill Map". */
  eyebrow?: ReactNode;
  /** Title parts from src/data; the accent word is set in Instrument Serif italic. */
  title?: { before?: string; accent?: string; after?: string };
  children?: ReactNode;
  className?: string;
  /** Render as a plain block inside another section (e.g. the Exhibit Hall header). */
  as?: "section" | "div";
  /** Override the heading id (defaults to `${id}-title`). */
  headingId?: string;
  /** Fade the content in on scroll (default). Turn off when the content holds a pinned ScrollTrigger. */
  reveal?: boolean;
};

/** Page section: anchor id, labelled heading, and the 12-column layout container. */
export function Section({
  id,
  eyebrow,
  title,
  children,
  className,
  as = "section",
  headingId: hid,
  reveal = true,
}: SectionProps) {
  const headingId = hid ?? `${id}-title`;
  const Tag = as;
  return (
    <Tag
      id={as === "section" ? id : undefined}
      aria-labelledby={as === "section" && title ? headingId : undefined}
      className={cn("py-24 md:py-32", className)}
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-x-6 px-5 md:px-8">
        {(eyebrow || title) && (
          <Reveal className="col-span-12 mb-10 md:col-span-10">
            <header>
              {eyebrow && (
                <p className="mb-4 font-mono text-xs tracking-[0.14em] text-mute uppercase">
                  {eyebrow}
                </p>
              )}
              {title && (
                <h2
                  id={headingId}
                  className="font-display text-[clamp(2rem,5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance text-ink"
                >
                  {title.before}
                  {title.accent && (
                    <>
                      {title.before ? " " : ""}
                      <em className="font-serif font-normal tracking-normal italic">
                        {title.accent}
                      </em>
                    </>
                  )}
                  {title.after}
                </h2>
              )}
            </header>
          </Reveal>
        )}
        {reveal ? (
          <Reveal className="col-span-12">{children}</Reveal>
        ) : (
          <div className="col-span-12">{children}</div>
        )}
      </div>
    </Tag>
  );
}

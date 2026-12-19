import { Fragment } from "react";

type Part = { text: string; accent?: boolean };

/**
 * Kinetic split-text headline. Split into words on the server, so the full sentence is in the HTML and
 * read as normal text. The entrance is CSS only (transform + opacity, see `.kinetic-word` in
 * globals.css), runs only when JavaScript has marked <html class="js"> and motion is allowed, and waits
 * for the boot intro. With no JS or reduced motion the headline is simply there.
 */
export function KineticHeadline({
  parts,
  className,
  breakAfter = [],
}: {
  parts: Part[];
  className?: string;
  /** Word indices (0-based, across all parts) followed by a forced line break. Fixing the line count keeps
   *  the headline's height identical in the fallback and the web font, so the font swap causes no layout shift. */
  breakAfter?: number[];
}) {
  let i = 0;
  return (
    <span className={className}>
      {parts.map((part, p) => {
        const words = part.text.split(/\s+/).filter(Boolean);
        const startIndex = i;
        const content = words.map((word, w) => {
          const index = i++;
          const lineBreak = breakAfter.includes(index);
          return (
            <Fragment key={`${p}-${w}`}>
              <span className="kinetic-mask">
                <span className="kinetic-word" style={{ "--i": index } as React.CSSProperties}>
                  {word}
                </span>
              </span>
              {lineBreak ? (
                <>
                  {/* Keep the space in the text (copy, search, screen readers); it collapses at the line end. */}{" "}
                  <br />
                </>
              ) : w < words.length - 1 ? (
                " "
              ) : null}
            </Fragment>
          );
        });
        const brokeBefore = breakAfter.includes(startIndex - 1);
        const lead = p > 0 && !brokeBefore && !/^[.,!?]/.test(part.text) ? " " : null;
        return (
          <Fragment key={p}>
            {lead}
            {part.accent ? <em className="font-serif font-normal tracking-[-0.01em] italic">{content}</em> : content}
          </Fragment>
        );
      })}
    </span>
  );
}

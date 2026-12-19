import { Fragment } from "react";

type Part = { text: string; accent?: boolean };

/**
 * Kinetic split-text headline. Split into words on the server, so the full sentence is in the HTML and
 * read as normal text. The entrance is CSS only (transform + opacity, see `.kinetic-word` in
 * globals.css), runs only when JavaScript has marked <html class="js"> and motion is allowed, and waits
 * for the boot intro. With no JS or reduced motion the headline is simply there.
 */
export function KineticHeadline({ parts, className }: { parts: Part[]; className?: string }) {
  let i = 0;
  return (
    <span className={className}>
      {parts.map((part, p) => {
        const words = part.text.split(/\s+/).filter(Boolean);
        const content = words.map((word, w) => (
          <Fragment key={`${p}-${w}`}>
            <span className="kinetic-mask">
              <span className="kinetic-word" style={{ "--i": i++ } as React.CSSProperties}>
                {word}
              </span>
            </span>
            {w < words.length - 1 ? " " : null}
          </Fragment>
        ));
        const lead = p > 0 && !/^[.,!?]/.test(part.text) ? " " : null;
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

import { Fragment } from "react";

type Part = { text: string; accent?: boolean };

/**
 * The hero headline as static text (UI-2027 §7: the word-by-word entrance was removed as decoration).
 * One emphasized phrase in the editorial serif; forced line breaks keep the line count, and so the height,
 * identical in the fallback and the web font (no layout shift on the font swap).
 */
export function Headline({
  parts,
  className,
  breakAfter = [],
}: {
  parts: Part[];
  className?: string;
  /** Word indices (0-based, across all parts) followed by a forced line break. */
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
          return (
            <Fragment key={`${p}-${w}`}>
              {word}
              {breakAfter.includes(index) ? (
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

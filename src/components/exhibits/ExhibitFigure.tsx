import type { ReactNode } from "react";
import { Chip } from "@/components/ui/Chip";
import { ui } from "@/data/meta";

/** Frame for an exhibit motion graphic. Always labelled "Illustration": these are never screenshots. */
export function ExhibitFigure({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    // In the pinned hall the figure is sized from the viewport height so a panel always fits.
    <figure className="relative mx-auto w-full max-w-[420px] group-data-pinned/hall:max-w-[min(420px,calc((100svh-15rem)*0.85))]">
      <Chip tone="ice" className="absolute top-0 right-0">
        {ui.labels.illustration}
      </Chip>
      <div className="pt-8">{children}</div>
      {caption && <figcaption className="mt-3 text-center text-xs text-mute">{caption}</figcaption>}
    </figure>
  );
}

import type { ReactNode } from "react";
import { Chip } from "@/components/ui/Chip";
import { ui } from "@/data/meta";

/** Frame for an exhibit motion graphic. Always labelled "Illustration": these are never screenshots. */
export function ExhibitFigure({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <figure className="relative mx-auto w-full max-w-[420px]">
      <Chip tone="ice" className="absolute top-0 right-0">
        {ui.labels.illustration}
      </Chip>
      <div className="pt-8">{children}</div>
      {caption && <figcaption className="mt-3 text-center text-xs text-mute">{caption}</figcaption>}
    </figure>
  );
}

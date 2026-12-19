import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "default" | "accent" | "ice";

const tones: Record<Tone, string> = {
  default: "border-line text-mute",
  accent: "border-line-strong text-accent-text",
  ice: "border-line-strong text-ice",
};

/** Small label. Static text only: chips are never the only cue for an interactive control. */
export function Chip({ children, tone = "default", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Keyboard key, e.g. ⌘ K in the command palette hint. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex min-w-6 items-center justify-center rounded-md border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-xs text-ink",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

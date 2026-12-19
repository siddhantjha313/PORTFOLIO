import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Panel surface: 18px radius, hairline border, no heavy shadow. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[var(--radius-card)] border border-line bg-surface p-6", className)}>{children}</div>;
}
